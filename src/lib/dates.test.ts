import { afterEach, expect, test, vi } from 'vitest';

import { addDays, formatDay, toCalendarDay } from './dates';

afterEach(() => {
  vi.unstubAllEnvs();
});

test('UT-16 uses the calendar day of the user, not the one in UTC', () => {
  vi.stubEnv('TZ', 'Europe/Berlin');
  const halfPastMidnight = new Date('2026-06-09T22:30:00Z');

  expect(halfPastMidnight.getHours()).toBe(0);
  expect(toCalendarDay(halfPastMidnight)).toBe('2026-06-10');
});

test('UT-16 counts days across a change of month, year and clock', () => {
  vi.stubEnv('TZ', 'Europe/Berlin');

  expect(addDays('2026-06-28', 6)).toBe('2026-07-04');
  expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  // The clocks change on 29 March.
  expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
});

test('UT-14 writes the year only when it is not the current one', () => {
  expect(formatDay('2026-06-12', '2026-06-10')).toBe('Jun 12');
  expect(formatDay('2027-01-05', '2026-06-10')).toBe('Jan 5, 2027');
});
