import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { DashboardHeader } from "@/components/DashboardHeader";
import { BackButton } from "@/components/BackButton";
import { useAuth } from "@/hooks/useAuth";
import { SUBJECTS, type Subject, type Lang } from "@/lib/mentor-data";
import { hasUrdu, isMostlyUrdu, urduProps } from "@/lib/urdu";
import { PLANS } from "@/lib/offline-plan";
import type { Level } from "@/lib/mentor-prompt";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  formatMB,
  initOfflineAi,
  retryOfflineAi,
  switchToCpuModel,
  startOfflineAi,
  useOfflineAi,
} from "@/lib/offline-ai";
import { hybridChat, hybridQuiz, initHybrid, setAiPref, useAiMode } from "@/lib/ai-hybrid";
import type { QuizQuestion } from "@/lib/offline-quiz";
import {
  clearLocalMentorHistory,
  readLocalMentorHistory,
  writeLocalMentorHistory,
} from "@/lib/local-mentor-history";
import { supabase } from "@/integrations/supabase/client";
import {
  loadMemory,
  rememberExchange,
  saveMemory,
  shouldRemember,
  type MentorMemory,
} from "@/lib/mentor-memory";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Brain,
  Send,
  Bot,
  User as UserIcon,
  Sparkles,
  Loader2,
  RefreshCw,
  Trash2,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { protectCurrency } from "@/lib/math-text";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

import { useDraft } from "@/hooks/useDraft";

export const Route = createFileRoute("/mentor")({
  validateSearch: (s: Record<string, unknown>): { subject?: Subject; prompt?: string } => ({
    subject: SUBJECTS.find((x) => x === s.subject),
    prompt: typeof s.prompt === "string" && s.prompt.trim() ? s.prompt.slice(0, 500) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "AI Mentor — Personalized Study Help | CreaVerse" },
      {
        name: "description",
        content:
          "Ask an AI mentor for study help across subjects and take practice quizzes tailored to school, college, and university levels.",
      },
      { property: "og:title", content: "AI Mentor — CreaVerse" },
      {
        property: "og:description",
        content: "Personalized AI study help and quizzes for Pakistani and global students.",
      },
      { property: "og:url", content: "/mentor" },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/mentor" }],
  }),
  component: MentorPage,
});

interface Msg {
  role: "user" | "assistant";
  text: string;
}

function MentorPage() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<"chat" | "quiz">("chat");
  const { subject: initialSubject, prompt: initialPrompt } = Route.useSearch();
  useEffect(() => {
    initHybrid();
    void initOfflineAi();
  }, []);
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="AI Mentor" role={profile?.role} email={profile?.email} />
      <div className="mx-auto max-w-5xl px-6 py-6">
        <BackButton />
      </div>
      <main className="mx-auto max-w-5xl px-6 pb-16">
        <div className="mb-8">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground">
            Learn with your AI mentor
          </h1>
          <p className="mt-2 text-muted-foreground">
            Ask anything — from Matric to university. English or Urdu, any subject, any level. Runs
            on your own device, so it keeps working with a weak or no internet connection after a
            one-time download.
          </p>
        </div>
        <AiModeBar />
        <div className="mb-6 inline-flex rounded-full border border-border bg-card p-1">
          <button
            onClick={() => setTab("chat")}
            className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${tab === "chat" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            Mentor Chat
          </button>
          <button
            onClick={() => setTab("quiz")}
            className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${tab === "quiz" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            Quiz
          </button>
        </div>
        {tab === "chat" ? (
          <MentorChat initialSubject={initialSubject} initialPrompt={initialPrompt} />
        ) : (
          <QuizPanel />
        )}
      </main>
    </div>
  );
}

