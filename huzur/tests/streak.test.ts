import assert from 'node:assert/strict';
import { test } from 'node:test';
import { currentStreak, dayKey, lastWeek, longestStreak, totalMinutes, type SessionLog } from '../src/lib/streak.ts';

const today = new Date(2026, 10, 28, 12); // 28 Nov 2026
const daysAgo = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return dayKey(d);
};
const log = (n: number, minutes = 5): SessionLog => ({ date: daysAgo(n), minutes, kind: 'meditation' });

test('no sessions → streak 0', () => {
  assert.equal(currentStreak([], today), 0);
});

test('consecutive days ending today', () => {
  assert.equal(currentStreak([log(0), log(1), log(2)], today), 3);
});

test('streak is kept if last session was yesterday', () => {
  assert.equal(currentStreak([log(1), log(2)], today), 2);
});

test('a missed full day breaks the streak', () => {
  assert.equal(currentStreak([log(2), log(3)], today), 0);
});

test('multiple sessions on one day count once', () => {
  assert.equal(currentStreak([log(0), log(0), log(1)], today), 2);
});

test('streak spans a month boundary', () => {
  const d = new Date(2026, 11, 1, 9); // 1 Dec
  const logs = [0, 1, 2].map((n) => {
    const x = new Date(d);
    x.setDate(x.getDate() - n);
    return { date: dayKey(x), minutes: 3, kind: 'breath' as const };
  });
  assert.equal(currentStreak(logs, d), 3);
});

test('longest streak finds best run', () => {
  assert.equal(longestStreak([log(10), log(9), log(8), log(8), log(3), log(2)]), 3);
});

test('total minutes', () => {
  assert.equal(totalMinutes([log(0, 5), log(1, 10.4)]), 15);
});

test('last week has 7 days, today last', () => {
  const w = lastWeek([log(0), log(6)], today);
  assert.equal(w.length, 7);
  assert.equal(w[6].isToday, true);
  assert.equal(w[6].done, true);
  assert.equal(w[0].done, true);
  assert.equal(w[3].done, false);
});
