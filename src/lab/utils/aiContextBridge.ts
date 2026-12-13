import {
  CreaLabAiContextPayload,
  LabTrialRow,
  MetricSnapshot,
  ScienceTopicMeta,
} from "../types/science";

declare global {
  interface Window {
    __CREALAB_AI_CONTEXT__?: CreaLabAiContextPayload;
    __CREALAB_ON_ASK_AI__?: (payload: CreaLabAiContextPayload) => void;
  }
}

export function buildCreaLabAiContext(params: {
  topic: ScienceTopicMeta;
  metrics: MetricSnapshot[];
  dynamicInsightTitle: string;
  dynamicInsightBody: string;
  observationSummary: string;
  recordedTrials: LabTrialRow[];
  activeControls?: { label: string; value: string; unit?: string }[];
}): CreaLabAiContextPayload {
  const {
    topic,
    metrics,
    dynamicInsightTitle,
    dynamicInsightBody,
    observationSummary,
    recordedTrials,
    activeControls,
  } = params;

  const metricLine = metrics
    .map((m) => `${m.label}: ${m.value}${m.unit ? ` ${m.unit}` : ""}`)
    .join(" | ");

  const controlLine =
    activeControls && activeControls.length > 0
      ? `Controls: ${activeControls
          .map((c) => `${c.label}=${c.value}${c.unit ? c.unit : ""}`)
          .join(", ")}\n`
      : "";

  const trialSnippet =
    recordedTrials.length > 0
      ? `Recent Trials (${recordedTrials.length}): ${recordedTrials
          .slice(-3)
          .map((t) => `#${t.trialNumber}[${t.summary}]`)
          .join("; ")}`
      : "Recent Trials: none yet";

  // Token-lean (~150-220 token) prompt context tailored for CreaVerse's offline lightweight model & online API
  const offlinePromptDigest = [
    `[CreaLab Simulation Context]`,
    `Topic: ${topic.title} (${topic.discipline} · ${topic.subfield})`,
    `Equation: ${topic.equation}`,
    controlLine.trim(),
    `Readouts: ${metricLine}`,
    `State: ${observationSummary} — ${dynamicInsightTitle}: ${dynamicInsightBody}`,
    trialSnippet,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    source: "crealab",
    timestamp: new Date().toISOString(),
    topicId: topic.id,
    title: topic.title,
    discipline: topic.discipline,
    subfield: topic.subfield,
    levelHint: topic.level,
    equation: topic.equation,
    summary: topic.summary,
    keyTakeaway: topic.keyTakeaway,
    activeControls,
    liveMetrics: metrics.map((m) => ({ ...m })),
    dynamicInsightTitle,
    dynamicInsightBody,
    observationSummary,
    recordedTrials: recordedTrials.slice(-5).map((t) => ({
      ...t,
      metrics: t.metrics.map((m) => ({ ...m })),
    })),
    offlinePromptDigest,
  };
}

export function publishLiveAiContext(payload: CreaLabAiContextPayload): void {
  if (typeof window === "undefined") return;
  window.__CREALAB_AI_CONTEXT__ = payload;
}

export function dispatchAskAiMentor(payload: CreaLabAiContextPayload): void {
  if (typeof window === "undefined") return;
  window.__CREALAB_AI_CONTEXT__ = payload;
  window.dispatchEvent(
    new CustomEvent<CreaLabAiContextPayload>("crealab:ai-context", { detail: payload }),
  );
  if (typeof window.__CREALAB_ON_ASK_AI__ === "function") {
    window.__CREALAB_ON_ASK_AI__(payload);
  }
}