function AiModeBar() {
  const ai = useOfflineAi();
  const { mode, configured, connected } = useAiMode();
  if (ai.phase === "checking") return null;
  const downloadedOrLoaded = ["downloaded", "loading", "ready"].includes(ai.phase);
  const pct = ai.total > 0 ? Math.min(100, Math.round((ai.loaded / ai.total) * 100)) : 0;
  const sizeMB = formatMB(ai.plan?.bytes ?? 0);
  const modeLabel = ai.plan ? `${ai.plan.label} mode` : "";
  const resumeNote =
    ai.partial > 0
      ? ` ${formatMB(ai.partial)} MB are already saved — it will continue from there.`
      : "";
  const modeBtn = (m: "online" | "offline", label: string) => (
    <button
      type="button"
      onClick={() => setAiPref(m)}
      aria-pressed={mode === m}
      className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
    >
      {label}
    </button>
  );
  return (
    <div role="status" aria-live="polite" className="mb-6 space-y-3">
      {configured && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-full border border-border bg-card p-1">
            {modeBtn("online", "Online")}
            {modeBtn("offline", "On this device")}
          </div>
          <p className="text-xs text-muted-foreground">
            {mode === "online"
              ? connected
                ? "Online answers are the smartest. Your question is sent to Google's Gemini."
                : "You're offline — switch to “On this device”."
              : "Everything stays on your device."}
          </p>
        </div>
      )}
      {ai.phase === "needs-download" && mode === "offline" && (
        <div className="rounded-xl border border-border bg-card p-4 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="font-medium text-foreground">Get your offline AI Mentor</div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                One-time download of {sizeMB} MB ({modeLabel}, chosen for this device) — best on
                Wi-Fi. If the connection drops, it resumes where it stopped.{resumeNote} Afterwards
                the mentor answers on your device without internet.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startOfflineAi()}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" /> {ai.partial > 0 ? "Resume" : "Download"} (
              {sizeMB} MB)
            </button>
          </div>
        </div>
      )}
      {ai.phase === "needs-download" && mode === "online" && (
        <p className="text-xs text-muted-foreground">
          Want to learn without internet?{" "}
          <button
            type="button"
            onClick={() => startOfflineAi()}
            className="inline-flex items-center gap-1 font-medium text-foreground underline"
          >
            <Download className="h-3 w-3" /> Download the offline mentor ({sizeMB} MB, one time)
          </button>
        </p>
      )}
      {ai.phase === "downloading" && (
        <div className="rounded-xl border border-border bg-card p-4 text-sm">
          <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
            <span>Downloading offline mentor (one time)…</span>
            <span>
              {formatMB(ai.loaded)} / {formatMB(ai.total)} MB · {pct}%
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-secondary"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
          {ai.note && <p className="mt-1.5 text-xs text-muted-foreground">{ai.note}</p>}
        </div>
      )}
      {ai.phase === "loading" && mode === "offline" && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the offline mentor on this
          device…
          {ai.note && <span>{ai.note}</span>}
        </div>
      )}
      {downloadedOrLoaded && mode === "online" && (
        <p className="text-xs text-muted-foreground">
          ✓ Offline mentor is on this device — used automatically if the internet drops.
        </p>
      )}
      {ai.phase === "ready" && mode === "offline" && (
        <p className="text-xs text-muted-foreground">
          ✓ AI is on this device ({ai.device === "webgpu" ? "GPU" : "CPU"} mode) — no internet
          needed to chat.
        </p>
      )}
      {ai.phase === "error" && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
          {ai.canTryCpu ? (
            <>
              <p className="min-w-0 flex-1 text-xs text-muted-foreground">
                The model was downloaded, but this device's graphics chip cannot run it. Offline
                mode still gives basic built-in answers. You can download a version that runs on the
                processor instead ({formatMB(PLANS.cpu.bytes)} MB) — only if you want to.
              </p>
              <button
                type="button"
                onClick={() => switchToCpuModel()}
                className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                Download CPU version ({formatMB(PLANS.cpu.bytes)} MB)
              </button>
            </>
          ) : (
            <>
              <p className="min-w-0 flex-1 text-xs text-muted-foreground">
                The offline AI could not finish starting, so offline mode gives basic built-in
                answers. Anything already downloaded is saved.{" "}
                {ai.error && <span className="opacity-70">({ai.error})</span>}
              </p>
              <button
                type="button"
                onClick={() => retryOfflineAi()}
                className="rounded-full border border-border px-3 py-1 text-xs text-foreground hover:bg-secondary"
              >
                Resume
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const LEVELS: { value: Level; label: string; hint: string }[] = [
  { value: "school", label: "School", hint: "Matric / O-Level" },
  { value: "college", label: "College", hint: "FSc / A-Level / MDCAT / ECAT" },
  { value: "university", label: "University", hint: "Undergraduate" },
];

/** Three short buttons that always fit a phone screen; the exam names show underneath. */
function LevelPicker({ value, onChange }: { value: Level; onChange: (l: Level) => void }) {
  const current = LEVELS.find((l) => l.value === value) ?? LEVELS[0];
  return (
    <div className="min-w-0 sm:max-w-md">
      <div
        role="radiogroup"
        aria-label="Level"
        className="grid grid-cols-3 rounded-full border border-border bg-background p-0.5 text-xs"
      >
        {LEVELS.map((l) => (
          <button
            key={l.value}
            type="button"
            role="radio"
            aria-checked={value === l.value}
            onClick={() => onChange(l.value)}
            className={`rounded-full px-2 py-1.5 font-medium transition ${value === l.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <p className="mt-1 px-2 text-[11px] text-muted-foreground">{current.hint}</p>
    </div>
  );
}

function MentorChat({
  initialSubject,
  initialPrompt,
}: {
  initialSubject?: Subject;
  initialPrompt?: string;
}) {
  const { user } = useAuth();
  const [subject, setSubject] = useState<Subject>(initialSubject ?? "Math");
  const [lang, setLang] = useState<Lang>("en");
  const [level, setLevel] = useState<Level>("school");
  const greeting: Msg = {
    role: "assistant",
    text: "Hi! I'm your AI Mentor. Pick a subject, level, and language — then ask me anything.",
  };
  const [msgs, setMsgs] = useState<Msg[]>([greeting]);
  const [input, setInput, clearInput] = useDraft("draft:mentor:input");
  const [busy, setBusy] = useState(false);
  // Deep link (e.g. from Academy): prefill the box once, but never send automatically.
  useEffect(() => {
    if (initialPrompt) setInput(initialPrompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [memory, setMemory] = useState<MentorMemory>({ facts: [], enabled: true });
  const [showMemory, setShowMemory] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const ai = useOfflineAi();
  const { mode } = useAiMode();
  // Online can always answer; offline needs the model downloaded (or the basic fallback).
  const canAnswer =
    mode === "online" || ["downloaded", "loading", "ready", "error"].includes(ai.phase);
  const owner = user?.id ?? "guest";

  // Load saved history for this user + subject whenever subject changes.
  useEffect(() => {
    // Always show the copy saved on this device first (works with no internet).
    const local = readLocalMentorHistory(owner, subject);
    setMsgs(local.length > 0 ? local : [greeting]);
    if (!user) return;
    let cancelled = false;
    setLoadingHistory(true);
    (async () => {
      const { data, error } = await supabase
        .from("mentor_messages")
        .select("role, content, created_at")
        .eq("user_id", user.id)
        .eq("subject", subject)
        .order("created_at", { ascending: true })
        .limit(200);
      if (cancelled) return;
      if (error) {
        // Offline or server unreachable: keep the copy saved on this device.
        console.error("load mentor history", error);
      } else if (data && data.length > 0) {
        setMsgs(
          data.map((r) => ({
            role: r.role === "user" ? "user" : "assistant",
            text: r.content,
          })),
        );
      }
      setLoadingHistory(false);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, subject, owner]);

  // What the mentor remembers about this student (account for signed-in users, device for guests).
  useEffect(() => {
    let cancelled = false;
    void loadMemory(user?.id ?? null).then((m) => {
      if (!cancelled) setMemory(m);
    });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const updateMemory = (next: MentorMemory) => {
    setMemory(next);
    void saveMemory(user?.id ?? null, next);
  };

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const [confirmClear, setConfirmClear] = useState(false);
  const clearHistory = async () => {
    clearLocalMentorHistory(owner, subject);
    if (!user) {
      setMsgs([greeting]);
      toast.success("History cleared.");
      return;
    }
    const { error } = await supabase
      .from("mentor_messages")
      .delete()
      .eq("user_id", user.id)
      .eq("subject", subject);
    if (error) {
      toast.error("Failed to clear history.");
      return;
    }
    setMsgs([greeting]);
    toast.success("History cleared.");
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    void sendText(input);
  };

  const sendText = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy || !canAnswer) return;
    clearInput();
    setBusy(true);
    const nextMsgs: Msg[] = [...msgs, { role: "user", text }];
    setMsgs(nextMsgs);

    // Persist the user message immediately (fire-and-forget) for signed-in students.
    if (user) {
      supabase
        .from("mentor_messages")
        .insert({ user_id: user.id, subject, role: "user", content: text })
        .then(({ error }) => {
          if (error) console.error("save user msg", error);
        });
    }

    let reply = "";
    try {
      const history = msgs
        .filter((m, i) => !(i === 0 && m.role === "assistant" && m.text === greeting.text))
        .map((m) => ({ role: m.role, content: m.text }));
      // Always rebuild from the messages up to and including the question, so the question is
      // never replaced (the updater must be pure: React may run it twice).
      const result = await hybridChat(
        {
          subject,
          lang,
          level,
          history,
          message: text,
          memory: memory.enabled ? memory.facts : [],
        },
        (shown) => setMsgs([...nextMsgs, { role: "assistant", text: shown }]),
      );
      reply = result.text;
      if (!reply.trim()) throw new Error("Empty response from the mentor.");
      setMsgs([...nextMsgs, { role: "assistant", text: reply }]);
      if (result.notice) toast.message(result.notice);
      if (user) {
        supabase
          .from("mentor_messages")
          .insert({ user_id: user.id, subject, role: "assistant", content: reply })
          .then(({ error }) => {
            if (error) console.error("save assistant msg", error);
          });
      }
      writeLocalMentorHistory(owner, subject, [...nextMsgs, { role: "assistant", text: reply }]);
      // Quietly update what the mentor remembers (online answers only; skipped when memory is off).
      const userTurns = nextMsgs.filter((m) => m.role === "user").length;
      if (memory.enabled && result.via === "online" && shouldRemember(userTurns, text)) {
        const before = memory.facts;
        void rememberExchange({ subject, lang, memory: before, user: text, assistant: reply })
          .then((facts) => {
            if (JSON.stringify(facts) !== JSON.stringify(before)) {
              updateMemory({ facts, enabled: true });
            }
          })
          .catch(() => {
            /* memory is best-effort */
          });
      }
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : "The mentor failed to answer.";
      toast.error(message);
      setMsgs([...nextMsgs, { role: "assistant", text: `⚠️ ${message}` }]);
      writeLocalMentorHistory(owner, subject, nextMsgs);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="space-y-3 border-b border-border p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as Subject)}
            aria-label="Subject"
            className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm sm:max-w-xs"
          >
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <div className="inline-flex shrink-0 rounded-full border border-border bg-background p-0.5 text-xs">
            <button
              onClick={() => setLang("en")}
              className={`rounded-full px-3 py-1 ${lang === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("ur")}
              className={`rounded-full px-3 py-1 ${lang === "ur" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              اردو
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowMemory(true)}
            aria-label="What the mentor remembers"
            title="What the mentor remembers about you"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-secondary hover:text-foreground sm:ml-auto sm:w-auto sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <Brain className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Memory</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            aria-label="Clear history"
            title="Clear saved chats for this subject"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-secondary hover:text-foreground sm:w-auto sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear history</span>
          </button>
          <Dialog open={showMemory} onOpenChange={setShowMemory}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>What your mentor remembers</DialogTitle>
                <DialogDescription>
                  Short study notes (like your level or weak topics) so answers fit you.{" "}
                  {user
                    ? "Saved in your account."
                    : "Saved on this device. Sign in to keep them on every device."}
                </DialogDescription>
              </DialogHeader>
              <label className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm">
                <span>Remember things about me</span>
                <input
                  type="checkbox"
                  checked={memory.enabled}
                  onChange={(e) => updateMemory({ ...memory, enabled: e.target.checked })}
                  className="h-4 w-4"
                />
              </label>
              {memory.facts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nothing yet. As you chat online, useful notes show up here, and you can remove any
                  of them.
                </p>
              ) : (
                <ul className="max-h-60 space-y-1.5 overflow-y-auto">
                  {memory.facts.map((f, i) => (
                    <li
                      key={f}
                      className="flex items-start justify-between gap-2 rounded-md bg-[var(--color-parchment)] px-3 py-1.5 text-sm"
                    >
                      <span>{f}</span>
                      <button
                        type="button"
                        aria-label={`Forget: ${f}`}
                        onClick={() =>
                          updateMemory({ ...memory, facts: memory.facts.filter((_, j) => j !== i) })
                        }
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {memory.facts.length > 0 && (
                <button
                  type="button"
                  onClick={() => updateMemory({ ...memory, facts: [] })}
                  className="self-start text-xs font-medium text-destructive underline-offset-4 hover:underline"
                >
                  Forget everything
                </button>
              )}
            </DialogContent>
          </Dialog>
          <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear saved chats?</AlertDialogTitle>
                <AlertDialogDescription>
                  All saved chats for {subject} will be deleted. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => void clearHistory()}>Clear</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <LevelPicker value={level} onChange={setLevel} />
        {(loadingHistory || !user) && (
          <div className="text-xs text-muted-foreground">
            {loadingHistory ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="h-3 w-3 animate-spin" /> Loading history…
              </span>
            ) : (
              "Chats are saved on this device. Sign in to keep them across devices."
            )}
          </div>
        )}
      </div>
      <div ref={scroller} className="h-96 space-y-4 overflow-y-auto p-6">
        {msgs.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-[var(--color-ember)]/15 text-[var(--color-ember)]"}`}
            >
              {m.role === "user" ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div
              {...urduProps(isMostlyUrdu(m.text))}
              className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${isMostlyUrdu(m.text) ? "urdu-text" : ""} ${m.role === "user" ? "whitespace-pre-wrap bg-primary text-primary-foreground" : "bg-[var(--color-parchment)] text-foreground"}`}
            >
              {m.role === "assistant" ? (
                <div className="space-y-2 text-sm leading-relaxed [&_p]:my-1 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-0.5 [&_h1]:mt-2 [&_h1]:text-base [&_h1]:font-semibold [&_h2]:mt-2 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:font-semibold [&_strong]:font-semibold [&_em]:italic [&_code]:rounded [&_code]:bg-black/5 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-black/5 [&_pre]:p-2 [&_a]:text-[var(--color-ember)] [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:italic [&_table]:my-2 [&_th]:border [&_th]:border-border [&_th]:px-2 [&_th]:py-1 [&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {protectCurrency(m.text)}
                  </ReactMarkdown>
                </div>
              ) : (
                m.text
              )}
            </div>
          </div>
        ))}
        {msgs.length <= 1 && !busy && (
          <div className="grid gap-2 pt-1">
            <div className="text-xs font-medium text-muted-foreground">
              {lang === "ur" ? "یہاں سے شروع کریں" : "Tap one to start"}
            </div>
            {STARTERS[lang].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void sendText(q)}
                disabled={!canAnswer}
                {...urduProps(lang === "ur")}
                className={`press rounded-xl border border-border bg-card px-3 py-2.5 text-left text-sm text-foreground transition hover:bg-secondary disabled:opacity-50 ${lang === "ur" ? "urdu-text" : ""}`}
              >
                ✨ {q}
              </button>
            ))}
          </div>
        )}
        {busy && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-ember)]/15 text-[var(--color-ember)]">
              <Bot className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-[var(--color-parchment)] px-4 py-2 text-sm text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />{" "}
              {mode === "online" || ai.phase === "ready" || ai.phase === "error"
                ? "Thinking…"
                : "Getting the AI ready…"}
            </div>
          </div>
        )}
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-border p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            lang === "ur"
              ? "اپنا سوال یہاں لکھیں — مثلاً نیوٹن کا دوسرا قانون مثال کے ساتھ سمجھائیں"
              : "Ask any question — e.g. Explain Newton's second law with an example"
          }
          {...urduProps(lang === "ur" || hasUrdu(input))}
          className={`min-w-0 flex-1 rounded-lg border border-input bg-background px-4 py-2 text-sm ${lang === "ur" || hasUrdu(input) ? "urdu-text" : ""}`}
          disabled={busy}
        />
        <button
          type="submit"
          disabled={busy || !input.trim() || !canAnswer}
          title={canAnswer ? undefined : "Download the offline mentor first, or switch to Online"}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send
        </button>
      </form>
    </div>
  );
}

const STARTERS: Record<"en" | "ur", string[]> = {
  en: [
    "Why is the sky blue but sunsets red? Explain it like I'm 12.",
    "Teach me a maths trick that makes mental calculation faster.",
    "Quiz me with 3 tricky questions on this subject, one at a time.",
  ],
  ur: [
    "آسمان نیلا مگر غروب سرخ کیوں ہوتا ہے؟ آسان انداز میں سمجھائیں۔",
    "حساب کی کوئی ایسی ترکیب سکھائیں جس سے زبانی حساب تیز ہو جائے۔",
    "اس مضمون سے تین مشکل سوال ایک ایک کر کے پوچھیں۔",
  ],
};

type QuizDiff = "easy" | "medium" | "hard";

function QuizPanel() {
  const [subject, setSubject] = useState<Subject>("Math");
  const [topic, setTopic] = useState("");
  const [diff, setDiff] = useState<QuizDiff>("medium");
  const [level, setLevel] = useState<Level>("school");
  const [lang, setLang] = useState<Lang>("en");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const ai = useOfflineAi();
  const { mode: aiMode } = useAiMode();
  const [progress, setProgress] = useState("");
  const aiReady =
    aiMode === "online" || ["downloaded", "loading", "ready", "error"].includes(ai.phase);

  const start = async () => {
    setLoading(true);
    setProgress("");
    try {
      const res = await hybridQuiz({
        subject,
        topic: topic.trim(),
        difficulty: diff,
        level,
        lang,
        count,
        onProgress: (done, total) => setProgress(`${done} of ${total} questions ready…`),
      });
      if (res.questions.length === 0) {
        toast.error("Could not make a quiz. Please try again.");
        return;
      }
      if (res.notice) toast.message(res.notice);
      if (res.fromBank > 0) {
        toast.message(
          `${res.fromBank} question${res.fromBank > 1 ? "s" : ""} came from the built-in practice bank (English).`,
        );
      }
      setQuestions(res.questions);
      setIdx(0);
      setAnswers([]);
      setDone(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate quiz.");
    } finally {
      setLoading(false);
    }
  };

  const pick = (choice: number) => {
    if (!questions) return;
    const next = [...answers, choice];
    setAnswers(next);
    if (idx + 1 >= questions.length) setDone(true);
    else setIdx(idx + 1);
  };

  const reset = () => {
    setQuestions(null);
    setAnswers([]);
    setIdx(0);
    setDone(false);
  };

  if (!questions) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-ember)]/15 text-[var(--color-ember)]">
          <Sparkles className="h-5 w-5" />
        </div>
        <h2 className="font-display text-2xl text-foreground">Generate an AI quiz</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick a subject and (optionally) a topic. The AI mentor writes a fresh quiz on your device
          every time — online for the best quality, or on your device without internet.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-muted-foreground">
            Subject
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            >
              {SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <div className="text-xs font-medium text-muted-foreground sm:col-span-2">
            Level
            <div className="mt-1 text-foreground">
              <LevelPicker value={level} onChange={setLevel} />
            </div>
          </div>
          <label className="text-xs font-medium text-muted-foreground">
            Difficulty
            <select
              value={diff}
              onChange={(e) => setDiff(e.target.value as QuizDiff)}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
          <label className="text-xs font-medium text-muted-foreground">
            Number of questions
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            >
              {[3, 5, 7, 10].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-medium text-muted-foreground sm:col-span-2">
            Topic (optional — leave blank for a broad quiz)
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Newton's laws, algebraic identities, photosynthesis…"
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </label>
          <div className="flex items-center gap-2 text-xs sm:col-span-2">
            <span className="text-muted-foreground">Language:</span>
            <div className="inline-flex rounded-full border border-border bg-background p-0.5">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-full px-3 py-1 ${lang === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("ur")}
                className={`rounded-full px-3 py-1 ${lang === "ur" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                اردو
              </button>
            </div>
          </div>
        </div>
        <button
          onClick={start}
          disabled={loading || !aiReady}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {loading
            ? progress || "Generating…"
            : aiReady
              ? "Generate quiz"
              : "Download the offline mentor first"}
        </button>
      </div>
    );
  }

  if (done) {
    const score = answers.reduce((acc, a, i) => acc + (a === questions[i]?.answer ? 1 : 0), 0);
    return (
      <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="text-center">
          <h2 className="font-display text-3xl text-foreground">Your score</h2>
          <div className="my-6 font-display text-6xl text-[var(--color-ember)]">
            {score} / {questions.length}
          </div>
          <p className="text-sm text-muted-foreground">
            {score === questions.length
              ? "Perfect! 🎉"
              : score >= questions.length / 2
                ? "Nice work — keep going."
                : "Review the explanations below and try again."}
          </p>
        </div>
        <ul className="mt-8 space-y-4">
          {questions.map((q, i) => {
            const chosen = answers[i];
            const correct = chosen === q.answer;
            return (
              <li key={i} className="rounded-xl border border-border bg-background p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Q{i + 1} · {correct ? "Correct" : "Incorrect"}
                </div>
                <div
                  {...urduProps(isMostlyUrdu(q.q))}
                  className={`mt-1 font-medium text-foreground ${isMostlyUrdu(q.q) ? "urdu-text" : ""}`}
                >
                  {q.q}
                </div>
                <div className="mt-2 grid gap-1 text-sm">
                  {q.options.map((o, oi) => (
                    <div
                      key={oi}
                      className={`rounded px-2 py-1 ${oi === q.answer ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : oi === chosen ? "bg-red-500/10 text-red-700 dark:text-red-400" : "text-muted-foreground"}`}
                    >
                      <span {...urduProps(isMostlyUrdu(o))}>
                        {String.fromCharCode(65 + oi)}. {o}
                      </span>
                    </div>
                  ))}
                </div>
                {q.explanation && (
                  <div
                    {...urduProps(isMostlyUrdu(q.explanation))}
                    className={`mt-2 text-xs text-muted-foreground ${isMostlyUrdu(q.explanation) ? "urdu-text" : ""}`}
                  >
                    <strong>Why:</strong> {q.explanation}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={start}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}{" "}
            Generate another
          </button>
          <button
            onClick={reset}
            className="rounded-full border border-border px-5 py-2 text-sm font-medium text-foreground hover:bg-secondary"
          >
            Change settings
          </button>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  return (
    <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
      <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
        <span>
          Question {idx + 1} of {questions.length}
        </span>
        <button
          onClick={reset}
          className="text-xs normal-case tracking-normal text-muted-foreground underline hover:text-foreground"
        >
          Cancel
        </button>
      </div>
      <h3
        {...urduProps(isMostlyUrdu(q.q))}
        className={`font-display text-2xl text-foreground ${isMostlyUrdu(q.q) ? "urdu-text" : ""}`}
      >
        {q.q}
      </h3>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {q.options.map((o: string, i: number) => (
          <button
            key={i}
            onClick={() => pick(i)}
            {...urduProps(isMostlyUrdu(o))}
            className={`rounded-xl border border-border bg-background px-4 py-3 text-left text-sm text-foreground transition hover:border-[var(--color-ember)] ${isMostlyUrdu(o) ? "urdu-text" : ""}`}
          >
            {String.fromCharCode(65 + i)}. {o}
          </button>
        ))}
      </div>
    </div>
  );
}
