import React, { Suspense, useEffect, useState } from "react";
import { ArrowUpRight, FlaskConical, Play, X } from "lucide-react";
import { TOPIC_MAP } from "../../data/topics";
import { getSimulationComponent } from "../../simulations/simRegistry";
import { AttachedLabSnapshot } from "../../types/discussion";
import { MetricSnapshot, TopicId } from "../../types/science";
import { TopicGlyph } from "../TopicGlyph";

interface AttachedLabCardProps {
  attachment: AttachedLabSnapshot;
  onOpenInCreaLab: (topicId: TopicId) => void;
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
  compact?: boolean;
}

export function AttachedLabCard({
  attachment,
  onOpenInCreaLab,
  onSaveObservation,
  compact = false,
}: AttachedLabCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const topic = TOPIC_MAP[attachment.topicId];

  useEffect(() => {
    if (!previewOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewOpen]);

  if (!topic) return null;

  const ActivePreviewSim = getSimulationComponent(topic.id);

  return (
    <>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--parchment)]/75 p-3.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="p-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] shrink-0">
              <TopicGlyph topicId={topic.id} discipline={topic.discipline} active />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--muted-foreground)] flex flex-wrap items-center gap-1.5">
                <FlaskConical className="w-3 h-3 text-[var(--ember-text)]" />
                <span>Attached Simulation</span>
                <span aria-hidden="true">·</span>
                <span>{topic.discipline}</span>
                <span aria-hidden="true">·</span>
                <span>{topic.level}</span>
              </div>
              <div className="text-sm font-semibold text-[var(--foreground)] mt-0.5 leading-snug">
                {topic.title}
              </div>
              {!compact && (
                <div className="text-xs font-mono text-[var(--muted-foreground)] mt-0.5 truncate">
                  {topic.equation}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3 h-3" />
              <span>Run Inline</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenInCreaLab(topic.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Full Bench</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {attachment.capturedMetrics && attachment.capturedMetrics.length > 0 && (
          <div className="pt-2.5 border-t border-[var(--border)] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
            {attachment.capturedMetrics.slice(0, 4).map((m) => (
              <div key={m.label} className="flex items-baseline gap-1.5">
                <span className="text-[var(--muted-foreground)]">{m.label}:</span>
                <span className="font-mono font-semibold text-[var(--foreground)] tabular-nums">
                  {m.value}
                  {m.unit ? ` ${m.unit}` : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewOpen && ActivePreviewSim && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overflow-y-auto p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Interactive preview of ${topic.title}`}
        >
          <div className="max-w-[1380px] mx-auto space-y-3">
            <div className="flex items-center justify-between gap-4 bg-[var(--card)] border border-[var(--border)] rounded-2xl px-4 py-3">
              <div className="text-xs text-[var(--muted-foreground)]">
                Simulation Preview ·{" "}
                <span className="font-semibold text-[var(--foreground)]">{topic.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewOpen(false);
                    onOpenInCreaLab(topic.id);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] cursor-pointer"
                >
                  <span>Switch to CreaLab</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close simulation preview"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            <Suspense
              fallback={
                <div className="min-h-[380px] rounded-2xl border border-[var(--border)] bg-[var(--card)] flex items-center justify-center text-sm text-[var(--muted-foreground)]">
                  Loading simulation apparatus...
                </div>
              }
            >
              <ActivePreviewSim onSaveObservation={onSaveObservation} />
            </Suspense>
          </div>
        </div>
      )}
    </>
  );
}
