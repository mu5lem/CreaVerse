import { useEffect, useSyncExternalStore } from "react";
import { mentorReply, type Lang, type Subject } from "@/lib/mentor-data";
import { buildMentorSystemPrompt, type Level } from "@/lib/mentor-prompt";
import {
  CONTEXT_MESSAGES,
  generateOffline,
  getOfflineState,
  startOfflineAi,
  stripThinking,
} from "@/lib/offline-ai";
import { OnlineError, fetchOnlineConfigured, onlineChat, onlineQuiz } from "@/lib/online-ai";
import {
  builtIn,
  extractQuestions,
  generateOfflineQuiz,
  type QuizQuestion,
} from "@/lib/offline-quiz";

export type AiMode = "online" | "offline";
const PREF_KEY = "creaverse:ai-mode";
/** Online history is longer than offline (the cloud model handles it easily). */
const ONLINE_HISTORY = 8;

interface HybridState {
  /** Student's explicit choice; null = automatic. */
  pref: AiMode | null;
  /** null until the server has answered. */
  configured: boolean | null;
  connected: boolean;
}
let state: HybridState = { pref: null, configured: null, connected: true };
const listeners = new Set<() => void>();
function set(patch: Partial<HybridState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function effectiveMode(s: HybridState = state): AiMode {
  const online = s.configured === true;
  if (s.pref === "offline") return "offline";
  if (s.pref === "online") return online ? "online" : "offline";
  return online && s.connected ? "online" : "offline";
}

let started = false;
export function initHybrid() {
  if (typeof window === "undefined" || started) return;
  started = true;
  try {
    const p = window.localStorage.getItem(PREF_KEY);
    if (p === "online" || p === "offline") state = { ...state, pref: p };
  } catch {
    /* storage blocked */
  }
  set({ connected: navigator.onLine });
  window.addEventListener("online", () => set({ connected: true }));
  window.addEventListener("offline", () => set({ connected: false }));
  void fetchOnlineConfigured().then((configured) => set({ configured }));
}

export function setAiPref(pref: AiMode) {
  try {
    window.localStorage.setItem(PREF_KEY, pref);
  } catch {
    /* ignore */
  }
  set({ pref });
}

export function useAiMode() {
  const s = useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
  const mode = effectiveMode(s);
  // Load the downloaded model into memory only when the student is actually in offline mode.
  useEffect(() => {
    if (mode === "offline" && getOfflineState().phase === "downloaded") startOfflineAi();
  }, [mode, s.connected]);
  return { mode, configured: s.configured === true, connected: s.connected, pref: s.pref };
}

/** True when the on-device model is downloaded (or already loaded), so it can answer. */
export function canRunOffline() {
  return ["downloaded", "loading", "ready"].includes(getOfflineState().phase);
}

function friendly(err: OnlineError, canFallBack: boolean) {
  const tail = canFallBack ? "" : " Download the offline mentor to keep learning without internet.";
  return `${err.message}${tail}`;
}

async function offlineChat(o: ChatOptions, onText: (full: string) => void): Promise<string> {
  if (getOfflineState().phase === "error") {
    const text = `${mentorReply(o.subject, o.lang, o.message)}\n\n_(Basic offline answer — the full on-device AI isn't available on this phone.)_`;
    onText(text);
    return text;
  }
  let streamed = "";
  return generateOffline(
    [
      { role: "system", content: buildMentorSystemPrompt(o) },
      ...o.history.slice(-CONTEXT_MESSAGES),
      { role: "user", content: o.message },
    ],
    {
      onToken: (t) => {
        streamed += t;
        const shown = stripThinking(streamed);
        if (shown) onText(shown);
      },
    },
  );
}

export interface ChatOptions {
  subject: Subject;
  lang: Lang;
  level: Level;
  history: { role: "user" | "assistant"; content: string }[];
  message: string;
  /** Short study facts remembered about this student (see mentor-memory.ts). */
  memory?: string[];
}
export interface ChatResult {
  text: string;
  via: AiMode;
  /** Set when online mode failed and the on-device model answered instead. */
  notice?: string;
}

/** Answer a chat message using the chosen mode, falling back to the device if online fails. */
export async function hybridChat(
  o: ChatOptions,
  onText: (full: string) => void,
): Promise<ChatResult> {
  if (effectiveMode() === "offline") {
    return { text: await offlineChat(o, onText), via: "offline" };
  }
  let acc = "";
  try {
    const text = await onlineChat({ ...o, history: o.history.slice(-ONLINE_HISTORY) }, (t) => {
      acc += t;
      onText(acc);
    });
    return { text, via: "online" };
  } catch (err) {
    if (!(err instanceof OnlineError)) throw err;
    // A partially streamed answer is still useful; keep it instead of restarting.
    if (acc.trim()) return { text: acc, via: "online" };
    if (!canRunOffline()) throw new Error(friendly(err, false));
    return {
      text: await offlineChat(o, onText),
      via: "offline",
      notice: `${err.message} Answered on your device instead.`,
    };
  }
}

export interface QuizOptions {
  subject: Subject;
  topic: string;
  level: Level;
  difficulty: "easy" | "medium" | "hard";
  lang: Lang;
  count: number;
  onProgress?: (done: number, total: number) => void;
}
export interface QuizResult {
  questions: QuizQuestion[];
  via: AiMode;
  fromBank: number;
  notice?: string;
}

export async function hybridQuiz(o: QuizOptions): Promise<QuizResult> {
  let notice: string | undefined;
  if (effectiveMode() === "online") {
    try {
      const text = await onlineQuiz(o);
      const qs = extractQuestions(text).slice(0, o.count);
      if (qs.length > 0) {
        const seen = new Set(qs.map((q) => q.q));
        const extra =
          qs.length < o.count
            ? builtIn(o.subject, o.difficulty, seen).slice(0, o.count - qs.length)
            : [];
        return { questions: [...qs, ...extra], via: "online", fromBank: extra.length };
      }
      notice = "The online quiz was unreadable.";
    } catch (err) {
      if (!(err instanceof OnlineError)) throw err;
      notice = err.message;
    }
    if (!canRunOffline()) {
      const qs = builtIn(o.subject, o.difficulty, new Set()).slice(0, o.count);
      if (qs.length === 0) throw new Error(`${notice} Please try again.`);
      return {
        questions: qs,
        via: "offline",
        fromBank: qs.length,
        notice: `${notice} Using built-in practice questions.`,
      };
    }
    notice = `${notice} Quiz made on your device instead.`;
  }
  const r = await generateOfflineQuiz(o);
  return { questions: r.questions, via: "offline", fromBank: r.fromBank, notice };
}
