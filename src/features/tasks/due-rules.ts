import { type CalendarDay } from '@/lib/dates';

import { type Status, type Task } from './task-schemas';

export type DueState = 'none' | 'overdue' | 'today' | 'dated';

export function dueState(
  { dueDate }: Pick<Task, 'dueDate'>,
  status: Status,
  today: CalendarDay,
): DueState {
  if (dueDate === null) return 'none';
  // A finished task is never late, so its date is only information.
  if (status === 'done' || dueDate > today) return 'dated';
  return dueDate === today ? 'today' : 'overdue';
}
