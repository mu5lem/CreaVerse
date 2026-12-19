import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Copy, Globe, Lock, Inbox, Settings2 } from "lucide-react";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";

interface Workspace {
  workspace_code: string;
  subject: string;
  visibility: "public" | "private";
  join_questions: string[];
}
interface JoinReq {
  id: string;
  class_code: string;
  student_id: string;
  answers: { q: string; a: string }[];
  created_at: string;
  name: string;
  class_title: string;
}

function formatCode(c: string) {
  return c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
}

/** Mentor's own workspace: unique code, public/private switch, join questions and join requests. */
export function MentorWorkspace({ userId }: { userId: string }) {
  const [ws, setWs] = useState<Workspace | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [subject, setSubject] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [questions, setQuestions] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [reqs, setReqs] = useState<JoinReq[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("mentor_workspaces")
      .select("workspace_code, subject, visibility, join_questions")
      .eq("user_id", userId)
      .maybeSingle();
    if (data) {
      const w: Workspace = {
        workspace_code: data.workspace_code,
        subject: data.subject,
        visibility: data.visibility as "public" | "private",
        join_questions: Array.isArray(data.join_questions) ? (data.join_questions as string[]) : [],
      };
      setWs(w);
      setSubject(w.subject);
      setVisibility(w.visibility);
      setQuestions(w.join_questions);
    }
    // Only requests for this mentor's own classrooms, labelled with the classroom name.
    const { data: own } = await supabase
      .from("classes")
      .select("class_code, title")
      .eq("teacher_id", userId);
    const titles = new Map((own ?? []).map((c) => [c.class_code, c.title]));
    const { data: rq } = titles.size
      ? await supabase
          .from("class_join_requests")
          .select("id, class_code, student_id, answers, created_at")
          .eq("status", "pending")
          .in("class_code", [...titles.keys()])
          .order("created_at", { ascending: true })
          .limit(50)
      : { data: [] };
    const ids = [...new Set((rq ?? []).map((r) => r.student_id))];
    const names = new Map<string, string>();
    if (ids.length) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("id, username, full_name")
        .in("id", ids);
      (profs ?? []).forEach((p) => names.set(p.id, p.username || p.full_name || "Student"));
    }
    setReqs(
      (rq ?? []).map((r) => ({
        ...r,
        answers: Array.isArray(r.answers) ? (r.answers as { q: string; a: string }[]) : [],
        name: names.get(r.student_id) ?? "Student",
        class_title: titles.get(r.class_code) ?? r.class_code,
      })),
    );
    setLoaded(true);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);
  useLiveRefresh(load, ["class_join_requests", "mentor_workspaces"]);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.rpc("update_mentor_workspace", {
      _subject: subject,
      _visibility: visibility,
      _questions: questions.map((q) => q.trim()).filter(Boolean),
    });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Workspace saved");
    setEditing(false);
    await load();
  };

  const decide = async (id: string, approve: boolean) => {
    setBusy(id);
    const { error } = await supabase.rpc("decide_join_request", { _id: id, _approve: approve });
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(approve ? "Student added to your classroom" : "Request declined");
    await load();
  };

  if (!loaded) return null;

  return (
    <div className="mb-6 space-y-4">
      {ws ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-ember)]/40 bg-card p-4 shadow-sm">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Your workspace</span>·
              <span className="inline-flex items-center gap-1">
                {ws.visibility === "public" ? (
                  <Globe className="h-3 w-3" />
                ) : (
                  <Lock className="h-3 w-3" />
                )}
                {ws.visibility === "public" ? "Public" : "Private"}
              </span>
            </div>
            <div className="mt-0.5 truncate font-display text-lg text-foreground">{ws.subject}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                navigator.clipboard?.writeText(ws.workspace_code).then(
                  () => toast.success("Code copied"),
                  () => toast.error("Could not copy"),
                );
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-sm tracking-widest text-foreground"
              aria-label="Copy workspace code"
              title="Share this code with students"
            >
              {formatCode(ws.workspace_code)} <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setEditing(true)}
              aria-label="Workspace settings"
              title="Workspace settings"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition hover:bg-secondary"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground shadow-sm">
          Your account has mentor access but no workspace code yet. Contact an admin, or{" "}
          <Link to="/classroom" className="text-foreground underline">
            open Classroom
          </Link>
          .
        </section>
      )}

      {reqs.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
            <Inbox className="h-4 w-4" /> Join requests
            <span className="rounded-full bg-primary px-2 text-xs text-primary-foreground">
              {reqs.length}
            </span>
          </h2>
          <ul className="mt-2 divide-y divide-border">
            {reqs.map((r) => (
              <li key={r.id} className="space-y-2 py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-medium text-foreground">{r.name}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {r.class_title} · {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      disabled={busy === r.id}
                      onClick={() => decide(r.id, true)}
                      className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-60"
                    >
                      Accept
                    </button>
                    <button
                      disabled={busy === r.id}
                      onClick={() => decide(r.id, false)}
                      className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-60"
                    >
                      Decline
                    </button>
                  </div>
                </div>
                {r.answers.length > 0 && (
                  <dl className="space-y-1 rounded-lg bg-secondary/40 p-3">
                    {r.answers.map((qa, i) => (
                      <div key={i}>
                        <dt className="text-xs text-muted-foreground">{qa.q}</dt>
                        <dd className="text-foreground">{qa.a}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>Workspace settings</DialogTitle>
            <DialogDescription>
              Your subject, who can find you, and the questions students answer to join.
            </DialogDescription>
          </DialogHeader>
          <label className="block text-sm">
            <span className="font-medium text-foreground">Subject or field</span>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={80}
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
          </label>
          <fieldset>
            <legend className="text-sm font-medium text-foreground">Who can find you?</legend>
            <div className="mt-1 flex gap-2">
              {(["public", "private"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVisibility(v)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                    visibility === v
                      ? "border-[var(--color-ember)] bg-[var(--color-parchment)] text-foreground"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {v === "public" ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  {v === "public" ? "Public" : "Private"}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <div className="text-sm font-medium text-foreground">
              Questions students answer when asking to join (optional, up to 5)
            </div>
            <ul className="mt-2 space-y-2">
              {questions.map((q, i) => (
                <li key={i} className="flex gap-2">
                  <input
                    value={q}
                    onChange={(e) =>
                      setQuestions((qs) => qs.map((v, j) => (j === i ? e.target.value : v)))
                    }
                    maxLength={200}
                    placeholder="e.g. Which grade are you in?"
                    className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                  <button
                    onClick={() => setQuestions((qs) => qs.filter((_, j) => j !== i))}
                    className="rounded-lg border border-border px-3 text-sm text-muted-foreground"
                    aria-label="Remove question"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            {questions.length < 5 && (
              <button
                onClick={() => setQuestions((qs) => [...qs, ""])}
                className="mt-2 text-sm font-medium text-[var(--color-ember)] underline-offset-4 hover:underline"
              >
                Add a question
              </button>
            )}
          </div>
          <button
            onClick={save}
            disabled={saving}
            className="w-full rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save workspace"}
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
