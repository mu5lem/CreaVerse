// Server-only: talks to Google's Gemini API (Google AI Studio key). The key lives in the
// GEMINI_API_KEY server secret and never reaches the browser.
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { buildMentorSystemPrompt, buildQuizMessages } from "@/lib/mentor-prompt";

const DEFAULT_BASE = "https://generativelanguage.googleapis.com/v1beta/openai";
const DEFAULT_MODEL = "gemini-2.5-flash";

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : d;
};

export const isConfigured = () => Boolean(process.env.GEMINI_API_KEY);

const common = {
  subject: z.string().trim().min(1).max(80),
  level: z.enum(["school", "college", "university"]).default("school"),
  lang: z.enum(["en", "ur"]).default("en"),
};
const bodySchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("chat"),
    ...common,
    history: z
      .array(
        z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) }),
      )
      .max(8)
      .default([]),
    message: z.string().trim().min(1).max(2000),
  }),
  z.object({
    kind: z.literal("quiz"),
    ...common,
    topic: z.string().max(200).default(""),
    difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
    count: z.number().int().min(3).max(10).default(5),
  }),
]);

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

async function hmac(secret: string, value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 40);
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

function supabaseFor(token?: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      // New-style (sb_publishable_) keys are not JWTs, so they go in `apikey` only.
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    },
  });
}

/** Returns a Response to send back when the caller is over their limit, or null when allowed. */
async function enforceQuota(req: Request, secret: string): Promise<Response | null> {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const sb = supabaseFor(token || undefined);
  if (!sb) return json(503, { error: "unavailable" });

  let userId: string | null = null;
  if (token.split(".").length === 3) {
    const { data } = await sb.auth.getUser(token).catch(() => ({ data: null }));
    userId = data?.user?.id ?? null; // an invalid/expired token simply counts as a guest
  }
  const subject = userId
    ? `u:${await hmac(secret, userId)}`
    : `g:${await hmac(secret, clientIp(req))}`;
  const dayLimit = userId
    ? num(process.env.AI_USER_DAILY, 100)
    : num(process.env.AI_GUEST_DAILY, 30);
  const { data, error } = await sb.rpc("consume_ai_quota", {
    _subject: subject,
    _day_limit: dayLimit,
    _minute_limit: num(process.env.AI_PER_MINUTE, 8),
  });
  if (error || !data || typeof data !== "object") {
    console.error("ai quota check failed", error?.message);
    return json(503, { error: "unavailable" }); // fail closed so the key can't be drained
  }
  const res = data as { allowed?: boolean; reason?: string };
  if (res.allowed) return null;
  return res.reason === "slow_down"
    ? json(429, { error: "slow_down" })
    : json(429, { error: "daily_limit" });
}

async function callGemini(payload: Record<string, unknown>, key: string) {
  const base = (process.env.GEMINI_BASE_URL || DEFAULT_BASE).replace(/\/$/, "");
  return fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.GEMINI_MODEL || DEFAULT_MODEL, ...payload }),
    signal: AbortSignal.timeout(30_000),
  });
}

function upstreamFailure(status: number) {
  if (status === 429) return json(429, { error: "busy" });
  console.error("gemini upstream error status", status); // status only — never log bodies/keys
  return json(502, { error: "unavailable" });
}

/** Re-emit Gemini's streaming chunks as a minimal SSE stream: data: {"t":"..."} */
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
            if (typeof t === "string" && t)
              ctrl.enqueue(enc.encode(`data: ${JSON.stringify({ t })}\n\n`));
          } catch {
            /* ignore partial/odd chunk */
          }
        }
      },
      flush(ctrl) {
        ctrl.enqueue(enc.encode("data: [DONE]\n\n"));
      },
    }),
  );
}

export function handleStatus() {
  return json(200, { configured: isConfigured() });
}

export async function handleAi(req: Request): Promise<Response> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return json(503, { error: "not_configured" });

  const raw = await req.text();
  if (raw.length > 30_000) return json(413, { error: "too_large" });
  let parsed;
  try {
    parsed = bodySchema.safeParse(JSON.parse(raw));
  } catch {
    return json(400, { error: "bad_request" });
  }
  if (!parsed.success) return json(400, { error: "bad_request" });
  const body = parsed.data;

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
            { role: "system", content: buildMentorSystemPrompt(body) },
            ...body.history,
            { role: "user", content: body.message },
          ],
        },
        key,
      );
      if (!res.ok || !res.body) return upstreamFailure(res.status);
      return new Response(toClientStream(res.body), {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Accel-Buffering": "no",
        },
      });
    }
    const res = await callGemini(
      {
        temperature: 0.6,
        max_tokens: 2500,
        response_format: { type: "json_object" },
        messages: buildQuizMessages({ ...body, avoid: [] }),
      },
      key,
    );
    if (!res.ok) return upstreamFailure(res.status);
    const out = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = out.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) return json(502, { error: "unavailable" });
    return json(200, { text });
  } catch (err) {
    console.error("ai gateway failed", err instanceof Error ? err.name : "error");
    return json(502, { error: "unavailable" });
  }
}
