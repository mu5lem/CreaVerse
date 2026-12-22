import { X } from "lucide-react";
import { SCIENCE_TOPICS } from "../data/topics";
import type { TopicId } from "../types/science";

interface EquationsDrawerProps {
  open: boolean;
  onClose: () => void;
  onJumpToTopic: (topicId: TopicId) => void;
}

export function EquationsDrawer({ open, onClose, onJumpToTopic }: EquationsDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Equations reference"
    >
      <div className="w-full max-w-md bg-[var(--card)] text-[var(--foreground)] h-full border-l border-[var(--border)] flex flex-col">
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--foreground)]">
              Equations
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              The governing law behind each simulation
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close equations"
            className="p-2 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border)]">
          {/* Reference Formula Atlas */}
          <section className="p-6">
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
