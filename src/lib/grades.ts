/** Share of marks below which a student counts as struggling. */
export const AT_RISK_BELOW = 60;

/** Turns a free-text grade ("85", "7/10", "92%") into a 0-100 score, or null if it has no number. */
export function gradeScore(grade: string | null): number | null {
  if (!grade) return null;
  const m = grade.match(/(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const val = parseFloat(m[1]);
  // Small numbers are treated as marks out of 10.
  return Math.max(0, Math.min(100, val > 10 ? val : val * 10));
}
