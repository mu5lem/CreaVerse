import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Copy, Globe, Lock, Inbox } from "lucide-react";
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
    const { data: rq } = await supabase
      .from("class_join_requests")
      .select("id, class_code, student_id, answers, created_at")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(50);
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
      })),
    );
    setLoaded(true);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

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
    <div className="mb-8 space-y-6">
      {ws ? (
        <section className="rounded-2xl border border-[var(--color-ember)]/40 bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl text-foreground">Your workspace</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Share this code with students.{" "}
                {ws.visibility === "public"
                  ? "Your classroom is also listed publicly."
                  : "Your classroom is private: only people with the code can find it."}
              </p>
            </div>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(ws.workspace_code).then(
                  () => toast.success("Code copied"),
                  () => toast.error("Could not copy"),
                );
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 font-mono text-lg tracking-widest text-foreground"
              aria-label="Copy workspace code"
            >
              {formatCode(ws.workspace_code)} <Copy className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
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
          </div>

          <div className="mt-5">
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
                    className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm"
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
            className="mt-5 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save workspace"}
          </button>
        </section>
      ) : (
        <section className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground shadow-sm">
          Your account has mentor access but no workspace code yet. Contact an admin, or{" "}
          <Link to="/classroom" className="text-foreground underline">
            open Classroom
          </Link>
          .
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
          <Inbox className="h-5 w-5" /> Join requests
          {reqs.length > 0 && (
            <span className="rounded-full bg-primary px-2 text-xs text-primary-foreground">
              {reqs.length}
            </span>
          )}
        </h2>
        {reqs.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No requests waiting.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {reqs.map((r) => (
              <li key={r.id} className="space-y-2 py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-medium text-foreground">{r.name}</span>
                    <span className="ml-2 font-mono text-xs text-muted-foreground">
                      {formatCode(r.class_code)} · {new Date(r.created_at).toLocaleDateString()}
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
        )}
      </section>
    </div>
  );
}
