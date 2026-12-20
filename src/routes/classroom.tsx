import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { GraduationCap, Lock, Globe, Search, Users, Sparkles } from "lucide-react";
import { DashboardHeader } from "@/components/DashboardHeader";
import { BackButton } from "@/components/BackButton";
import { BrandedLoader } from "@/components/BrandedLoader";
import { useAuth } from "@/hooks/useAuth";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import { supabase } from "@/integrations/supabase/client";
import { brand } from "@/lib/brand";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/classroom")({
  head: () => ({
    meta: [
      { title: "Classroom — Find a Mentor | CreaVerse" },
      {
        name: "description",
        content:
          "Find a mentor by subject or code, ask to join their classroom, or apply to become a mentor yourself.",
      },
      { property: "og:title", content: "Classroom — CreaVerse" },
      { property: "og:url", content: `${brand.siteUrl}/classroom` },
    ],
    links: [{ rel: "canonical", href: `${brand.siteUrl}/classroom` }],
  }),
  component: ClassroomPage,
});

interface MentorHit {
  workspace_code: string;
  mentor_name: string;
  subject: string;
  visibility: string;
  join_questions: string[];
  student_count: number;
}
interface MyClass {
  class_code: string;
  title: string;
  closed_at: string | null;
}
interface MyRequest {
  id: string;
  class_code: string;
  status: string;
  created_at: string;
}
interface MyApplication {
  id: string;
  subject: string;
  visibility: string;
  status: string;
  review_note: string | null;
  created_at: string;
}

const MENTOR_QUESTIONS = [
  "Why do you want to mentor, and who do you want to help?",
  "What qualifies you to teach this subject (studies, results, experience)?",
];

function formatCode(c: string) {
  return c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
}

function ClassroomPage() {
  const { user, profile, loading } = useAuth();

  if (loading) return <BrandedLoader />;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Classroom" role={profile?.role} email={profile?.email} />
      <div className="mx-auto max-w-6xl px-6 py-6">
        <BackButton to="/" />
      </div>
      <main className="mx-auto max-w-6xl space-y-8 px-6 pb-16">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground">
            Classroom
          </h1>
          <p className="mt-2 text-muted-foreground">
            Learn with real mentors. Find one, ask to join, and study together.
          </p>
        </div>
        {!user || !profile ? (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <p className="text-sm text-muted-foreground">
              An account is needed for Classroom. It takes a minute and is free.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground"
              >
                Create an account
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signin" }}
                className="rounded-full border border-border bg-card px-6 py-2.5 text-sm font-medium text-foreground"
              >
                Sign in
              </Link>
            </div>
          </div>
        ) : (
          <SignedIn userId={user.id} role={profile.role} />
        )}
      </main>
    </div>
  );
}

function SignedIn({ userId, role }: { userId: string; role: string }) {
  const isMentor = role === "teacher";
  const isAdmin = role === "admin";
  return (
    <>
      {isMentor && (
        <section className="rounded-2xl border border-[var(--color-ember)]/40 bg-card p-6 shadow-sm">
          <h2 className="font-display text-xl text-foreground">Your mentor workspace</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your classroom, join requests, assignments and your public or private code.
          </p>
          <Link
            to="/mentor-studio"
            className="mt-4 inline-flex rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground"
          >
            Open Mentor Studio
          </Link>
        </section>
      )}
      {!isAdmin && <MyClassrooms userId={userId} />}
      <FindMentor />
      {role === "student" && <BecomeMentor userId={userId} />}
    </>
  );
}

