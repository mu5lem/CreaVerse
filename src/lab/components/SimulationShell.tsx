import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  ClipboardPlus,
  Download,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  Maximize2,
  MessageSquare,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  StepForward,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  CreaLabAiContextPayload,
  CreaLabAiControlSnapshot,
  LabTrialRow,
  MetricSnapshot,
  ScienceTopicMeta,
} from "../types/science";
import {
  buildCreaLabAiContext,
  dispatchAskAiMentor,
  publishLiveAiContext,
} from "../utils/aiContextBridge";
import {
  exportSimulationPdfReport,
  exportSimulationPng,
  exportTrialsCsv,
} from "../utils/labExport";
import {
  isSoundEnabled,
  playResetSound,
  playSliderTick,
  playStepSound,
  playSuccessChime,
  playToggleSound,
  setSoundEnabled,
} from "../utils/soundEngine";

const TRIALS_STORAGE_KEY = "creaverse_lab_trials_v1";

interface SimulationShellProps {
  topic: ScienceTopicMeta;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onStep?: () => void;
  onReset: () => void;
  stageToolbarExtra?: React.ReactNode;
  canvasStage: React.ReactNode;
  secondaryChart: React.ReactNode;
  controls: React.ReactNode;
  activeControls?: CreaLabAiControlSnapshot[];
  metrics: MetricSnapshot[];
  dynamicInsightTitle: string;
  dynamicInsightBody: string;
  observationSummary: string;
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
  onAskAI?: (payload: CreaLabAiContextPayload) => void;
}

