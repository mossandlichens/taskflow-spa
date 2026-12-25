/** A calendar day with no time, written as "2026-06-10". Days in this form sort as text. */
export type CalendarDay = string;

/** The day a moment falls on for the user, in the user's own time zone. */
export function toCalendarDay(moment: Date): CalendarDay {
  const year = String(moment.getFullYear()).padStart(4, '0');
  const month = String(moment.getMonth() + 1).padStart(2, '0');
  const day = String(moment.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Calendar arithmetic runs in UTC, where every day has 24 hours.
export function addDays(day: CalendarDay, count: number): CalendarDay {
  const moment = new Date(`${day}T00:00:00Z`);
  moment.setUTCDate(moment.getUTCDate() + count);
  return moment.toISOString().slice(0, 10);
}

/** Writes "Jun 12", and adds the year when it is not the current one. */
export function formatDay(day: CalendarDay, today: CalendarDay): string {
  const isThisYear = day.slice(0, 4) === today.slice(0, 4);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
    ...(isThisYear ? {} : { year: 'numeric' }),
  }).format(new Date(`${day}T00:00:00Z`));
}
