import { type Priority, type Status } from './task-schemas';

export const statusNames = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
} as const satisfies Record<Status, string>;

export const priorityNames = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
} as const satisfies Record<Priority, string>;
