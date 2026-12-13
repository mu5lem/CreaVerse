import { useSyncExternalStore } from "react";
import { SCIENCE_TOPICS } from "./data/topics";
import type { MetricSnapshot, StudyObservation, TopicId } from "./types/science";
import type { AttachedLabSnapshot } from "./types/discussion";

const NOTES_KEY = "creaverse_lab_observations_v1";
const TOPIC_KEY = "creaverse_lab_active_topic_v1";
const HANDOFF_KEY = "crealab_discuss_handoff_v1";
export const DEFAULT_TOPIC: TopicId = "states-of-matter";

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

function readNotes(): StudyObservation[] {
  try {
    const raw = window.localStorage.getItem(NOTES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as StudyObservation[]) : [];
  } catch {
    return [];
  }
}

let notes: StudyObservation[] | null = null;
const EMPTY: StudyObservation[] = [];

function getNotes(): StudyObservation[] {
  if (typeof window === "undefined") return EMPTY;
  if (notes === null) notes = readNotes();
  return notes;
}

function setNotes(next: StudyObservation[]) {
  notes = next;
  try {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  emit();
}

export function useObservations(): StudyObservation[] {
  return useSyncExternalStore(subscribe, getNotes, () => EMPTY);
}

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

export function saveObservation(summary: string, metrics: MetricSnapshot[], topicId?: TopicId) {
  const id = topicId ?? getRememberedTopic();
  const meta = SCIENCE_TOPICS.find((t) => t.id === id) ?? SCIENCE_TOPICS[0];
  const entry: StudyObservation = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    topicId: meta.id,
    topicTitle: meta.title,
    discipline: meta.discipline,
    createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    summary,
    metrics,
  };
  setNotes([entry, ...getNotes()].slice(0, 30));
}

export const deleteObservation = (id: string) => setNotes(getNotes().filter((o) => o.id !== id));
export const clearObservations = () => setNotes([]);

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
