import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Json, Tables } from "@/integrations/supabase/types";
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

/** Signed-in users' notes live in their account; guests keep them on this device. */
let currentUid: string | null = null;

function setNotes(next: StudyObservation[]) {
  notes = next;
  if (!currentUid) {
    try {
      window.localStorage.setItem(NOTES_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  }
  emit();
}

function rowToObservation(r: Tables<"lab_study_notes">): StudyObservation {
  return {
    id: r.id,
    topicId: r.topic_id as TopicId,
    topicTitle: r.topic_title,
    discipline: r.discipline as StudyObservation["discipline"],
    createdAt: new Date(r.created_at).toLocaleString([], {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
    summary: r.summary,
    metrics: (Array.isArray(r.metrics) ? r.metrics : []) as unknown as MetricSnapshot[],
  };
}

/** Called when the signed-in user changes. Moves device notes into the account once. */
export async function syncNotesForUser(uid: string | null) {
  if (uid === currentUid) return;
  currentUid = uid;
  if (!uid) {
    notes = readNotes();
    emit();
    return;
  }
  const local = readNotes();
  if (local.length > 0) {
    const rows = local.slice(0, 30).map((o) => ({
      user_id: uid,
      topic_id: o.topicId,
      topic_title: o.topicTitle,
      discipline: o.discipline,
      summary: o.summary,
      metrics: o.metrics as unknown as Json,
    }));
    const { error } = await supabase.from("lab_study_notes").insert(rows);
    if (!error) {
      try {
        window.localStorage.removeItem(NOTES_KEY);
      } catch {
        /* ignore */
      }
    }
  }
  const { data } = await supabase
    .from("lab_study_notes")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(30);
  if (currentUid !== uid) return;
  notes = (data ?? []).map(rowToObservation);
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
  const uid = currentUid;
  if (uid) {
    supabase
      .from("lab_study_notes")
      .insert({
        user_id: uid,
        topic_id: meta.id,
        topic_title: meta.title,
        discipline: meta.discipline,
        summary: summary.slice(0, 2000),
        metrics: metrics.slice(0, 12) as unknown as Json,
      })
      .select("*")
      .single()
      .then(({ data }) => {
        if (!data || currentUid !== uid) return;
        notes = getNotes().map((o) => (o.id === entry.id ? rowToObservation(data) : o));
        emit();
      });
  }
}

export function deleteObservation(id: string) {
  setNotes(getNotes().filter((o) => o.id !== id));
  if (currentUid) void supabase.from("lab_study_notes").delete().eq("id", id);
}

export function clearObservations() {
  setNotes([]);
  if (currentUid) void supabase.from("lab_study_notes").delete().eq("user_id", currentUid);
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
