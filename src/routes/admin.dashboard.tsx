import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardHeader } from "@/components/DashboardHeader";
import { useAuth, type Role } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Users, GraduationCap, School, Star, Activity, Search, MessagesSquare } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useConfirm } from "@/components/ConfirmDialog";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/dashboard")({
  component: () => (
    <ProtectedRoute role="admin">
      <AdminDashboard />
    </ProtectedRoute>
  ),
});

interface Row {
  id: string;
  email: string;
  role: Role;
  is_suspended: boolean;
  full_name: string | null;
  username: string | null;
  school: string | null;
}

const PAGE_SIZE = 25;

function AdminDashboard() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [matching, setMatching] = useState(0);
  const [totals, setTotals] = useState({ all: 0, mentors: 0, students: 0 });
  const [pending, setPending] = useState(0);
  const [statsReady, setStatsReady] = useState(false);
  const [feedback, setFeedback] = useState<
    { id: string; rating: number; comments: string | null; created_at: string; email: string }[]
  >([]);

  // Search runs on the server, a moment after typing stops.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // One page of people, matching the search. Only 25 rows ever travel, however many users exist.
  const loadUsers = useCallback(async () => {
    let req = supabase
      .from("profiles")
      .select("id, email, role, is_suspended, full_name, username, school", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
    if (search) {
      const term = `%${search.replace(/[%_,()\\]/g, " ")}%`;
      req = req.or(
        `full_name.ilike.${term},username.ilike.${term},email.ilike.${term},school.ilike.${term}`,
      );
    }
    const { data, error, count } = await req;
    if (error) toast.error(error.message);
    else {
      setRows((data ?? []) as Row[]);
      setMatching(count ?? 0);
    }
    setLoading(false);
  }, [page, search]);

  // Headline numbers are counted by the database, not by downloading everyone.
  const loadStats = useCallback(async () => {
    const count = (role?: Role) => {
      const q = supabase.from("profiles").select("id", { count: "exact", head: true });
      return role ? q.eq("role", role) : q;
    };
    const [all, mentors, students, apps] = await Promise.all([
      count(),
      count("teacher"),
      count("student"),
      supabase
        .from("mentor_applications")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
    ]);
    setTotals({ all: all.count ?? 0, mentors: mentors.count ?? 0, students: students.count ?? 0 });
    setPending(apps.count ?? 0);
    setStatsReady(true);
  }, []);

  const loadFeedback = useCallback(async () => {
    const { data: fb } = await supabase
      .from("feedback")
      .select("id, rating, comments, created_at, user_id")
      .order("created_at", { ascending: false })
      .limit(50);
    const ids = [...new Set((fb ?? []).map((f) => f.user_id))];
    const { data: people } = ids.length
      ? await supabase.from("profiles").select("id, email").in("id", ids)
      : { data: [] };
    const emails = new Map((people ?? []).map((p) => [p.id, p.email]));
    setFeedback(
      (fb ?? []).map((f) => ({
        id: f.id,
        rating: f.rating,
        comments: f.comments,
        created_at: f.created_at,
        email: emails.get(f.user_id) ?? f.user_id,
      })),
    );
  }, []);

  const load = useCallback(async () => {
    await Promise.all([loadUsers(), loadStats(), loadFeedback()]);
  }, [loadUsers, loadStats, loadFeedback]);

  useEffect(() => {
    load();
  }, [load]);
  useLiveRefresh(load, ["profiles", "mentor_applications"]);

  const [promoting, setPromoting] = useState<Row | null>(null);

  const setStatus = async (r: Row, next: { role?: Role; is_suspended?: boolean }) => {
    setBusyId(r.id);
    try {
      const { error } = await supabase.rpc("admin_set_user_status", {
        target_user_id: r.id,
        new_role: next.role ?? r.role,
        new_is_suspended: next.is_suspended ?? r.is_suspended,
      });
      if (error) throw error;
      toast.success("Updated");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  };

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Admin Console" role={profile.role} email={profile.email} />

      <main className="mx-auto max-w-6xl px-6 pb-16 pt-6">
        <div className="mb-8">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground">
            Admin Hub
          </h1>
          <p className="mt-2 text-muted-foreground">
            Review mentor applications, manage accounts and read feedback. Discussion Hub moderation
            happens in the hub itself, where admins can delete any post.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/lab/discussion"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:bg-secondary"
            >
              <MessagesSquare className="h-4 w-4" /> Moderate Discussion Hub
            </Link>
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Users", value: totals.all, icon: Users },
            {
              label: "Mentors",
              value: totals.mentors,
              icon: School,
            },
            {
              label: "Pending applications",
              value: pending,
              icon: Activity,
            },
            {
              label: "Students",
              value: totals.students,
              icon: GraduationCap,
            },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                <s.icon className="h-4 w-4" /> {s.label}
              </div>
              <div className="font-display text-3xl text-foreground">
                {statsReady ? s.value : <span className="text-muted-foreground/40">–</span>}
              </div>
            </div>
          ))}
        </div>

        <MentorApplicationsSection />

        <div className="mt-10 mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl text-foreground">Users</h2>
          <label className="relative block w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, username, email, school"
              className="w-full rounded-full border border-input bg-background py-2 pl-9 pr-4 text-sm"
            />
          </label>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[var(--color-parchment)] text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Username</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">School / College</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      Loading users…
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 text-foreground">{r.full_name ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">{r.username ?? "—"}</td>
                      <td className="px-4 py-3 font-medium text-foreground">{r.email}</td>
                      <td className="px-4 py-3 text-muted-foreground">{r.school ?? "—"}</td>
                      <td className="px-4 py-3">
                        <select
                          value={r.role}
                          disabled={busyId === r.id || r.id === profile.id}
                          onChange={(e) => setStatus(r, { role: e.target.value as Role })}
                          className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                        >
                          <option value="student">student</option>
                          {r.role === "teacher" && <option value="teacher">mentor</option>}
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        {r.is_suspended ? (
                          <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                            Suspended
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {r.role === "student" && (
                            <button
                              disabled={busyId === r.id}
                              onClick={() => setPromoting(r)}
                              className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
                            >
                              Make mentor
                            </button>
                          )}
                          <button
                            disabled={busyId === r.id || r.id === profile.id}
                            onClick={() => setStatus(r, { is_suspended: !r.is_suspended })}
                            className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground transition hover:bg-secondary disabled:opacity-60"
                          >
                            {r.is_suspended ? "Activate" : "Suspend"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
            <span>
              {matching === 0
                ? "0 people"
                : `${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, matching)} of ${matching}`}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-full border border-border bg-background px-3 py-1 font-medium text-foreground transition hover:bg-secondary disabled:opacity-50"
              >
                Previous
              </button>
              <button
                disabled={(page + 1) * PAGE_SIZE >= matching}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-full border border-border bg-background px-3 py-1 font-medium text-foreground transition hover:bg-secondary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <section id="mentor-activity" className="scroll-mt-32">
          <h2 className="mt-10 font-display text-xl text-foreground">Mentor activity</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Classroom activity across your mentors.
          </p>
          <TeacherActivitySection />
        </section>

        <div className="mt-10">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Star className="h-4 w-4 text-[var(--color-ember)]" />
            <span className="font-medium text-foreground">Recent Feedback</span>
          </div>
          {feedback.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
              No feedback submitted yet.
            </div>
          ) : (
            <ul className="space-y-3">
              {feedback.map((f) => (
                <li key={f.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{f.email}</span>
                    <span className="text-xs text-[var(--color-ember)]">
                      {"★".repeat(f.rating)}
                      {"☆".repeat(5 - f.rating)}
                    </span>
                  </div>
                  {f.comments && <p className="mt-2 text-sm text-muted-foreground">{f.comments}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(f.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <PromoteDialog
        target={promoting}
        onClose={() => setPromoting(null)}
        onDone={() => {
          setPromoting(null);
          void load();
        }}
      />
    </div>
  );
}

/** Admin promotes a student straight to mentor, with no request needed. */
function PromoteDialog({
  target,
  onClose,
  onDone,
}: {
  target: Row | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [subject, setSubject] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (target) {
      setSubject("");
      setVisibility("public");
    }
  }, [target]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;
    setBusy(true);
    const { error } = await supabase.rpc("admin_promote_to_mentor", {
      _user_id: target.id,
      _subject: subject,
      _visibility: visibility,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("They are now a mentor. Their screen updates right away.");
    onDone();
  };

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Make mentor</DialogTitle>
            <DialogDescription>
              {target?.full_name || target?.username || target?.email} gets a mentor workspace and a
              first classroom immediately.
            </DialogDescription>
          </DialogHeader>
          <input
            required
            minLength={2}
            maxLength={80}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject or field, e.g. Physics"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            {(["public", "private"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVisibility(v)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm capitalize ${
                  visibility === v
                    ? "border-[var(--color-ember)] bg-[var(--color-parchment)] text-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <DialogFooter>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              {busy ? "Promoting…" : "Make mentor"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface MentorApp {
  id: string;
  user_id: string;
  subject: string;
  visibility: string;
  answers: { q: string; a: string }[];
  status: string;
  review_note: string | null;
  created_at: string;
  name: string;
}

function MentorApplicationsSection() {
  const [apps, setApps] = useState<MentorApp[]>([]);
  const [appsReady, setAppsReady] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("mentor_applications")
      .select("id, user_id, subject, visibility, answers, status, review_note, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return toast.error(error.message);
    const ids = [...new Set((data ?? []).map((r) => r.user_id))];
    const names = new Map<string, string>();
    if (ids.length) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("id, full_name, username, email")
        .in("id", ids);
      (profs ?? []).forEach((p) => names.set(p.id, p.username || p.full_name || p.email));
    }
    setApps(
      (data ?? []).map((r) => ({
        ...r,
        answers: Array.isArray(r.answers) ? (r.answers as { q: string; a: string }[]) : [],
        name: names.get(r.user_id) ?? "Unknown user",
      })),
    );
    setAppsReady(true);
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useLiveRefresh(load, ["mentor_applications"]);

  const decide = async (id: string, approve: boolean) => {
    setBusy(id);
    const { data, error } = await supabase.rpc("review_mentor_application", {
      _id: id,
      _approve: approve,
      _note: notes[id]?.trim() || undefined,
    });
    setBusy(null);
    if (error) return toast.error(error.message);
    const res = data as { workspace_code?: string } | null;
    toast.success(
      approve ? `Approved. Workspace code: ${res?.workspace_code ?? ""}` : "Request declined",
    );
    await load();
  };

  return (
    <section className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
        <GraduationCap className="h-5 w-5" /> Mentor requests
      </h2>
      {!appsReady ? (
        <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
      ) : apps.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No mentor requests yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {apps.map((r) => (
            <li key={r.id} className="space-y-3 py-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-foreground">
                    {r.name} · {r.subject}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {r.visibility === "public" ? "Public mentor" : "Private mentor"} ·{" "}
                    {new Date(r.created_at).toLocaleDateString()} · {r.status}
                    {r.review_note ? ` · ${r.review_note}` : ""}
                  </div>
                </div>
              </div>
              <dl className="space-y-2 rounded-lg bg-secondary/40 p-3">
                {r.answers.map((qa, i) => (
                  <div key={i}>
                    <dt className="text-xs font-medium text-muted-foreground">{qa.q}</dt>
                    <dd className="text-foreground">{qa.a}</dd>
                  </div>
                ))}
              </dl>
              {r.status === "pending" && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={notes[r.id] ?? ""}
                    onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))}
                    maxLength={300}
                    placeholder="Optional note to the applicant"
                    className="min-w-[200px] flex-1 rounded-md border border-border bg-background px-3 py-1.5 text-xs"
                  />
                  <button
                    disabled={busy === r.id}
                    onClick={() => decide(r.id, true)}
                    className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    disabled={busy === r.id}
                    onClick={() => decide(r.id, false)}
                    className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-60"
                  >
                    Decline
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

interface TeacherRow {
  id: string;
  email: string;
  full_name: string | null;
  classCount: number;
  assignmentCount: number;
  studentCount: number;
  lastActivity: string | null;
}

function TeacherActivitySection() {
  const [rows, setRows] = useState<TeacherRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [
        { data: teachers },
        { data: classes },
        { data: assignments },
        { data: enrollments },
        { data: chats },
      ] = await Promise.all([
        supabase.from("profiles").select("id, email, full_name").eq("role", "teacher"),
        supabase.from("classes").select("class_code, teacher_id, created_at"),
        supabase.from("assignments").select("class_code, created_at"),
        supabase.from("enrollments").select("class_code, student_id"),
        supabase
          .from("chat_messages")
          .select("class_code, created_at")
          .order("created_at", { ascending: false })
          .limit(500),
      ]);

      const codesByTeacher = new Map<string, string[]>();
      (classes ?? []).forEach((c) => {
        const arr = codesByTeacher.get(c.teacher_id) ?? [];
        arr.push(c.class_code);
        codesByTeacher.set(c.teacher_id, arr);
      });
      const teacherByCode = new Map<string, string>();
      (classes ?? []).forEach((c) => teacherByCode.set(c.class_code, c.teacher_id));

      const lastByTeacher = new Map<string, number>();
      const bump = (tid: string | undefined, iso: string) => {
        if (!tid) return;
        const t = new Date(iso).getTime();
        if (!lastByTeacher.has(tid) || lastByTeacher.get(tid)! < t) lastByTeacher.set(tid, t);
      };
      (classes ?? []).forEach((c) => bump(c.teacher_id, c.created_at));
      (assignments ?? []).forEach((a) => bump(teacherByCode.get(a.class_code), a.created_at));
      (chats ?? []).forEach((m) => bump(teacherByCode.get(m.class_code), m.created_at));

      const assignmentCountByCode = new Map<string, number>();
      (assignments ?? []).forEach((a) =>
        assignmentCountByCode.set(a.class_code, (assignmentCountByCode.get(a.class_code) ?? 0) + 1),
      );

      const studentsByTeacher = new Map<string, Set<string>>();
      (enrollments ?? []).forEach((e) => {
        const tid = teacherByCode.get(e.class_code);
        if (!tid) return;
        const set = studentsByTeacher.get(tid) ?? new Set<string>();
        set.add(e.student_id);
        studentsByTeacher.set(tid, set);
      });

      const built: TeacherRow[] = (teachers ?? [])
        .map((t) => {
          const codes = codesByTeacher.get(t.id) ?? [];
          const asgn = codes.reduce((n, code) => n + (assignmentCountByCode.get(code) ?? 0), 0);
          const last = lastByTeacher.get(t.id);
          return {
            id: t.id,
            email: t.email,
            full_name: t.full_name,
            classCount: codes.length,
            assignmentCount: asgn,
            studentCount: studentsByTeacher.get(t.id)?.size ?? 0,
            lastActivity: last ? new Date(last).toISOString() : null,
          };
        })
        .sort((a, b) => (b.lastActivity ?? "").localeCompare(a.lastActivity ?? ""));

      setRows(built);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="mt-10">
      <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
        <Activity className="h-4 w-4 text-[var(--color-ember)]" />
        <span className="font-medium text-foreground">Mentor activity</span>
        <span className="text-xs">— aggregated from classes, assignments, and chat</span>
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--color-parchment)] text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Mentor</th>
                <th className="px-4 py-3 font-medium">Classes</th>
                <th className="px-4 py-3 font-medium">Assignments</th>
                <th className="px-4 py-3 font-medium">Students</th>
                <th className="px-4 py-3 font-medium">Last activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                    No mentors yet.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <div className="text-foreground">{r.full_name ?? "—"}</div>
                      <div className="text-xs text-muted-foreground">{r.email}</div>
                    </td>
                    <td className="px-4 py-3 text-foreground">{r.classCount}</td>
                    <td className="px-4 py-3 text-foreground">{r.assignmentCount}</td>
                    <td className="px-4 py-3 text-foreground">{r.studentCount}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {r.lastActivity ? new Date(r.lastActivity).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
