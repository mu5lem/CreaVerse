import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardHeader } from "@/components/DashboardHeader";
import { BackButton } from "@/components/BackButton";
import { GroupNav } from "@/components/GroupNav";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { brand } from "@/lib/brand";
import type { AcademyCategory } from "@/lib/academy-data";
import { mentorPromptFor, mentorSubjectFor, suggestForText } from "@/lib/academy-utils";
import { Flame, Sparkles, BookOpen, GraduationCap, TrendingUp, AlertCircle } from "lucide-react";
import { DailyQuote } from "@/components/DailyQuote";

export const Route = createFileRoute("/student/dashboard")({
  component: () => (
    <ProtectedRoute role="student">
      <StudentDashboard />
    </ProtectedRoute>
  ),
});

interface EnrolledClass {
  class_code: string;
  title: string;
  grade: string | null;
}

function StudentDashboard() {
  const { profile, signOut, refreshProfile, user } = useAuth();
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState("");
  const [upgrading, setUpgrading] = useState(false);
  const [classCode, setClassCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [classes, setClasses] = useState<EnrolledClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [grades, setGrades] = useState<{ grade: string | null; class_code: string }[]>([]);
  const [schoolName, setSchoolName] = useState("");
  const [requesting, setRequesting] = useState(false);
  const [academy, setAcademy] = useState<AcademyCategory[] | null>(null);
  const [streak, setStreak] = useState<number | null>(null);

  // Live journal streak (server-computed, never stale) and lazily-loaded CreaAcademy data for suggestions.
  useEffect(() => {
    if (!user) return;
    supabase.rpc("my_journal_streak").then(({ data, error }) => {
      if (!error && typeof data === "number") setStreak(data);
    });
  }, [user]);

  const handleRequestCode = async () => {
    if (!user || requesting) return;
    setRequesting(true);
    const { error } = await supabase.from("teacher_requests").insert({
      user_id: user.id,
      school_name: schoolName.trim() || null,
    });
    setRequesting(false);
    if (error) return toast.error(error.message);
    toast.success("Request sent — an admin will review it soon.");
    setSchoolName("");
  };

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: enr } = await supabase
      .from("enrollments")
      .select("class_code")
      .eq("student_id", user.id);
    const codes = (enr ?? []).map((e) => e.class_code);
    let clsList: EnrolledClass[] = [];
    if (codes.length > 0) {
      const { data: cls } = await supabase
        .from("classes")
        .select("class_code, title, grade")
        .in("class_code", codes);
      clsList = (cls ?? []) as EnrolledClass[];
    }
    setClasses(clsList);

    // Predictive analytics: fetch own submissions with grades
    const { data: subs } = await supabase
      .from("submissions")
      .select("grade, assignment_id, assignments(class_code)")
      .eq("student_id", user.id);
    type SubRow = { grade: string | null; assignments: { class_code: string } | null };
    const mapped = ((subs ?? []) as unknown as SubRow[])
      .map((s) => ({ grade: s.grade, class_code: s.assignments?.class_code ?? "" }))
      .filter((s) => s.class_code);
    setGrades(mapped);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || joining) return;
    const code = classCode.trim().toUpperCase();
    if (!code) return;
    setJoining(true);
    const { data, error } = await supabase.rpc("join_class", { _code: code });
    setJoining(false);
    const result = data as { success: boolean; error?: string } | null;
    if (error) {
      toast.error(error.message);
    } else if (!result?.success) {
      toast.error(result?.error ?? "Could not join that class");
    } else {
      toast.success("Enrolled!");
    }
    setClassCode("");
    await load();
  };

  const handleUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim() || upgrading) return;
    setUpgrading(true);
    try {
      const { data, error } = await supabase.rpc("request_role_upgrade", {
        requested_role: "teacher",
        invite_code: inviteCode.trim(),
      });
      if (error) throw error;
      const result = data as { success: boolean; error?: string };
      if (!result.success) {
        toast.error(result.error ?? "Invite code was rejected");
        return;
      }
      toast.success("You're now a teacher — welcome!");
      await refreshProfile();
      navigate({ to: "/teacher/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setUpgrading(false);
    }
  };

  // Predictive analytics: parse numeric grades, compute overall + per-class avg
  const analytics = useMemo(() => {
    const numeric = grades
      .map((g) => {
        if (!g.grade) return null;
        const m = g.grade.match(/(\d+(?:\.\d+)?)/);
        if (!m) return null;
        const val = parseFloat(m[1]);
        // Normalize: if looks like /10 scale
        return { class_code: g.class_code, score: val > 10 ? val : val * 10 };
      })
      .filter((x): x is { class_code: string; score: number } => x !== null);
    if (numeric.length === 0)
      return { avg: null as number | null, weak: [] as { class_code: string; avg: number }[] };
    const avg = numeric.reduce((a, b) => a + b.score, 0) / numeric.length;
    const byClass = new Map<string, number[]>();
    numeric.forEach((n) => {
      if (!byClass.has(n.class_code)) byClass.set(n.class_code, []);
      byClass.get(n.class_code)!.push(n.score);
    });
    const perClass = [...byClass.entries()].map(([class_code, arr]) => ({
      class_code,
      avg: arr.reduce((a, b) => a + b, 0) / arr.length,
    }));
    const weak = perClass
      .filter((c) => c.avg < 70)
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 3);
    return { avg, weak };
  }, [grades]);

  const weakCount = analytics.weak.length;
  useEffect(() => {
    if (weakCount === 0 || academy) return;
    import("@/lib/academy-data").then((m) => setAcademy(m.academyData));
  }, [weakCount, academy]);

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        title="Student Home"
        role={profile.role}
        email={profile.email}
        onSignOut={signOut}
      />

      <div className="mx-auto max-w-6xl px-6 py-6">
        <BackButton to="/" />
      </div>

      <main className="mx-auto max-w-6xl px-6 pb-16">
        {user && <DailyQuote userId={user.id} />}
        <div className="mb-10">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground">
            Hello, {profile.full_name?.trim() || profile.email.split("@")[0]}
          </h1>
          <p className="mt-2 text-muted-foreground">
            Pick up where you left off, or explore something new today.
          </p>
        </div>

        <div className="mb-8 flex items-center justify-between rounded-2xl border border-border bg-[var(--color-parchment)] p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-ember)]/15 text-[var(--color-ember)]">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Current streak
              </div>
              <div className="font-display text-2xl text-foreground">
                {streak ?? profile.current_streak}{" "}
                {(streak ?? profile.current_streak) === 1 ? "day" : "days"}
              </div>
            </div>
          </div>
          <div className="hidden text-right sm:block">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Learning is a habit
            </div>
            <div className="text-sm text-foreground">Small steps, every day.</div>
          </div>
        </div>

        <GroupNav role={profile.role} />

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
              <TrendingUp className="h-4 w-4" /> Success Score
            </div>
            {analytics.avg === null ? (
              <p className="text-sm text-muted-foreground">
                Submit and get graded work to unlock your predicted success score.
              </p>
            ) : (
              <>
                <div className="font-display text-4xl text-foreground">
                  {Math.round(analytics.avg)}%
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--color-parchment)]">
                  <div
                    className="h-full rounded-full bg-[var(--color-ember)] transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, analytics.avg))}%` }}
                  />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Based on your graded submissions across all classes.
                </p>
              </>
            )}
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
              <AlertCircle className="h-4 w-4" /> Weak Areas
            </div>
            {analytics.weak.length === 0 ? (
              <p className="text-sm text-muted-foreground">No weak areas detected — keep it up!</p>
            ) : (
              <ul className="space-y-2">
                {analytics.weak.map((w) => {
                  const title =
                    classes.find((c) => c.class_code === w.class_code)?.title ?? w.class_code;
                  const picks = academy ? suggestForText(academy, title, 2) : [];
                  return (
                    <li
                      key={w.class_code}
                      className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate">
                          {title}{" "}
                          <span className="font-mono text-xs text-muted-foreground">
                            {w.class_code}
                          </span>
                        </span>
                        <span className="shrink-0 text-[var(--color-ember)]">
                          {Math.round(w.avg)}%
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Link
                          to="/mentor"
                          search={{
                            subject: mentorSubjectFor(title),
                            prompt: mentorPromptFor(title),
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Sparkles className="h-3 w-3" /> Ask CreaMentor
                        </Link>
                        {picks.map((p) => (
                          <a
                            key={p.id}
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center gap-1 truncate rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                          >
                            <BookOpen className="h-3 w-3 shrink-0" />{" "}
                            <span className="truncate">{p.title}</span>
                          </a>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <form
            onSubmit={handleEnroll}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-parchment)] text-[var(--color-ink)]">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl text-foreground">Join a Class</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter the class code your teacher gave you.
            </p>
            <input
              value={classCode}
              onChange={(e) => setClassCode(e.target.value)}
              placeholder="Class code"
              className="mt-4 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm uppercase outline-none focus:border-[var(--color-ember)] focus:ring-2 focus:ring-[var(--color-ember)]/20"
            />
            <button
              type="submit"
              disabled={joining || !classCode.trim()}
              className="mt-3 w-full rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {joining ? "Joining…" : "Enroll"}
            </button>
          </form>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-parchment)] text-[var(--color-ink)]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h2 id="my-classes" className="scroll-mt-32 font-display text-xl text-foreground">
              My Classes
            </h2>
            {loading ? (
              <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
            ) : classes.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                You haven't joined any classes yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {classes.map((c) => (
                  <li key={c.class_code}>
                    <Link
                      to="/student/class/$classCode"
                      params={{ classCode: c.class_code }}
                      className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-sm transition hover:border-[var(--color-ember)]/50"
                    >
                      <span className="text-foreground">{c.title}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {c.class_code}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form
            onSubmit={handleUpgrade}
            className="rounded-2xl border border-[var(--color-ember)]/40 bg-card p-6 shadow-sm"
          >
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-ember)]/15 text-[var(--color-ember)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl text-foreground">Become a Teacher</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Got an invite code from {brand.name}? Enter it below to unlock a teacher workspace.
              Codes come from an existing admin or teacher — admin accounts are never self-service.
            </p>
            <input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Invite code"
              className="mt-4 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-[var(--color-ember)] focus:ring-2 focus:ring-[var(--color-ember)]/20"
            />
            <button
              type="submit"
              disabled={upgrading || !inviteCode.trim()}
              className="mt-3 w-full rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {upgrading ? "Checking…" : "Redeem code"}
            </button>
            <div className="mt-5 border-t border-border pt-4">
              <p className="text-sm text-muted-foreground">No code? Ask an admin for one.</p>
              <input
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                maxLength={150}
                placeholder="School name (optional)"
                className="mt-2 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-[var(--color-ember)] focus:ring-2 focus:ring-[var(--color-ember)]/20"
              />
              <button
                type="button"
                onClick={handleRequestCode}
                disabled={requesting}
                className="mt-3 w-full rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition hover:bg-secondary disabled:opacity-60"
              >
                {requesting ? "Sending…" : "Request a code from admin"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
