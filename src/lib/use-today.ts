import { useSyncExternalStore } from 'react';

import { type CalendarDay, toCalendarDay } from '@/lib/dates';

function subscribe(onChange: () => void): () => void {
  window.addEventListener('focus', onChange);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    window.removeEventListener('focus', onChange);
    document.removeEventListener('visibilitychange', onChange);
  };
}

/** Today's date for the user. A page left open past midnight catches up when it gets focus. */
export function useToday(): CalendarDay {
  return useSyncExternalStore(subscribe, () => toCalendarDay(new Date()));
}
