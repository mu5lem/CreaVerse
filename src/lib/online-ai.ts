import { supabase } from "@/integrations/supabase/client";
import type { Lang } from "@/lib/mentor-data";
import type { Level } from "@/lib/mentor-prompt";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-mentor`;
const ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export type OnlineErrorCode = "network" | "busy" | "limit" | "unavailable";
export class OnlineError extends Error {
  constructor(
    public code: OnlineErrorCode,
    message: string,
  ) {
    super(message);
  }
}

/** Ask the Supabase Edge Function whether online mode is set up (GEMINI_API_KEY secret). Never throws. */
export async function fetchOnlineConfigured(): Promise<boolean> {
  try {
    const res = await fetch(FN_URL, { cache: "no-store", headers: { apikey: ANON_KEY } });
    if (!res.ok) return false;
    const data = (await res.json()) as { configured?: boolean };
    return data.configured === true;
  } catch {
    return false;
  }
}

async function post(body: unknown): Promise<Response> {
  const headers: Record<string, string> = { "Content-Type": "application/json", apikey: ANON_KEY };
  try {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) headers.Authorization = `Bearer ${data.session.access_token}`;
  } catch {
    /* guests (or offline sessions) are fine */
  }
  let res: Response;
  try {
    res = await fetch(FN_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new OnlineError("network", "No internet connection.");
  }
  if (res.ok) return res;
  const err = (await res.json().catch(() => ({}))) as { error?: string };
  if (res.status === 429) {
    if (err.error === "daily_limit")
      throw new OnlineError("limit", "You've reached today's limit for online answers.");
    throw new OnlineError("busy", "The online mentor is busy — please wait a moment.");
  }
  throw new OnlineError("unavailable", "The online mentor is not available right now.");
}

/** Streams a chat answer; calls onToken with each new piece of text. Resolves with the full text. */
export async function onlineChat(
  body: {
    subject: string;
    lang: Lang;
    level: Level;
    history: { role: "user" | "assistant"; content: string }[];
    message: string;
    memory?: string[];
  },
  onToken: (t: string) => void,
): Promise<string> {
  const res = await post({ kind: "chat", ...body });
  if (!res.body) throw new OnlineError("unavailable", "The online mentor is not available.");
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let full = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        const l = line.trim();
        if (!l.startsWith("data:")) continue;
        const data = l.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        try {
          const t = (JSON.parse(data) as { t?: string }).t;
          if (t) {
            full += t;
            onToken(t);
          }
        } catch {
          /* ignore */
        }
      }
    }
  } catch {
    if (!full) throw new OnlineError("network", "The connection dropped.");
  }
  if (!full.trim()) throw new OnlineError("unavailable", "Empty answer from the online mentor.");
  return full;
}

/** Returns the raw JSON text of a generated quiz. */
export async function onlineQuiz(body: {
  subject: string;
  lang: Lang;
  level: Level;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  count: number;
}): Promise<string> {
  const res = await post({ kind: "quiz", ...body });
  const data = (await res.json().catch(() => ({}))) as { text?: string };
  if (!data.text) throw new OnlineError("unavailable", "Empty quiz from the online mentor.");
  return data.text;
}

/** Asks the online mentor to update the student's memory after an exchange. */
export async function onlineRemember(body: {
  subject: string;
  lang: Lang;
  memory: string[];
  user: string;
  assistant: string;
}): Promise<string[]> {
  const res = await post({ kind: "remember", ...body });
  const data = (await res.json().catch(() => ({}))) as { memory?: unknown };
  return Array.isArray(data.memory) ? (data.memory as unknown[]).map(String) : body.memory;
}
