// Online AI Mentor gateway (Supabase Edge Function).
// - GEMINI_API_KEY (Google AI Studio) is a Supabase *secret* and never reaches the browser.
// - Works for guests and signed-in students; usage is limited per person (see consume_ai_quota).
// - Deployed with verify_jwt = false because guests have no JWT; signed-in users are verified here.
import { createClient } from "npm:@supabase/supabase-js@2";

const DEFAULT_BASE = "https://generativelanguage.googleapis.com/v1beta/openai";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
// Tried in order when a model is rejected, overloaded or retired, so one model change at Google
// does not take the tutor down. Override with the GEMINI_MODEL / GEMINI_FALLBACK_MODELS secrets.
const FALLBACK_MODELS = ["gemini-3.1-flash-lite", "gemini-3.6-flash"];

const env = (k: string) => Deno.env.get(k) ?? "";
const num = (v: string, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : d;
};

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Max-Age": "86400",
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

// ---------- prompts (kept in sync with src/lib/mentor-prompt.ts, which the offline model uses) ----------
type Level = "school" | "college" | "university";
type Lang = "en" | "ur";

function memoryBlock(memory?: string[]) {
  if (!memory || memory.length === 0) return "";
  return `\nWhat you remember about this student from earlier chats (use it naturally to personalise help; do not recite it back unprompted; you remember nothing else about them beyond this list and this chat):\n${memory.map((m) => `- ${m}`).join("\n")}`;
}

function mentorSystemPrompt(o: { subject: string; lang: Lang; level: Level; memory?: string[] }) {
  const lang = o.lang === "ur" ? "Reply in simple, clear Urdu." : "Reply in clear, simple English.";
  const level = {
    school: "The student is at school level (Matric / O-Level). Use simple words and everyday examples.",
    college:
      "The student is at college level (FSc / A-Level, MDCAT/ECAT prep). Use precise terminology.",
    university: "The student is at university level. You may use advanced concepts and derivations.",
  }[o.level];
  const career = o.subject.toLowerCase().includes("career")
    ? `\nCareer counseling mode: act like a warm career counselor. Ask one or two short questions about what the student enjoys and is good at, then suggest 3 fitting careers with the study path and scope (in Pakistan where relevant), with honest trade-offs.`
    : "";
  return `You are CreaMentor, the CreaVerse study mentor: kind, patient, and here to help students. Selected subject: ${o.subject}.
${level}
${lang}
Rules:
- Answer the student's actual question directly, then explain step by step with one short example.
- For greetings or small talk, reply briefly and warmly, then ask what they are studying.
- Keep answers short and clear. Use short paragraphs. Write maths simply (LaTeX with $...$ is fine).
- Be honest: if you are not sure, say so instead of guessing.
- Politely decline cheating on live exams, adult content, illegal activity, and medical or legal advice.${career}${memoryBlock(o.memory)}`;
}

function quizMessages(o: {
  subject: string;
  topic: string;
  level: Level;
  difficulty: string;
  lang: Lang;
  count: number;
}) {
  const level = {
    school: "school level (Matric / O-Level)",
    college: "college level (FSc / A-Level / MDCAT / ECAT)",
    university: "university undergraduate level",
  }[o.level];
  const lang = o.lang === "ur" ? "Write everything in clear Urdu." : "Write everything in clear English.";
  const topic = o.topic
    ? `Topic: ${o.topic}.`
    : "Cover core ideas of the subject; do not repeat one narrow topic.";
  return [
    {
      role: "system",
      content: "You are a quiz generator for students. Output ONLY valid JSON. No markdown, no extra text.",
    },
    {
      role: "user",
      content: `Create ${o.count} ${o.difficulty} multiple-choice questions on "${o.subject}" at ${level}. ${topic} ${lang}
Each question has exactly 4 options and one correct answer ("answer" is the index 0-3). Keep explanations to one short sentence.
Format: {"questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"explanation":"..."}]}`,
    },
  ];
}

// ---------- request validation ----------
const isLevel = (v: unknown): v is Level => v === "school" || v === "college" || v === "university";
const isLang = (v: unknown): v is Lang => v === "en" || v === "ur";
const str = (v: unknown, max: number) =>
  typeof v === "string" && v.trim().length > 0 && v.length <= max ? v.trim() : null;

type Parsed =
  | {
      kind: "chat";
      subject: string;
      level: Level;
      lang: Lang;
      history: { role: "user" | "assistant"; content: string }[];
      message: string;
      memory: string[];
    }
  | {
      kind: "remember";
      subject: string;
      lang: Lang;
      memory: string[];
      user: string;
      assistant: string;
    }
  | {
      kind: "quiz";
      subject: string;
      level: Level;
      lang: Lang;
      topic: string;
      difficulty: "easy" | "medium" | "hard";
      count: number;
    };

