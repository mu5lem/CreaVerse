export interface StoredMsg {
  role: "user" | "assistant";
  text: string;
}

const MAX_STORED = 100;
const key = (owner: string, subject: string) => `creaverse:mentor:${owner}:${subject}`;

export function readLocalMentorHistory(owner: string, subject: string): StoredMsg[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key(owner, subject)) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m): m is StoredMsg =>
        typeof m === "object" &&
        m !== null &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.text === "string",
    );
  } catch {
    return [];
  }
}

export function writeLocalMentorHistory(owner: string, subject: string, msgs: StoredMsg[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key(owner, subject), JSON.stringify(msgs.slice(-MAX_STORED)));
  } catch {
    /* storage full or blocked — chat still works, just isn't saved */
  }
}

export function clearLocalMentorHistory(owner: string, subject: string) {
  try {
    window.localStorage.removeItem(key(owner, subject));
  } catch {
    /* ignore */
  }
}
