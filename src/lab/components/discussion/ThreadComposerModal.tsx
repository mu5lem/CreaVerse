import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, FlaskConical, Search, X } from "lucide-react";
import { SCIENCE_TOPICS, TOPIC_MAP } from "../../data/topics";
import {
  AttachedLabSnapshot,
  CreateThreadInput,
  DiscussionDiscipline,
  DiscussionLevel,
  DiscussionMediaAttachment,
  DiscussionUser,
  ThreadKind,
} from "../../types/discussion";
import { TopicId } from "../../types/science";
import { MediaAttachmentPicker } from "./MediaAttachmentControl";

interface ThreadComposerModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: DiscussionUser;
  initialAttachment?: AttachedLabSnapshot;
  onSubmit: (input: CreateThreadInput) => Promise<void>;
}

const DISCIPLINES: { id: DiscussionDiscipline; label: string }[] = [
  { id: "General", label: "General (Any / No Specific Subject)" },
  { id: "Physics", label: "Physics" },
  { id: "Chemistry", label: "Chemistry" },
  { id: "Biology", label: "Biology" },
  { id: "Mathematics", label: "Mathematics" },
  { id: "Astronomy", label: "Astronomy" },
  { id: "Computer Science", label: "Computer Science" },
];

const LEVELS: { id: DiscussionLevel; label: string }[] = [
  { id: "General", label: "Open / Any Level (Recommended)" },
  { id: "University / Open", label: "University / Research" },
  { id: "FSc / ICS · A-Level / AP", label: "High School Advanced · AP / A-Level" },
  { id: "Matric / High School", label: "Secondary / High School" },
  { id: "Middle School", label: "Foundational / Intro" },
];

// A short list on purpose: the symbols students use most. Powers and subscripts have their own
// tabs, so there is no code to learn (x², H₂O, 10⁻³ and so on).
const SYMBOL_SETS = {
  symbols: ["√", "π", "Δ", "×", "÷", "±", "≈", "≠", "≤", "≥", "→", "°", "θ", "μ"],
  power: ["²", "³", "⁴", "ⁿ", "⁰", "¹", "⁵", "⁶", "⁷", "⁸", "⁹", "⁺", "⁻"],
  sub: ["₂", "₃", "₄", "₁", "₀", "₅", "₆", "₇", "₈", "₉", "₊", "₋", "ₙ"],
} as const;