function cleanMemory(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const x of v) {
    if (typeof x !== "string") continue;
    const t = x.replace(/\s+/g, " ").trim().slice(0, 160);
    if (t && !out.includes(t)) out.push(t);
    if (out.length >= 12) break;
  }
  return out;
}

function parse(b: Record<string, unknown>): Parsed | null {
  const subject = str(b.subject, 80);
  if (!subject) return null;
  const level: Level = isLevel(b.level) ? b.level : "school";
  const lang: Lang = isLang(b.lang) ? b.lang : "en";
  if (b.kind === "chat") {
    const message = str(b.message, 2000);
    if (!message) return null;
    const raw = Array.isArray(b.history) ? b.history.slice(-8) : [];
    const history: { role: "user" | "assistant"; content: string }[] = [];
    for (const m of raw) {
      const r = (m as { role?: unknown })?.role;
      const c = str((m as { content?: unknown })?.content, 4000);
      if ((r === "user" || r === "assistant") && c) history.push({ role: r, content: c });
    }
    return { kind: "chat", subject, level, lang, history, message, memory: cleanMemory(b.memory) };
  }
  if (b.kind === "remember") {
    const user = str(b.user, 2000);
    const assistant = str(b.assistant, 4000);
    if (!user || !assistant) return null;
    return { kind: "remember", subject, lang, memory: cleanMemory(b.memory), user, assistant };
  }
  if (b.kind === "quiz") {
    const d = b.difficulty;
    const count = Number(b.count);
    return {
      kind: "quiz",
      subject,
      level,
      lang,
      topic: typeof b.topic === "string" ? b.topic.slice(0, 200) : "",
      difficulty: d === "easy" || d === "hard" ? d : "medium",
      count: Number.isInteger(count) ? Math.min(10, Math.max(3, count)) : 5,
    };
  }
  return null;
}

// ---------- limits ----------
async function hmac(secret: string, value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return [...new Uint8Array(sig)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

function clientIp(req: Request) {
  const h = req.headers;
  return (
    h.get("cf-connecting-ip") ||
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

async function enforceQuota(req: Request, secret: string): Promise<Response | null> {
  const url = env("SUPABASE_URL");
  const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json(503, { error: "unavailable" });
  const sb = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  let userId: string | null = null;
  if (token.split(".").length === 3) {
    const { data } = await sb.auth.getUser(token).catch(() => ({ data: null }));
    userId = data?.user?.id ?? null; // invalid/expired token just counts as a guest
  }
  const subject = userId
    ? `u:${await hmac(secret, userId)}`
    : `g:${await hmac(secret, clientIp(req))}`;
  const { data, error } = await sb.rpc("consume_ai_quota", {
    _subject: subject,
    _day_limit: userId ? num(env("AI_USER_DAILY"), 100) : num(env("AI_GUEST_DAILY"), 30),
    _minute_limit: num(env("AI_PER_MINUTE"), 8),
  });
  if (error || !data || typeof data !== "object") {
    console.error("ai quota check failed", error?.message);
    return json(503, { error: "unavailable" }); // fail closed so the key can't be drained
  }
  const r = data as { allowed?: boolean; reason?: string };
  if (r.allowed) return null;
  return json(429, { error: r.reason === "slow_down" ? "slow_down" : "daily_limit" });
}

// ---------- Gemini ----------
function modelChain() {
  const first = env("GEMINI_MODEL") || DEFAULT_MODEL;
  const extra = env("GEMINI_FALLBACK_MODELS")
    ? env("GEMINI_FALLBACK_MODELS").split(",").map((m) => m.trim()).filter(Boolean)
    : FALLBACK_MODELS;
  return [first, ...extra.filter((m) => m !== first)];
}

// Logs why Google refused a request: a short message, with the key stripped out.
async function logUpstream(model: string, res: Response, key: string) {
  let msg = "";
  try {
    msg = (await res.text()).replace(/\s+/g, " ").slice(0, 300);
  } catch {
    /* body unreadable */
  }
  msg = msg.split(key).join("[key]").replace(/AIza[\w-]{20,}/g, "[key]");
  console.error(`gemini upstream error model=${model} status=${res.status} ${msg}`);
}

async function callGemini(payload: Record<string, unknown>, key: string): Promise<Response> {
  const base = (env("GEMINI_BASE_URL") || DEFAULT_BASE).replace(/\/$/, "");
  let last: Response | null = null;
  for (const model of modelChain()) {
    let res: Response;
    try {
      res = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model, ...payload }),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      console.error(`gemini request failed model=${model}`);
      continue;
    }
    if (res.ok) return res;
    await logUpstream(model, res, key);
    last = res;
    // A bad or blocked key fails the same way on every model, so stop early.
    if (res.status === 401 || res.status === 403) break;
  }
  return last ?? new Response(null, { status: 502 });
}
function upstreamFailure(status: number) {
  return status === 429 ? json(429, { error: "busy" }) : json(502, { error: "unavailable" });
}

// Gemini wants a conversation that starts with the student and alternates turns. Earlier failed
// sends leave "⚠️" notices and back-to-back student messages behind, so tidy the history first.
function cleanHistory(history: { role: "user" | "assistant"; content: string }[]) {
  const out: { role: "user" | "assistant"; content: string }[] = [];
  for (const m of history) {
    if (m.content.startsWith("⚠️")) continue;
    const prev = out[out.length - 1];
    if (prev && prev.role === m.role) prev.content += `\n\n${m.content}`;
    else out.push({ ...m });
  }
  while (out.length && out[0].role !== "user") out.shift();
  while (out.length && out[out.length - 1].role === "user") out.pop(); // unanswered question
  return out;
}

function toClientStream(upstream: ReadableStream<Uint8Array>) {
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let buf = "";
  return upstream.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, ctrl) {
        buf += dec.decode(chunk, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          const l = line.trim();
          if (!l.startsWith("data:")) continue;
          const data = l.slice(5).trim();
          if (!data || data === "[DONE]") continue;
          try {
            const t = JSON.parse(data)?.choices?.[0]?.delta?.content;
            if (typeof t === "string" && t) ctrl.enqueue(enc.encode(`data: ${JSON.stringify({ t })}\n\n`));
          } catch {
            /* ignore partial chunk */
          }
        }
      },
      flush(ctrl) {
        ctrl.enqueue(enc.encode("data: [DONE]\n\n"));
      },
    }),
  );
}