function MyClassrooms({ userId }: { userId: string }) {
  const [classes, setClasses] = useState<MyClass[]>([]);
  const [requests, setRequests] = useState<MyRequest[]>([]);
  const [ready, setReady] = useState(false);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [{ data: enr }, { data: reqs }] = await Promise.all([
      supabase.from("enrollments").select("class_code").eq("student_id", userId),
      supabase
        .from("class_join_requests")
        .select("id, class_code, status, created_at")
        .eq("student_id", userId)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);
    const codes = (enr ?? []).map((e) => e.class_code);
    if (codes.length) {
      const { data: cls } = await supabase
        .from("classes")
        .select("class_code, title, closed_at")
        .in("class_code", codes);
      setClasses((cls ?? []) as MyClass[]);
    } else setClasses([]);
    setRequests((reqs ?? []) as MyRequest[]);
    setReady(true);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);
  useLiveRefresh(load, ["enrollments", "class_join_requests", "classes"]);

  const cancel = async (id: string) => {
    setCancelling(id);
    const { error } = await supabase.rpc("cancel_join_request", { _id: id });
    setCancelling(null);
    if (error) return toast.error(error.message);
    toast.success("Request cancelled");
    await load();
  };

  if (!ready || (classes.length === 0 && requests.length === 0)) return null;
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
        <GraduationCap className="h-5 w-5" /> My classrooms
      </h2>
      {classes.length > 0 && (
        <ul className="mt-3 space-y-2">
          {classes.map((c) => (
            <li key={c.class_code}>
              <Link
                to="/student/class/$classCode"
                params={{ classCode: c.class_code }}
                className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-sm hover:border-[var(--color-ember)]/50"
              >
                <span className="text-foreground">
                  {c.title}
                  {c.closed_at && (
                    <span className="ml-2 rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-medium text-destructive">
                      Closed
                    </span>
                  )}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {formatCode(c.class_code)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {requests.some((r) => r.status !== "approved") && (
        <div className="mt-4">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Your requests
          </h3>
          <ul className="mt-2 space-y-1 text-sm">
            {requests
              .filter((r) => r.status !== "approved")
              .map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    {formatCode(r.class_code)} · {new Date(r.created_at).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs ${
                        r.status === "pending"
                          ? "bg-secondary text-foreground"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {r.status === "pending" ? "Waiting for the mentor" : "Not accepted"}
                    </span>
                    {r.status === "pending" && (
                      <button
                        type="button"
                        disabled={cancelling === r.id}
                        onClick={() => cancel(r.id)}
                        className="rounded-full border border-border px-3 py-0.5 text-xs font-medium text-foreground transition hover:border-destructive/50 hover:text-destructive disabled:opacity-60"
                      >
                        {cancelling === r.id ? "Cancelling…" : "Cancel"}
                      </button>
                    )}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function FindMentor() {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<MentorHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [target, setTarget] = useState<MentorHit | null>(null);

  const search = useCallback(async (text: string) => {
    setSearching(true);
    const { data, error } = await supabase.rpc("search_mentors", { _q: text });
    setSearching(false);
    setSearched(true);
    if (error) return toast.error(error.message);
    setHits(
      (data ?? []).map((h) => ({
        ...h,
        join_questions: Array.isArray(h.join_questions) ? (h.join_questions as string[]) : [],
      })),
    );
  }, []);

  useEffect(() => {
    search("");
  }, [search]);
  useLiveRefresh(() => search(q), ["mentor_workspaces"]);

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
        <Users className="h-5 w-5" /> Find a mentor
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Search public mentors by name or subject. Private mentors only appear when you enter their
        exact code.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(q);
        }}
        className="mt-4 flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={60}
            placeholder="Mentor name, subject or code"
            aria-label="Search mentors"
            className="w-full rounded-lg border border-input bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[var(--color-ember)]"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {searching ? "Searching…" : "Search"}
        </button>
      </form>

      {searched && hits.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No mentors found. Check the spelling, or ask your mentor for their code.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {hits.map((h) => (
            <li
              key={h.workspace_code}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-foreground">{h.mentor_name}</div>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    {h.visibility === "public" ? (
                      <Globe className="h-3 w-3" />
                    ) : (
                      <Lock className="h-3 w-3" />
                    )}
                    {h.visibility === "public" ? "Public" : "Private"}
                  </span>
                </div>
                <div className="mt-1 text-sm text-muted-foreground">{h.subject}</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {h.student_count} student{h.student_count === 1 ? "" : "s"} ·{" "}
                  <span className="font-mono">{formatCode(h.workspace_code)}</span>
                </div>
              </div>
              <button
                onClick={() => setTarget(h)}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Ask to join
              </button>
            </li>
          ))}
        </ul>
      )}
      <JoinDialog target={target} onClose={() => setTarget(null)} />
    </section>
  );
}

function JoinDialog({ target, onClose }: { target: MentorHit | null; onClose: () => void }) {
  const [answers, setAnswers] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setAnswers(target ? target.join_questions.map(() => "") : []);
  }, [target]);

  const submit = async () => {
    if (!target) return;
    setBusy(true);
    const { error } = await supabase.rpc("request_to_join", {
      _code: target.workspace_code,
      _answers: answers,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Request sent. You will be notified when the mentor replies.");
    onClose();
  };

  const missing = answers.some((a) => !a.trim());
  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Join {target?.mentor_name}'s classroom</DialogTitle>
          <DialogDescription>
            {target?.subject}.{" "}
            {target && target.join_questions.length > 0
              ? "The mentor would like you to answer these first."
              : "Send a request and the mentor will review it."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {target?.join_questions.map((qn, i) => (
            <label key={i} className="block text-sm">
              <span className="font-medium text-foreground">{qn}</span>
              <textarea
                value={answers[i] ?? ""}
                onChange={(e) =>
                  setAnswers((a) => a.map((v, j) => (j === i ? e.target.value.slice(0, 500) : v)))
                }
                rows={3}
                className="mt-1 w-full rounded-lg border border-input bg-background p-2 text-sm outline-none focus:border-[var(--color-ember)]"
              />
            </label>
          ))}
        </div>
        <DialogFooter>
          <button
            onClick={onClose}
            className="rounded-full border border-border px-5 py-2 text-sm text-foreground"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={busy || missing}
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {busy ? "Sending…" : "Send request"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BecomeMentor({ userId }: { userId: string }) {
  const [latest, setLatest] = useState<MyApplication | null>(null);
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [answers, setAnswers] = useState<string[]>(MENTOR_QUESTIONS.map(() => ""));
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("mentor_applications")
      .select("id, subject, visibility, status, review_note, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1);
    setLatest((data?.[0] as MyApplication | undefined) ?? null);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);
  useLiveRefresh(load, ["mentor_applications"]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.rpc("apply_to_be_mentor", {
      _subject: subject,
      _visibility: visibility,
      _answers: MENTOR_QUESTIONS.map((q, i) => ({ q, a: answers[i] })),
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Request sent. An admin will review it soon.");
    setOpen(false);
    await load();
  };

  const pending = latest?.status === "pending";
  return (
    <section className="rounded-2xl border border-[var(--color-ember)]/40 bg-card p-6 shadow-sm">
      <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
        <Sparkles className="h-5 w-5 text-[var(--color-ember)]" /> Become a mentor
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Share what you know. Tell us your subject, answer a few short questions, and an admin will
        review your request. If approved you get your own classroom with a unique code.
      </p>
      {pending ? (
        <p className="mt-4 rounded-lg bg-secondary px-4 py-3 text-sm text-foreground">
          Your request for <strong>{latest?.subject}</strong> is waiting for review.
        </p>
      ) : (
        <>
          {latest?.status === "rejected" && (
            <p className="mt-4 rounded-lg bg-secondary px-4 py-3 text-sm text-foreground">
              Your last request was not approved
              {latest.review_note ? `: ${latest.review_note}` : "."} You can apply again.
            </p>
          )}
          {!open ? (
            <button
              onClick={() => setOpen(true)}
              className="mt-4 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground"
            >
              Apply to be a mentor
            </button>
          ) : (
            <form onSubmit={submit} className="mt-4 space-y-4">
              <label className="block text-sm">
                <span className="font-medium text-foreground">Your subject or field</span>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={80}
                  required
                  placeholder="e.g. FSc Physics, Python for beginners"
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-[var(--color-ember)]"
                />
              </label>
              <fieldset>
                <legend className="text-sm font-medium text-foreground">
                  Who can find your classroom?
                </legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      ["public", "Public", "Students can find you by name or subject."],
                      ["private", "Private", "Students need your code to find you."],
                    ] as const
                  ).map(([v, label, hint]) => (
                    <label
                      key={v}
                      className={`cursor-pointer rounded-lg border p-3 text-sm ${
                        visibility === v
                          ? "border-[var(--color-ember)] bg-[var(--color-parchment)]"
                          : "border-border"
                      }`}
                    >
                      <input
                        type="radio"
                        name="visibility"
                        className="sr-only"
                        checked={visibility === v}
                        onChange={() => setVisibility(v)}
                      />
                      <div className="font-medium text-foreground">{label}</div>
                      <div className="text-xs text-muted-foreground">{hint}</div>
                    </label>
                  ))}
                </div>
              </fieldset>
              {MENTOR_QUESTIONS.map((q, i) => (
                <label key={q} className="block text-sm">
                  <span className="font-medium text-foreground">{q}</span>
                  <textarea
                    value={answers[i]}
                    onChange={(e) =>
                      setAnswers((a) =>
                        a.map((v, j) => (j === i ? e.target.value.slice(0, 1000) : v)),
                      )
                    }
                    required
                    minLength={10}
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-input bg-background p-2 text-sm outline-none focus:border-[var(--color-ember)]"
                  />
                </label>
              ))}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
                >
                  {busy ? "Sending…" : "Send request"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-border px-6 py-2.5 text-sm text-foreground"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}
