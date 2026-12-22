import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardHeader } from "@/components/DashboardHeader";
import { GroupNav } from "@/components/GroupNav";
import { useAuth } from "@/hooks/useAuth";
import { gradeScore } from "@/lib/grades";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";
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
  closed_at: string | null;
}

function StatCell({
  icon,
  label,
  value,
  accent,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="min-w-0 px-3 py-3 text-center sm:px-5 sm:text-left">
      <div
        className={`flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-wider sm:justify-start sm:text-xs ${accent ? "text-[var(--color-ember)]" : "text-muted-foreground"}`}
      >
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div
        className={`mt-1 truncate font-display text-xl sm:text-2xl ${accent ? "text-[var(--color-ember)]" : "text-foreground"}`}
      >
        {value}
      </div>
    </div>
  );
}

function StudentDashboard() {
  const { profile, refreshProfile, user } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState<EnrolledClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [grades, setGrades] = useState<{ grade: string | null; class_code: string }[]>([]);
  const [academy, setAcademy] = useState<AcademyCategory[] | null>(null);
  const [streak, setStreak] = useState<number | null>(null);

  // Live journal streak (server-computed, never stale) and lazily-loaded Academy data for suggestions.
  useEffect(() => {
    if (!user) return;
    supabase.rpc("my_journal_streak").then(({ data, error }) => {
      if (!error && typeof data === "number") setStreak(data);
    });
  }, [user]);

  const load = useCallback(async () => {
    if (!user) return;
    // Enrollments and grades do not depend on each other, so ask for both at once.
    const [{ data: enr }, { data: subs }] = await Promise.all([
      supabase.from("enrollments").select("class_code").eq("student_id", user.id),
      supabase
        .from("submissions")
        .select("grade, assignment_id, assignments(class_code)")
        .eq("student_id", user.id),
    ]);
    const codes = (enr ?? []).map((e) => e.class_code);
    let clsList: EnrolledClass[] = [];
    if (codes.length > 0) {
      const { data: cls } = await supabase
        .from("classes")
        .select("class_code, title, grade, closed_at")
        .in("class_code", codes);
      clsList = (cls ?? []) as EnrolledClass[];
    }
    setClasses(clsList);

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
  useLiveRefresh(load, ["enrollments", "classes", `submissions:student_id=eq.${user?.id}`], !!user);

  // Predictive analytics: parse numeric grades, compute overall + per-class avg
  const analytics = useMemo(() => {
    const numeric = grades
      .map((g) => {
        const score = gradeScore(g.grade);
        return score === null ? null : { class_code: g.class_code, score };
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

  const streakDays = streak ?? profile.current_streak;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Student Home" role={profile.role} email={profile.email} />

      <main className="mx-auto max-w-6xl px-6 pb-16 pt-5 sm:pt-8">
        {user && <DailyQuote userId={user.id} />}
        <div className="mb-4 sm:mb-6">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Hello, {profile.full_name?.trim() || profile.email.split("@")[0]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground sm:mt-2 sm:text-base">
            Pick up where you left off, or explore something new today.
          </p>
        </div>

        <section
          aria-label="Your progress"
          className="mb-6 overflow-hidden rounded-2xl border border-border bg-[var(--color-parchment)]"
        >
          <div className="grid grid-cols-3 divide-x divide-border">
            <StatCell
              icon={<Flame className="h-3.5 w-3.5 shrink-0" />}
              label="Streak"
              value={`${streakDays} ${streakDays === 1 ? "day" : "days"}`}
            />
            <StatCell
              icon={<TrendingUp className="h-3.5 w-3.5 shrink-0" />}
              label="Success"
              value={analytics.avg === null ? "—" : `${Math.round(analytics.avg)}%`}
            />
            <StatCell
              icon={<AlertCircle className="h-3.5 w-3.5 shrink-0" />}
              label="Weak areas"
              value={weakCount === 0 ? "None" : String(weakCount)}
              accent={weakCount > 0}
            />
          </div>
          {analytics.avg === null && (
            <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
              Submit and get graded work to unlock your predicted success score.
            </p>
          )}
          {weakCount > 0 && (
            <div className="border-t border-border bg-card p-3">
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
                          <Sparkles className="h-3 w-3" /> Ask AI Mentor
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
            </div>
          )}
        </section>

        <GroupNav role={profile.role} />

        <div className="grid gap-6 md:grid-cols-2">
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
                      <span className="text-foreground">
                        {c.title}
                        {c.closed_at && (
                          <span className="ml-2 rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-medium text-destructive">
                            Closed
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {c.class_code}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--color-ember)]/40 bg-card p-6 shadow-sm">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-ember)]/15 text-[var(--color-ember)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl text-foreground">Find a mentor</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Browse public mentors by subject, or enter a private mentor's code to ask to join
              their classroom. You can also apply to become a mentor yourself.
            </p>
            <Link
              to="/classroom"
              className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
            >
              Open Classroom
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
