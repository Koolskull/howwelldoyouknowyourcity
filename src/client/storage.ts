import type { Attempt } from "../shared/marks";

const KEY = "hw-attempts";

export type GuestAttempt = Attempt & { questionId: string; choice: number };

export function readGuestAttempts(): GuestAttempt[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as GuestAttempt[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeGuestAttempt(attempt: GuestAttempt) {
  const next = [...readGuestAttempts(), attempt].slice(-400);
  localStorage.setItem(KEY, JSON.stringify(next));
}
