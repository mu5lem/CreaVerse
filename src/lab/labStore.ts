import { addLabNote } from "@/lib/notes-store";
import { SCIENCE_TOPICS } from "./data/topics";
import type { MetricSnapshot, TopicId } from "./types/science";
import type { AttachedLabSnapshot } from "./types/discussion";

const TOPIC_KEY = "creaverse_lab_active_topic_v1";
const HANDOFF_KEY = "crealab_discuss_handoff_v1";
export const DEFAULT_TOPIC: TopicId = "states-of-matter";

export function isTopicId(v: unknown): v is TopicId {
  return typeof v === "string" && SCIENCE_TOPICS.some((t) => t.id === v);
}

export function getRememberedTopic(): TopicId {
  try {
    const saved = window.localStorage.getItem(TOPIC_KEY);
    if (isTopicId(saved)) return saved;
  } catch {
    /* ignore */
  }
  return DEFAULT_TOPIC;
}

export function rememberTopic(id: TopicId) {
  try {
    window.localStorage.setItem(TOPIC_KEY, id);
  } catch {
    /* ignore */
  }
}

/** Saves a simulation snapshot into the person's notes (see the notebook icon in the header). */
export function saveObservation(summary: string, metrics: MetricSnapshot[], topicId?: TopicId) {
  const id = topicId ?? getRememberedTopic();
  const meta = SCIENCE_TOPICS.find((t) => t.id === id) ?? SCIENCE_TOPICS[0];
  addLabNote(
    { topicId: meta.id, topicTitle: meta.title, discipline: meta.discipline },
    summary,
    metrics,
  );
}

/** A simulation snapshot waiting to be turned into a discussion post. */
export function stashDiscussHandoff(snap: AttachedLabSnapshot) {
  try {
    window.sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(snap));
  } catch {
    /* ignore */
  }
}

export function takeDiscussHandoff(): AttachedLabSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(HANDOFF_KEY);
    const snap = JSON.parse(raw) as AttachedLabSnapshot;
    return isTopicId(snap?.topicId) ? snap : null;
  } catch {
    return null;
  }
}