export function ThreadComposerModal({
  open,
  onClose,
  currentUser,
  initialAttachment,
  onSubmit,
}: ThreadComposerModalProps) {
  const preTopic = initialAttachment ? TOPIC_MAP[initialAttachment.topicId] : undefined;

  const [kind, setKind] = useState<ThreadKind>(initialAttachment ? "debate" : "question");
  const [discipline, setDiscipline] = useState<DiscussionDiscipline>(
    preTopic?.discipline ?? "General",
  );
  const [level, setLevel] = useState<DiscussionLevel>(preTopic?.level ?? "General");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [symbolTab, setSymbolTab] = useState<"symbols" | "power" | "sub">("symbols");
  const [attachedTopicId, setAttachedTopicId] = useState<TopicId | "">(
    initialAttachment?.topicId ?? "",
  );
  const [attachments, setAttachments] = useState<DiscussionMediaAttachment[]>([]);
  const [labPickerOpen, setLabPickerOpen] = useState(Boolean(initialAttachment));
  const [labQuery, setLabQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initialAttachment) {
      const meta = TOPIC_MAP[initialAttachment.topicId];
      setAttachedTopicId(initialAttachment.topicId);
      setLabPickerOpen(true);
      if (meta) {
        setDiscipline(meta.discipline);
        setLevel(meta.level);
      }
    }
    setError("");
  }, [open, initialAttachment]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const matchingLabs = useMemo(() => {
    const q = labQuery.trim().toLowerCase();
    return SCIENCE_TOPICS.filter((t) => {
      if (!q) {
        return discipline === "General" ? true : t.discipline === discipline;
      }
      return (
        t.title.toLowerCase().includes(q) ||
        t.discipline.toLowerCase().includes(q) ||
        t.subfield.toLowerCase().includes(q)
      );
    }).slice(0, 10);
  }, [labQuery, discipline]);

  if (!open) return null;

  // Puts a symbol where the cursor is, so people never have to type any special code.
  const insertSymbol = (symbol: string) => {
    const box = bodyRef.current;
    const start = box?.selectionStart ?? body.length;
    const end = box?.selectionEnd ?? body.length;
    setBody(`${body.slice(0, start)}${symbol}${body.slice(end)}`);
    requestAnimationFrame(() => {
      box?.focus();
      box?.setSelectionRange(start + symbol.length, start + symbol.length);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 6) {
      setError("Please enter a clear title or question (at least 6 characters).");
      return;
    }
    if (body.trim().length < 10) {
      setError("Please add a few words of detail (at least 10 characters).");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const attachment: AttachedLabSnapshot | undefined = attachedTopicId
        ? {
            topicId: attachedTopicId,
            capturedSummary:
              initialAttachment?.topicId === attachedTopicId
                ? initialAttachment.capturedSummary
                : undefined,
            capturedMetrics:
              initialAttachment?.topicId === attachedTopicId
                ? initialAttachment.capturedMetrics
                : undefined,
          }
        : undefined;

      await onSubmit({
        title,
        body,
        kind,
        discipline,
        level,
        attachedLab: attachment,
        attachments: attachments.length > 0 ? attachments : undefined,
        author: currentUser,
      });

      setTitle("");
      setBody("");
      setAttachedTopicId("");
      setAttachments([]);
      setLabQuery("");
      setLabPickerOpen(false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish discussion thread.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 flex items-start justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Start new scientific debate or question"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-[var(--card)] border border-[var(--border)] rounded-3xl shadow-lg overflow-hidden my-4"
      >
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--foreground)]">
              Ask a Question or Start a Debate
            </h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              Posting as {currentUser.displayName} · Subject &amp; class tags are optional
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="p-2 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--parchment)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {/* Format Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--parchment)] rounded-xl border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setKind("question")}
              className={`py-2 px-3 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                kind === "question"
                  ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              General / Concept Question
            </button>
            <button
              type="button"
              onClick={() => setKind("debate")}
              className={`py-2 px-3 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                kind === "debate"
                  ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              Pro vs. Con Debate
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--foreground)]">
                Subject (Optional)
              </span>
              <select
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value as DiscussionDiscipline)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
              >
                {DISCIPLINES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--foreground)]">
                Class / Level (Optional)
              </span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as DiscussionLevel)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
              >
                {LEVELS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--foreground)]">
              {kind === "debate" ? "Debate Motion / Hypothesis" : "Question Title"}
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                kind === "debate"
                  ? "e.g., Does increasing resistance always reduce total circuit power?"
                  : "e.g., Why does hot water sometimes freeze faster than cold water?"
              }
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--ember)]"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[var(--foreground)]">Details</span>
            <textarea
              ref={bodyRef}
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Explain your question in your own words. What have you already tried or noticed?"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--ember)]"
            />
            <div className="space-y-1.5">
              <div className="flex items-center gap-1 text-[11px]">
                <span className="mr-1 text-[var(--muted-foreground)]">Add:</span>
                {(
                  [
                    ["symbols", "Symbols"],
                    ["power", "Power  x²"],
                    ["sub", "Subscript  H₂"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSymbolTab(id)}
                    className={`px-2.5 py-1 rounded-full border cursor-pointer transition-colors ${
                      symbolTab === id
                        ? "border-[var(--ember)] bg-[var(--parchment)] text-[var(--foreground)] font-medium"
                        : "border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {SYMBOL_SETS[symbolTab].map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => insertSymbol(sym)}
                    className="min-w-8 px-2 py-1 text-xs rounded-md border border-[var(--border)] bg-[var(--parchment)] text-[var(--foreground)] hover:border-[var(--ember)] cursor-pointer"
                  >
                    {sym}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[var(--muted-foreground)]">
                Tap a button to add it where your cursor is. For H₂O, type H, then Subscript → ₂,
                then type O.
              </p>
            </div>
          </div>

          {/* Personal Media Attachments */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--parchment)]/50 p-3.5">
            <MediaAttachmentPicker attachments={attachments} onChange={setAttachments} />
          </div>

          {/* Collapsible CreaLab Simulation Picker */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--parchment)]/60 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setLabPickerOpen((prev) => !prev)}
                className="flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground)] hover:text-[var(--ember-text)] cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5 text-[var(--ember-text)]" />
                <span>Attach a Simulation ({SCIENCE_TOPICS.length} Available, Optional)</span>
                {labPickerOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
              {attachedTopicId && (
                <button
                  type="button"
                  onClick={() => setAttachedTopicId("")}
                  className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>

            {attachedTopicId && TOPIC_MAP[attachedTopicId] && (
              <div className="px-3 py-2 rounded-xl bg-[var(--card)] border border-[var(--ember)]/60 text-xs flex items-center justify-between gap-2">
                <span className="font-medium text-[var(--foreground)]">
                  Selected: {TOPIC_MAP[attachedTopicId].title}
                </span>
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
            )}

            {labPickerOpen && (
              <>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={labQuery}
                    onChange={(e) => setLabQuery(e.target.value)}
                    placeholder={
                      discipline === "General"
                        ? `Search all ${SCIENCE_TOPICS.length} simulations by name or topic...`
                        : `Search all ${SCIENCE_TOPICS.length} simulations (showing ${discipline})...`
                    }
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto">
                  {matchingLabs.map((lab) => {
                    const selected = attachedTopicId === lab.id;
                    return (
                      <button
                        key={lab.id}
                        type="button"
                        onClick={() => setAttachedTopicId(selected ? "" : lab.id)}
                        className={`text-left px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer truncate ${
                          selected
                            ? "bg-[var(--card)] border-[var(--ember)] font-semibold text-[var(--ember-text)]"
                            : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:border-[var(--ember)]/60"
                        }`}
                      >
                        {lab.title}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--parchment)]/50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Publishing..." : kind === "debate" ? "Publish Debate" : "Post Question"}
          </button>
        </div>
      </form>
    </div>
  );
}
