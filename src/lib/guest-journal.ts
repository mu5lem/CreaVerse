export interface JournalAssessment {
  focus: number;
  understanding: number;
  confidence: number;
}

export interface JournalEntry {
  id: string;
  entry_date: string;
  mood: string | null;
  content: string;
  created_at: string;
  self_assessment: JournalAssessment | null;
}

const STORAGE_KEY = "creaverse:guest-journal-entries";

function isJournalEntry(value: unknown): value is JournalEntry {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.entry_date === "string" &&
    typeof row.content === "string" &&
    typeof row.created_at === "string" &&
    (row.mood === null || typeof row.mood === "string") &&
    (row.self_assessment === null || typeof row.self_assessment === "object")
  );
}

export function readGuestJournalEntries(): JournalEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isJournalEntry) : [];
  } catch {
    return [];
  }
}

export function writeGuestJournalEntries(entries: JournalEntry[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new Event("creaverse:guest-journal-changed"));
    return true;
  } catch {
    return false;
  }
}

export function calculateJournalStreak(
  entries: JournalEntry[],
  referenceDate = new Date(),
): number {
  const entryDates = new Set(entries.map((entry) => entry.entry_date));
  const day = new Date(referenceDate);
  day.setUTCHours(0, 0, 0, 0);
  let streak = 0;

  while (entryDates.has(day.toISOString().slice(0, 10))) {
    streak += 1;
    day.setUTCDate(day.getUTCDate() - 1);
  }

  return streak;
}
