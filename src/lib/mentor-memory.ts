import { supabase } from "@/integrations/supabase/client";
import type { Lang } from "@/lib/mentor-data";
import { onlineRemember } from "@/lib/online-ai";

/** What the AI Mentor remembers about a student: a few short study facts they can see and delete. */
export const MAX_FACTS = 12;
const KEY = "creaverse:mentor-memory:v1";

export interface MentorMemory {
  facts: string[];
  enabled: boolean;
}

export function cleanFacts(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const x of v) {
    if (typeof x !== "string") continue;
    const t = x.replace(/\s+/g, " ").trim().slice(0, 160);
    if (t && !out.includes(t)) out.push(t);
    if (out.length >= MAX_FACTS) break;
  }
  return out;
}

function readLocal(): MentorMemory {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const j = JSON.parse(raw) as { facts?: unknown; enabled?: unknown };
      return { facts: cleanFacts(j.facts), enabled: j.enabled !== false };
    }
  } catch {
    /* storage can be blocked */
  }
  return { facts: [], enabled: true };
}

function writeLocal(m: MentorMemory) {
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch {
    /* ignore */
  }
}

/** Signed-in students keep memory in their account; guests keep it on this device. */
export async function loadMemory(userId: string | null): Promise<MentorMemory> {
  const local = readLocal();
  if (!userId) return local;
  const { data, error } = await supabase
    .from("mentor_memory")
    .select("facts, enabled")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return local;
  if (!data) {
    // First sign-in: bring over whatever was remembered on this device as a guest.
    if (local.facts.length > 0) await saveMemory(userId, local);
    return local;
  }
  return { facts: cleanFacts(data.facts), enabled: data.enabled };
}

export async function saveMemory(userId: string | null, m: MentorMemory): Promise<void> {
  const clean = { facts: cleanFacts(m.facts), enabled: m.enabled };
  writeLocal(clean);
  if (!userId) return;
  const { error } = await supabase.from("mentor_memory").upsert({
    user_id: userId,
    facts: clean.facts,
    enabled: clean.enabled,
    updated_at: new Date().toISOString(),
  });
  if (error) console.error("save mentor memory", error);
}

const PERSONAL =
  /\b(my name|call me|i am in|i'm in|i study|i am studying|i want to|my goal|remember|exam|class \d|grade \d|matric|mdcat|ecat|fsc|a-level|o-level|weak|struggle|hard for me|urdu)\b/i;

/** Updating memory costs one extra online request, so do it only now and then. */
export function shouldRemember(userMessageCount: number, text: string): boolean {
  return PERSONAL.test(text) || userMessageCount % 3 === 0;
}

export async function rememberExchange(o: {
  subject: string;
  lang: Lang;
  memory: string[];
  user: string;
  assistant: string;
}): Promise<string[]> {
  return cleanFacts(
    await onlineRemember({
      ...o,
      user: o.user.slice(0, 2000),
      assistant: o.assistant.slice(0, 4000),
    }),
  );
}
