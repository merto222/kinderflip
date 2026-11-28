export type SessionLog = { date: string; minutes: number; kind: 'meditation' | 'breath' | 'timer' | 'sound'; refId?: string };

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDays(d: Date, n: number) {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

/**
 * Consecutive days with at least one session, ending today
 * (or yesterday, so the streak isn't "lost" until a full day is missed).
 */
export function currentStreak(logs: SessionLog[], today: Date = new Date()): number {
  const days = new Set(logs.map((l) => l.date));
  let cursor = days.has(dayKey(today)) ? today : shiftDays(today, -1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor = shiftDays(cursor, -1);
  }
  return streak;
}

export function longestStreak(logs: SessionLog[]): number {
  const days = [...new Set(logs.map((l) => l.date))].sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of days) {
    const [y, m, d] = k.split('-').map(Number);
    const cur = new Date(y, m - 1, d);
    run = prev && dayKey(shiftDays(prev, 1)) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = cur;
  }
  return best;
}

export function totalMinutes(logs: SessionLog[]): number {
  return Math.round(logs.reduce((s, l) => s + l.minutes, 0));
}

/** Last 7 days (oldest first) with whether a session happened. */
export function lastWeek(logs: SessionLog[], today: Date = new Date()) {
  const days = new Set(logs.map((l) => l.date));
  const labels = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];
  return Array.from({ length: 7 }, (_, i) => {
    const d = shiftDays(today, i - 6);
    return { label: labels[d.getDay()], done: days.has(dayKey(d)), isToday: i === 6 };
  });
}
