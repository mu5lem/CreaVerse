import { z } from "zod";
import { generateOffline } from "@/lib/offline-ai";
import { buildQuizMessages, type Level } from "@/lib/mentor-prompt";
import { quizBank, type Subject, type Lang } from "@/lib/mentor-data";

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation?: string;
}

const questionSchema = z.object({
  q: z.string().trim().min(3),
  options: z.array(z.string().trim().min(1)).length(4),
  answer: z.number().int().min(0).max(3),
  explanation: z.string().optional().default(""),
});

/** Pull valid question objects out of model text, tolerating prose, fences and truncated JSON. */
export function extractQuestions(raw: string): QuizQuestion[] {
  const text = raw.replace(/```(?:json)?/g, "");
  const found: QuizQuestion[] = [];
  const seen = new Set<string>();
  const tryObject = (src: string) => {
    try {
      const parsed = questionSchema.safeParse(JSON.parse(src));
      if (parsed.success && new Set(parsed.data.options).size === 4 && !seen.has(parsed.data.q)) {
        seen.add(parsed.data.q);
        found.push(parsed.data);
      }
    } catch {
      /* not a complete question object */
    }
  };
  // Check every balanced {...} that mentions "options". Inner question objects close first, so this
  // works for {"questions":[...]} wrappers, bare lists, prose around the JSON, and cut-off output.
  const stack: number[] = [];
  let inStr = false;
  let esc = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{") stack.push(i);
    else if (c === "}" && stack.length > 0) {
      const start = stack.pop() as number;
      const chunk = text.slice(start, i + 1);
      if (chunk.includes('"options"')) tryObject(chunk);
    }
  }
  return found;
}

export function builtIn(
  subject: Subject,
  difficulty: "easy" | "medium" | "hard",
  have: Set<string>,
) {
  const pool = quizBank[subject]?.[difficulty] ?? [];
  const all = [...pool, ...(quizBank[subject]?.medium ?? []), ...(quizBank[subject]?.easy ?? [])];
  return all
    .filter((x) => !have.has(x.q) && x.options.length === 4)
    .map((x) => ({ q: x.q, options: x.options, answer: x.answer, explanation: "" }));
}

export interface OfflineQuizResult {
  questions: QuizQuestion[];
  /** How many questions came from the built-in bank because the on-device AI fell short. */
  fromBank: number;
}

/**
 * Generate a quiz on the device. Asks for a few questions at a time (small models are more reliable
 * that way and it respects the token limit), and tops up from the built-in bank if needed.
 */
export async function generateOfflineQuiz(opts: {
  subject: Subject;
  topic: string;
  level: Level;
  difficulty: "easy" | "medium" | "hard";
  lang: Lang;
  count: number;
  onProgress?: (done: number, total: number) => void;
}): Promise<OfflineQuizResult> {
  const out: QuizQuestion[] = [];
  const seen = new Set<string>();
  const maxAttempts = Math.ceil(opts.count / 2) + 2;
  for (let attempt = 0; attempt < maxAttempts && out.length < opts.count; attempt++) {
    const need = Math.min(3, opts.count - out.length);
    try {
      const raw = await generateOffline(
        buildQuizMessages({ ...opts, count: need, avoid: out.map((q) => q.q) }),
        { maxNewTokens: 400, temperature: 0.6 },
      );
      for (const q of extractQuestions(raw)) {
        if (out.length >= opts.count) break;
        const key = q.q.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(q);
      }
    } catch (err) {
      console.error("on-device quiz generation failed", err);
      break;
    }
    opts.onProgress?.(out.length, opts.count);
  }
  const aiCount = out.length;
  if (out.length < opts.count) {
    const extra = builtIn(opts.subject, opts.difficulty, seen).slice(0, opts.count - out.length);
    out.push(...extra);
  }
  return { questions: out, fromBank: out.length - aiCount };
}
