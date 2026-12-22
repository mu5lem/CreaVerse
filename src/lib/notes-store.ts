import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Json, Tables } from "@/integrations/supabase/types";

/** Anything a person keeps for studying: a free note, or a saved snapshot from the lab. */
export interface StudyNote {
  id: string;
  kind: "note" | "lab";
  title: string;
  body: string;
  createdAt: string;
  lab: { topicId: string; topicTitle: string; discipline: string } | null;
  metrics: { label: string; value: string; unit?: string }[];
}

export const MAX_NOTES = 200;
export const MAX_BODY = 4000;
const GUEST_KEY = "creaverse_notes_v2";
const LEGACY_LAB_KEY = "creaverse_lab_observations_v1";

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

const EMPTY: StudyNote[] = [];
let notes: StudyNote[] | null = null;
/** Signed-in people's notes live in their account; guests keep them on this device. */
let currentUid: string | null = null;

function fromRow(r: Tables<"study_notes">): StudyNote {
  return {
    id: r.id,
    kind: r.kind === "lab" ? "lab" : "note",
    title: r.title,
    body: r.body,
    createdAt: r.created_at,
    lab: r.lab_topic_id
      ? {
          topicId: r.lab_topic_id,
          topicTitle: r.lab_topic_title ?? r.lab_topic_id,
          discipline: r.lab_discipline ?? "",
        }
      : null,
    metrics: (Array.isArray(r.metrics) ? r.metrics : []) as StudyNote["metrics"],
  };
}

function readGuestNotes(): StudyNote[] {
  const out: StudyNote[] = [];
  try {
    const saved = JSON.parse(window.localStorage.getItem(GUEST_KEY) ?? "[]");
    if (Array.isArray(saved)) out.push(...(saved as StudyNote[]));
    // Notes saved by the old lab-only version on this device.
    const legacy = JSON.parse(window.localStorage.getItem(LEGACY_LAB_KEY) ?? "[]");
    if (Array.isArray(legacy)) {
      for (const o of legacy as Record<string, unknown>[]) {
        if (typeof o?.topicId !== "string" || typeof o.summary !== "string") continue;
        out.push({
          id: `legacy-${String(o.id)}`,
          kind: "lab",
          title: String(o.topicTitle ?? o.topicId),
          body: o.summary,
          createdAt: new Date().toISOString(),
          lab: {
            topicId: o.topicId,
            topicTitle: String(o.topicTitle ?? o.topicId),
            discipline: String(o.discipline ?? ""),
          },
          metrics: Array.isArray(o.metrics) ? (o.metrics as StudyNote["metrics"]) : [],
        });
      }
    }
  } catch {
    /* unreadable storage: start empty */
  }
  return out.slice(0, MAX_NOTES);
}

function getNotes(): StudyNote[] {
  if (typeof window === "undefined") return EMPTY;
  if (notes === null) notes = readGuestNotes();
  return notes;
}

function setNotes(next: StudyNote[]) {
  notes = next;
  if (!currentUid) {
    try {
      window.localStorage.setItem(GUEST_KEY, JSON.stringify(next));
      window.localStorage.removeItem(LEGACY_LAB_KEY);
    } catch {
      /* storage unavailable */
    }
  }
  emit();
}

export function useNotes(): StudyNote[] {
  return useSyncExternalStore(subscribe, getNotes, () => EMPTY);
}

/** Called when the signed-in person changes. Moves notes kept on this device into the account once. */
export async function syncNotesForUser(uid: string | null) {
  if (uid === currentUid) return;
  currentUid = uid;
  if (!uid) {
    notes = readGuestNotes();
    emit();
    return;
  }
  const local = readGuestNotes();
  if (local.length > 0) {
    const rows = local.slice(0, MAX_NOTES).map((n) => ({
      user_id: uid,
      kind: n.kind,
      title: n.title.slice(0, 120),
      body: n.body.slice(0, MAX_BODY),
      lab_topic_id: n.lab?.topicId ?? null,
      lab_topic_title: n.lab?.topicTitle ?? null,
      lab_discipline: n.lab?.discipline ?? null,
      metrics: n.metrics.slice(0, 12) as unknown as Json,
    }));
    const { error } = await supabase.from("study_notes").insert(rows);
    if (!error) {
      try {
        window.localStorage.removeItem(GUEST_KEY);
        window.localStorage.removeItem(LEGACY_LAB_KEY);
      } catch {
        /* ignore */
      }
    }
  }
  const { data } = await supabase
    .from("study_notes")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(MAX_NOTES);
  if (currentUid !== uid) return;
  notes = (data ?? []).map(fromRow);
  emit();
}

async function insertNote(entry: StudyNote) {
  setNotes([entry, ...getNotes()].slice(0, MAX_NOTES));
  const uid = currentUid;
  if (!uid) return;
  const { data } = await supabase
    .from("study_notes")
    .insert({
      user_id: uid,
      kind: entry.kind,
      title: entry.title,
      body: entry.body,
      lab_topic_id: entry.lab?.topicId ?? null,
      lab_topic_title: entry.lab?.topicTitle ?? null,
      lab_discipline: entry.lab?.discipline ?? null,
      metrics: entry.metrics as unknown as Json,
    })
    .select("*")
    .single();
  if (!data || currentUid !== uid) return;
  notes = getNotes().map((n) => (n.id === entry.id ? fromRow(data) : n));
  emit();
}

const tempId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function addNote(title: string, body: string) {
  void insertNote({
    id: tempId(),
    kind: "note",
    title: title.trim().slice(0, 120),
    body: body.trim().slice(0, MAX_BODY),
    createdAt: new Date().toISOString(),
    lab: null,
    metrics: [],
  });
}

export function addLabNote(
  lab: { topicId: string; topicTitle: string; discipline: string },
  body: string,
  metrics: StudyNote["metrics"],
) {
  void insertNote({
    id: tempId(),
    kind: "lab",
    title: lab.topicTitle,
    body: body.slice(0, MAX_BODY),
    createdAt: new Date().toISOString(),
    lab,
    metrics: metrics.slice(0, 12),
  });
}

export function updateNote(id: string, title: string, body: string) {
  const t = title.trim().slice(0, 120);
  const b = body.trim().slice(0, MAX_BODY);
  setNotes(getNotes().map((n) => (n.id === id ? { ...n, title: t, body: b } : n)));
  if (currentUid) void supabase.from("study_notes").update({ title: t, body: b }).eq("id", id);
}

export function deleteNote(id: string) {
  setNotes(getNotes().filter((n) => n.id !== id));
  if (currentUid) void supabase.from("study_notes").delete().eq("id", id);
}