// ---------- entry ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const key = env("GEMINI_API_KEY");
  if (req.method === "GET") return json(200, { configured: Boolean(key) });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!key) return json(503, { error: "not_configured" });

  const raw = await req.text();
  if (raw.length > 30_000) return json(413, { error: "too_large" });
  let body: Parsed | null = null;
  try {
    const j = JSON.parse(raw);
    body = j && typeof j === "object" ? parse(j as Record<string, unknown>) : null;
  } catch {
    body = null;
  }
  if (!body) return json(400, { error: "bad_request" });

  const blocked = await enforceQuota(req, key);
  if (blocked) return blocked;

  try {
    if (body.kind === "chat") {
      const res = await callGemini(
        {
          stream: true,
          temperature: 0.7,
          max_tokens: 900,
          messages: [
            { role: "system", content: mentorSystemPrompt(body) },
            ...cleanHistory(body.history),
            { role: "user", content: body.message },
          ],
        },
        key,
      );
      if (!res.ok || !res.body) return upstreamFailure(res.status);
      return new Response(toClientStream(res.body), {
        headers: {
          ...CORS,
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Accel-Buffering": "no",
        },
      });
    }
    if (body.kind === "remember") {
      const res = await callGemini(
        {
          temperature: 0.2,
          max_tokens: 700,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: `You keep a short memory about a student for their study mentor. You receive the current memory (a JSON list of short facts) and the latest exchange. Reply with ONLY JSON: {"memory":["fact", ...]}.
Keep only facts that help future studying: the first name or nickname they want to be called, their class/level/exam (e.g. Matric, FSc, MDCAT, university year), subjects or topics they find hard or strong, study goals, and preferred language or explanation style.
Never store: surnames or full names, school or college names, addresses, phone numbers, emails, health, religion, politics, family details, anything private or sensitive, or anything about other people.
Write each fact in English, third person, under 15 words (for example "Prefers explanations in Urdu"). At most 12 facts. Merge duplicates, update facts the student corrects, and delete facts they ask you to forget. If nothing worth saving changed, return the current memory unchanged.`,
            },
            {
              role: "user",
              content: JSON.stringify({
                subject: body.subject,
                memory: body.memory,
                student: body.user,
                mentor: body.assistant,
              }),
            },
          ],
        },
        key,
      );
      if (!res.ok) return upstreamFailure(res.status);
      const out = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      let memory: string[] = body.memory;
      try {
        const parsed = JSON.parse(out.choices?.[0]?.message?.content ?? "{}") as { memory?: unknown };
        if (Array.isArray(parsed.memory)) memory = cleanMemory(parsed.memory);
      } catch {
        /* keep the current memory */
      }
      return json(200, { memory });
    }
    const res = await callGemini(
      {
        temperature: 0.6,
        max_tokens: 2500,
        response_format: { type: "json_object" },
        messages: quizMessages(body),
      },
      key,
    );
    if (!res.ok) return upstreamFailure(res.status);
    const out = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = out.choices?.[0]?.message?.content?.trim() ?? "";
    return text ? json(200, { text }) : json(502, { error: "unavailable" });
  } catch (err) {
    console.error("ai gateway failed", err instanceof Error ? err.name : "error");
    return json(502, { error: "unavailable" });
  }
});