export function SimulationShell({
  topic,
  isPlaying,
  onTogglePlay,
  onStep,
  onReset,
  stageToolbarExtra,
  canvasStage,
  secondaryChart,
  controls,
  activeControls,
  metrics,
  dynamicInsightTitle,
  dynamicInsightBody,
  observationSummary,
  onSaveObservation,
  onAskAI,
}: SimulationShellProps) {
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [aiSentFeedback, setAiSentFeedback] = useState(false);
  const [exportStatus, setExportStatus] = useState<string>("");
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [isExpanded, setIsExpanded] = useState(false);
  const [bottomTab, setBottomTab] = useState<"chart" | "table">("chart");
  const stageRef = useRef<HTMLDivElement | null>(null);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  const [allTrials, setAllTrials] = useState<Record<string, LabTrialRow[]>>(() => {
    try {
      const raw = window.localStorage.getItem(TRIALS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, LabTrialRow[]>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(TRIALS_STORAGE_KEY, JSON.stringify(allTrials));
    } catch {
      // ignore storage quota errors
    }
  }, [allTrials]);

  useEffect(() => {
    if (!isExpanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isExpanded]);

  useEffect(() => {
    if (!exportMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [exportMenuOpen]);

  const topicTrials = allTrials[topic.id] ?? [];

  const aiContextPayload = useMemo(
    () =>
      buildCreaLabAiContext({
        topic,
        metrics,
        dynamicInsightTitle,
        dynamicInsightBody,
        observationSummary,
        recordedTrials: topicTrials,
        activeControls,
      }),
    [
      topic,
      metrics,
      dynamicInsightTitle,
      dynamicInsightBody,
      observationSummary,
      topicTrials,
      activeControls,
    ],
  );

  useEffect(() => {
    publishLiveAiContext(aiContextPayload);
  }, [aiContextPayload]);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const handleSave = () => {
    playSuccessChime();
    onSaveObservation(observationSummary, metrics);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1800);
  };

  const handleAskAI = () => {
    playSuccessChime();
    dispatchAskAiMentor(aiContextPayload);
    onAskAI?.(aiContextPayload);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(aiContextPayload.offlinePromptDigest).catch(() => {});
    }
    setAiSentFeedback(true);
    window.setTimeout(() => setAiSentFeedback(false), 2200);
  };

  const handleRecordTrial = () => {
    playSuccessChime();
    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setAllTrials((prev) => {
      const existing = prev[topic.id] ?? [];
      const nextTrial: LabTrialRow = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trialNumber: existing.length + 1,
        recordedAt: now,
        summary: observationSummary,
        metrics: metrics.map((m) => ({ ...m })),
      };
      return {
        ...prev,
        [topic.id]: [...existing, nextTrial].slice(-12),
      };
    });
    setBottomTab("table");
  };

  const handleClearTrials = () => {
    playResetSound();
    setAllTrials((prev) => ({ ...prev, [topic.id]: [] }));
  };

  const handleExportCsv = () => {
    if (exportTrialsCsv(topic, metrics, topicTrials)) {
      playSuccessChime();
      setExportStatus("CSV saved");
      window.setTimeout(() => setExportStatus(""), 1800);
    }
    setExportMenuOpen(false);
  };

  const handleExportPng = async () => {
    setExportMenuOpen(false);
    const ok = await exportSimulationPng(stageRef.current, topic, metrics, observationSummary);
    if (ok) {
      playSuccessChime();
      setExportStatus("PNG saved");
      window.setTimeout(() => setExportStatus(""), 1800);
    }
  };

  const handleExportPdf = async () => {
    setExportMenuOpen(false);
    const ok = await exportSimulationPdfReport(
      stageRef.current,
      topic,
      metrics,
      observationSummary,
      topicTrials,
    );
    if (ok) {
      playSuccessChime();
      setExportStatus("PDF ready");
      window.setTimeout(() => setExportStatus(""), 1800);
    }
  };

  const handleControlsInteraction = (e: React.FormEvent<HTMLDivElement>) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement | null;
    if (!target) return;
    if (target.tagName === "INPUT" && target.type === "range") {
      const min = parseFloat(target.min || "0");
      const max = parseFloat(target.max || "100");
      const val = parseFloat(target.value || "0");
      const ratio = max > min ? (val - min) / (max - min) : 0.5;
      playSliderTick(ratio);
    }
  };

  const shellContent = (
    <div
      className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-start ${
        isExpanded ? "max-w-[1440px] mx-auto w-full" : ""
      }`}
    >
      {/* Left / Main Virtual Lab Bench (approx 65% width) */}
      <section className="lg:col-span-8 bg-[var(--card)] border border-[var(--border)] rounded-3xl overflow-hidden shadow-xs">
        {/* Lab Bench Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)] mb-1">
              <span>{topic.discipline}</span>
              <span aria-hidden="true">·</span>
              <span>{topic.level}</span>
              <span aria-hidden="true">·</span>
              <span>{topic.subfield}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[var(--foreground)]">{topic.equation}</span>
            </div>
            <h2 className="font-display text-xl md:text-2xl font-semibold tracking-tight text-[var(--foreground)]">
              {topic.title}
            </h2>
          </div>

          <div className="relative flex items-center gap-2 flex-wrap min-w-0 max-w-full">
            {stageToolbarExtra}

            {typeof isPlaying === "boolean" && onTogglePlay && (
              <button
                type="button"
                onClick={() => {
                  playToggleSound(!isPlaying);
                  onTogglePlay();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ember)] transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? "Pause" : "Play"}</span>
              </button>
            )}

            {onStep && (
              <button
                type="button"
                onClick={() => {
                  playStepSound();
                  onStep();
                }}
                title="Advance one step"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ember)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>Step</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playResetSound();
                onReset();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ember)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              title={soundOn ? "Mute lab sound effects" : "Enable lab sound effects"}
              aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] transition-colors shrink-0 cursor-pointer"
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[var(--ember-text)]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
              )}
            </button>

            <div ref={exportMenuRef} className="sm:relative">
              <button
                type="button"
                onClick={() => setExportMenuOpen((v) => !v)}
                aria-expanded={exportMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[var(--ember-text)]" />
                <span>{exportStatus || "Export"}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {exportMenuOpen && (
                <div
                  role="menu"
                  className="absolute inset-x-0 top-full mt-2 z-40 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-lg py-1.5 sm:inset-x-auto sm:right-0 sm:mt-1.5 sm:w-52"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportPng}
                    className="w-full px-4 py-3 sm:px-3 sm:py-2 text-left text-sm sm:text-xs flex items-center gap-2 text-[var(--foreground)] hover:bg-[var(--parchment)] cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[var(--ember-text)]" />
                    <span>Save PNG Snapshot</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportPdf}
                    className="w-full px-4 py-3 sm:px-3 sm:py-2 text-left text-sm sm:text-xs flex items-center gap-2 text-[var(--foreground)] hover:bg-[var(--parchment)] cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[var(--ember-text)]" />
                    <span>Print / Save PDF Report</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={topicTrials.length === 0}
                    onClick={handleExportCsv}
                    className="w-full px-4 py-3 sm:px-3 sm:py-2 text-left text-sm sm:text-xs flex items-center gap-2 text-[var(--foreground)] hover:bg-[var(--parchment)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--ember-text)]" />
                    <span>
                      {topicTrials.length > 0
                        ? `Export Trials CSV (${topicTrials.length})`
                        : "CSV (Record a trial first)"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              title={isExpanded ? "Exit full view (Esc)" : "Expand simulation bench"}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ember)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExpanded ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {isExpanded ? "Exit Full View" : "Expand View"}
              </span>
            </button>
          </div>
        </div>

        {/* Lab Aim / Apparatus Brief */}
        <div className="px-5 sm:px-6 py-2.5 bg-[var(--parchment)]/80 border-b border-[var(--border)] flex items-center gap-2.5 text-xs text-[var(--muted-foreground)]">
          <FlaskConical className="w-3.5 h-3.5 text-[var(--ember-text)] shrink-0" />
          <p className="leading-snug">{topic.summary}</p>
        </div>

        {/* Interactive Apparatus Viewport */}
        <div className="bg-[var(--parchment)] lab-bench-grid p-2.5 sm:p-3 border-b border-[var(--border)]">
          <div
            ref={stageRef}
            className="rounded-2xl overflow-hidden border border-slate-800/80 shadow-xs"
          >
            {canvasStage}
          </div>
        </div>

        {/* Compact Tabbed Graph & Data Log */}
        <div className="px-5 sm:px-6 py-3 bg-[var(--parchment)]/50 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setBottomTab("chart")}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                bottomTab === "chart"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              Interactive Graph
            </button>
            <button
              type="button"
              onClick={() => setBottomTab("table")}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                bottomTab === "table"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              Data Table ({topicTrials.length})
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleRecordTrial}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardPlus className="w-3.5 h-3.5" />
              <span>Record Trial</span>
            </button>
            {topicTrials.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearTrials}
                  aria-label="Clear trial readings"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6 bg-[var(--card)] text-[var(--foreground)]">
          {bottomTab === "chart" ? (
            secondaryChart
          ) : topicTrials.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--card)]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] bg-[var(--parchment)]/60">
                    <th className="py-2 px-3 font-medium">#</th>
                    {metrics.map((m) => (
                      <th key={m.label} className="py-2 px-3 font-medium whitespace-nowrap">
                        {m.label}
                        {m.unit ? ` (${m.unit})` : ""}
                      </th>
                    ))}
                    <th className="py-2 px-3 font-medium">Logged</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                  {topicTrials.map((row) => (
                    <tr key={row.id} className="hover:bg-[var(--parchment)]/40">
                      <td className="py-1.5 px-3 text-[var(--muted-foreground)]">
                        #{row.trialNumber}
                      </td>
                      {metrics.map((m, idx) => (
                        <td key={m.label} className="py-1.5 px-3 text-[var(--foreground)]">
                          {row.metrics[idx]?.value ?? "—"}
                        </td>
                      ))}
                      <td className="py-1.5 px-3 text-[var(--muted-foreground)]">
                        {row.recordedAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
              Adjust any parameter slider above and click{" "}
              <span className="font-semibold text-[var(--foreground)]">Record Trial</span> to log
              readings and export CSV.
            </div>
          )}
        </div>
      </section>

      {/* Right Instrument & Concept Deck (approx 35% width) */}
      <aside className="lg:col-span-4 bg-[var(--card)] border border-[var(--border)] rounded-3xl overflow-hidden shadow-xs divide-y divide-[var(--border)]">
        {/* Controls Section */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[var(--foreground)]">
              Apparatus & Controls
            </h3>
            <span className="text-xs text-[var(--muted-foreground)]">Interactive Bench</span>
          </div>
          <div className="space-y-4" onChangeCapture={handleControlsInteraction}>
            {controls}
          </div>
        </div>

        {/* Live Quantitative Readouts */}
        <div className="p-5 sm:p-6">
          <h3 className="font-display text-base font-semibold text-[var(--foreground)] mb-3">
            Digital Instrument Readouts
          </h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
            {metrics.map((metric) => (
              <div key={metric.label} className="min-w-0">
                <div className="text-xs text-[var(--muted-foreground)] truncate">
                  {metric.label}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-lg font-mono font-semibold text-[var(--foreground)] tabular-nums">
                    {metric.value}
                  </span>
                  {metric.unit && (
                    <span className="text-xs font-mono text-[var(--muted-foreground)]">
                      {metric.unit}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Concept Annotation */}
        <div className="p-5 sm:p-6 space-y-2.5 bg-[var(--parchment)]">
          <div className="text-xs font-semibold text-[var(--ember-text)]">
            {dynamicInsightTitle}
          </div>
          <p className="text-sm leading-relaxed text-[var(--foreground)]">{dynamicInsightBody}</p>
          <p className="text-xs leading-relaxed text-[var(--muted-foreground)] pt-2 border-t border-[var(--border)]">
            {topic.keyTakeaway}
          </p>
        </div>

        {/* Save Observation, Discuss Lab & Ask CreaVerse AI Mentor Actions */}
        <div className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAskAI}
              title="Send live simulation parameters & metrics to CreaVerse AI Mentor (Online & Offline)"
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                aiSentFeedback
                  ? "bg-sky-500/15 border-sky-500/40 text-sky-700 dark:text-sky-300"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-sky-500/60 hover:text-sky-600 dark:hover:text-sky-400"
              }`}
            >
              {aiSentFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>AI Context Ready</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                  <span>Ask AI Mentor</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("crealab:discuss-lab", {
                    detail: {
                      topicId: topic.id,
                      capturedSummary: observationSummary,
                      capturedMetrics: metrics.map((m) => ({ ...m })),
                    },
                  }),
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--ember)] hover:text-[var(--ember-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[var(--ember-text)]" />
              <span>Discuss</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              savedFeedback
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--secondary)]"
            }`}
          >
            {savedFeedback ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                <span>Save Note</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </div>
  );

  if (isExpanded) {
    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overflow-y-auto p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={`${topic.title} Full Simulation Bench`}
      >
        {shellContent}
      </div>
    );
  }

  return shellContent;
}
