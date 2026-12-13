import { ArrowUpRight, Trash2, X } from "lucide-react";
import { SCIENCE_TOPICS } from "../data/topics";
import { StudyObservation, TopicId } from "../types/science";

interface StudyNotesDrawerProps {
  open: boolean;
  onClose: () => void;
  observations: StudyObservation[];
  onDeleteObservation: (id: string) => void;
  onClearAll: () => void;
  onJumpToTopic: (topicId: TopicId) => void;
}

export function StudyNotesDrawer({
  open,
  onClose,
  observations,
  onDeleteObservation,
  onClearAll,
  onJumpToTopic,
}: StudyNotesDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Study Notes and Formula Atlas"
    >
      <div className="w-full max-w-md bg-[var(--card)] text-[var(--foreground)] h-full border-l border-[var(--border)] flex flex-col">
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--foreground)]">
              Study Notes & Equations
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Saved simulation snapshots and governing laws
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study notes"
            className="p-2 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border)]">
          {/* Saved Observations */}
          <section className="p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[var(--foreground)]">
                Recorded Observations ({observations.length})
              </h3>
              {observations.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs text-[var(--muted-foreground)] hover:text-rose-600 cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>

            {observations.length === 0 ? (
              <div className="py-6 px-4 rounded-2xl bg-[var(--parchment)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] leading-relaxed">
                No observations recorded yet. Adjust any simulation’s parameters and click{" "}
                <span className="font-medium text-[var(--foreground)]">Save Note</span> to log a
                quantitative snapshot here.
              </div>
            ) : (
              <ul className="space-y-3">
                {observations.map((obs) => (
                  <li
                    key={obs.id}
                    className="p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--background)] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-[var(--muted-foreground)]">
                          {obs.discipline} · {obs.createdAt}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onJumpToTopic(obs.topicId);
                            onClose();
                          }}
                          className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-[var(--foreground)] hover:text-[var(--ember-text)] cursor-pointer text-left"
                        >
                          <span>{obs.topicTitle}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteObservation(obs.id)}
                        aria-label="Delete observation"
                        className="p-1.5 rounded text-[var(--muted-foreground)] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs font-mono text-[var(--foreground)] bg-[var(--parchment)] px-2.5 py-1.5 rounded-lg">
                      {obs.summary}
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {obs.metrics.slice(0, 4).map((m) => (
                        <div key={m.label} className="text-xs">
                          <span className="text-[var(--muted-foreground)] block truncate">
                            {m.label}
                          </span>
                          <span className="font-mono font-medium text-[var(--foreground)]">
                            {m.value} {m.unit ?? ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Reference Formula Atlas */}
          <section className="p-6">
            <h3 className="text-xs font-semibold text-[var(--foreground)] mb-3">
              Governing Equations Reference
            </h3>
            <div className="space-y-2.5">
              {SCIENCE_TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onJumpToTopic(t.id);
                    onClose();
                  }}
                  className="w-full text-left p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--background)] hover:border-[var(--ember)] transition-colors cursor-pointer"
                >
                  <div className="text-xs text-[var(--muted-foreground)]">
                    {t.discipline} · {t.level} · {t.subfield}
                  </div>
                  <div className="text-sm font-semibold text-[var(--foreground)] mt-0.5">
                    {t.title}
                  </div>
                  <div className="text-xs font-mono text-[var(--ember-text)] mt-1">
                    {t.equation}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
