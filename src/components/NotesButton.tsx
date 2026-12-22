import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, NotebookPen, Pencil, Search, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import {
  addNote,
  deleteNote,
  MAX_BODY,
  updateNote,
  useNotes,
  type StudyNote,
} from "@/lib/notes-store";

type Filter = "all" | "note" | "lab";

/** The small notebook icon in the header: one place for every note, from any page. */
export function NotesButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const notes = useNotes();
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="My notes"
        title="My notes"
        className={`relative ${className ?? ""}`}
      >
        <NotebookPen className="h-4 w-4" />
        {notes.length > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
            {notes.length > 99 ? "99+" : notes.length}
          </span>
        )}
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <NotesPanel notes={notes} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}

function NotesPanel({ notes, onNavigate }: { notes: StudyNote[]; onNavigate: () => void }) {
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter(
      (n) =>
        (filter === "all" || n.kind === filter) &&
        (!q || `${n.title} ${n.body}`.toLowerCase().includes(q)),
    );
  }, [notes, filter, search]);

  const save = () => {
    if (!title.trim() && !body.trim()) return;
    addNote(title, body);
    setTitle("");
    setBody("");
  };

  const field =
    "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground";

  return (
    <>
      <SheetHeader className="border-b border-border px-5 py-4 text-left">
        <SheetTitle className="font-display text-lg">My notes</SheetTitle>
        <SheetDescription className="text-xs">
          Write anything you want to remember. Snapshots saved in the Lab appear here too.
          {!user && " Sign in to keep your notes on every device."}
        </SheetDescription>
      </SheetHeader>

      <div className="space-y-2 border-b border-border px-5 py-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          placeholder="Title (optional)"
          className={field}
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={MAX_BODY}
          rows={3}
          placeholder="Write a note…"
          className={field}
        />
        <button
          type="button"
          onClick={save}
          disabled={!title.trim() && !body.trim()}
          className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          Save note
        </button>
      </div>

      <div className="flex items-center gap-2 px-5 pt-3">
        <label className="relative block flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes"
            className="w-full rounded-full border border-input bg-background py-1.5 pl-8 pr-3 text-sm"
          />
        </label>
        <select
          aria-label="Show"
          value={filter}
          onChange={(e) => setFilter(e.target.value as Filter)}
          className="rounded-full border border-input bg-background px-3 py-1.5 text-sm"
        >
          <option value="all">All</option>
          <option value="note">My notes</option>
          <option value="lab">From the Lab</option>
        </select>
      </div>

      <ul className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {shown.length === 0 && (
          <li className="rounded-xl border border-border bg-secondary/40 p-4 text-sm text-muted-foreground">
            {notes.length === 0
              ? "No notes yet. Write one above, or tap Save Note inside any simulation."
              : "No notes match."}
          </li>
        )}
        {shown.map((n) => (
          <li key={n.id} className="space-y-2 rounded-xl border border-border bg-card p-3.5">
            {editing === n.id ? (
              <>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  maxLength={120}
                  className={field}
                />
                <textarea
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  maxLength={MAX_BODY}
                  rows={4}
                  className={field}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      updateNote(n.id, editTitle, editBody);
                      setEditing(null);
                    }}
                    className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="rounded-full border border-border px-3 py-1 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] text-muted-foreground">
                      {n.kind === "lab" ? `Lab · ${n.lab?.discipline ?? ""} · ` : ""}
                      {new Date(n.createdAt).toLocaleDateString([], {
                        day: "numeric",
                        month: "short",
                      })}
                    </div>
                    {n.title && (
                      <div className="break-words text-sm font-semibold text-foreground">
                        {n.title}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      aria-label="Edit note"
                      onClick={() => {
                        setEditing(n.id);
                        setEditTitle(n.title);
                        setEditBody(n.body);
                      }}
                      className="rounded p-1.5 text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete note"
                      onClick={() => deleteNote(n.id)}
                      className="rounded p-1.5 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {n.body && (
                  <p
                    className={`whitespace-pre-wrap break-words text-sm text-foreground ${
                      n.kind === "lab"
                        ? "rounded-lg bg-secondary/60 px-2.5 py-1.5 font-mono text-xs"
                        : ""
                    }`}
                  >
                    {n.body}
                  </p>
                )}
                {n.metrics.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {n.metrics.slice(0, 4).map((m) => (
                      <div key={m.label} className="text-xs">
                        <span className="block truncate text-muted-foreground">{m.label}</span>
                        <span className="font-mono font-medium text-foreground">
                          {m.value} {m.unit ?? ""}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {n.lab && (
                  <Link
                    to="/lab"
                    search={{ topic: n.lab.topicId }}
                    onClick={onNavigate}
                    className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-[var(--color-ember)]"
                  >
                    Open this simulation <ArrowUpRight className="h-3 w-3" />
                  </Link>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
