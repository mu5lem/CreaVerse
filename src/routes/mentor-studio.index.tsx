import { deleteClassCompletely } from "@/lib/class.functions";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardHeader } from "@/components/DashboardHeader";
import { GroupNav } from "@/components/GroupNav";
import { MentorWorkspace } from "@/components/MentorWorkspace";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Plus, GraduationCap, Users, Trash2 } from "lucide-react";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

export const Route = createFileRoute("/mentor-studio/")({
  component: () => (
    <ProtectedRoute role="teacher">
      <TeacherDashboard />
    </ProtectedRoute>
  ),
});

interface ClassRow {
  id: string;
  class_code: string;
  title: string;
  grade: string | null;
  description: string | null;
  created_at: string;
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function randomClassCode(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => CODE_ALPHABET[b % 32]).join("");
}

function TeacherDashboard() {
  const { profile, user } = useAuth();
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", grade: "", description: "" });
  const [creating, setCreating] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ClassRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("classes")
      .select("id, class_code, title, grade, description, created_at")
      .eq("teacher_id", user.id)
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setClasses((data ?? []) as ClassRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);
  useLiveRefresh(load, ["classes"]);

  const createClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || creating) return;
    if (!form.title.trim()) return;
    const code = randomClassCode();
    setCreating(true);
    const { error } = await supabase.from("classes").insert({
      teacher_id: user.id,
      class_code: code,
      title: form.title.trim(),
      grade: form.grade.trim() || null,
      description: form.description.trim() || null,
    });
    setCreating(false);
    if (error) return toast.error(error.message);
    toast.success("Class created");
    setForm({ title: "", grade: "", description: "" });
    setCreateOpen(false);
    await load();
  };

  const confirmDelete = async () => {
    if (!user || !pendingDelete) return;
    setDeleting(true);
    let failure: string | null = null;
    try {
      await deleteClassCompletely({ data: { classCode: pendingDelete.class_code } });
    } catch (err) {
      failure = err instanceof Error ? err.message : "Could not delete the class";
    }
    setDeleting(false);
    setPendingDelete(null);
    if (failure) return toast.error(failure);
    toast.success("Class deleted");
    await load();
  };

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Mentor Studio" role={profile.role} email={profile.email} />

      <main className="mx-auto max-w-6xl px-6 pb-16 pt-6">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Your studio
          </h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            Run your classrooms and review join requests.
          </p>
        </div>

        {user && <MentorWorkspace userId={user.id} />}

        <div>
          <div id="my-classes" className="scroll-mt-32">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <GraduationCap className="h-4 w-4" />
                My Classes
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
              >
                <Plus className="h-4 w-4" /> New class
              </button>
            </div>
            {loading ? (
              <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                Loading…
              </div>
            ) : classes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
                No classes yet. Tap “New class” to create your first one.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {classes.map((c) => (
                  <div
                    key={c.id}
                    className="group relative rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-[var(--color-ember)]/60"
                  >
                    <Link
                      to="/mentor-studio/class/$classCode"
                      params={{ classCode: c.class_code }}
                      className="block"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-[var(--color-parchment)] px-2.5 py-0.5 font-mono text-xs text-foreground">
                          {c.class_code}
                        </span>
                        <Users className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <h2 className="mt-3 font-display text-lg text-foreground">{c.title}</h2>
                      {c.grade && <p className="text-xs text-muted-foreground">{c.grade}</p>}
                      {c.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                          {c.description}
                        </p>
                      )}
                      <div className="mt-3 text-xs font-medium text-[var(--color-ember)] opacity-0 transition group-hover:opacity-100">
                        Open →
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setPendingDelete(c);
                      }}
                      title="Delete class"
                      className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition hover:border-destructive/50 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="mt-10">
          <GroupNav role={profile.role} />
        </div>
      </main>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Create a class</DialogTitle>
            <DialogDescription>
              Each class gets its own unique code automatically.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={createClass} className="space-y-3">
            <input
              required
              placeholder="Class title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
            <input
              placeholder="Grade / level (optional)"
              value={form.grade}
              onChange={(e) => setForm({ ...form, grade: e.target.value })}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Description (optional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm"
              rows={3}
            />
            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {creating ? "Creating…" : "Create class"}
            </button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this class?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete && (
                <>
                  Delete class{" "}
                  <span className="font-medium text-foreground">"{pendingDelete.title}"</span> (
                  {pendingDelete.class_code})? This permanently removes its enrollments, assignments
                  and submissions.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDelete();
              }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
