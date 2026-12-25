import { addDays, type CalendarDay } from '@/lib/dates';

import { emptyBoard } from './task-rules';
import { type Board, type Priority, type Status, taskIdSchema } from './task-schemas';

interface Sample {
  status: Status;
  title: string;
  description: string;
  priority: Priority;
  /** Days from today, or null for no due date. */
  dueIn: number | null;
}

const samples: readonly Sample[] = [
  {
    status: 'todo',
    title: 'Write release notes for version 2.4',
    description: 'Cover the new export options and the two fixed login bugs.',
    priority: 'medium',
    dueIn: 3,
  },
  {
    status: 'todo',
    title: 'Renew the staging SSL certificate',
    description: 'The current one expires this week. Update the reminder as well.',
    priority: 'high',
    dueIn: 0,
  },
  {
    status: 'todo',
    title: 'Book a room for the quarterly review',
    description: '',
    priority: 'low',
    dueIn: 12,
  },
  {
    status: 'todo',
    title: 'Reply to the accessibility audit',
    description: 'Agree dates for the four open findings and send them back to the auditor.',
    priority: 'high',
    dueIn: -2,
  },
  {
    status: 'todo',
    title: 'Collect ideas for the onboarding tour',
    description: 'Ask support which questions new customers send in their first week.',
    priority: 'low',
    dueIn: null,
  },
  {
    status: 'in-progress',
    title: 'Fix the duplicate invoice emails',
    description: 'Some customers get the same invoice twice when a payment is retried.',
    priority: 'high',
    dueIn: -1,
  },
  {
    status: 'in-progress',
    title: 'Redesign the empty search page',
    description: 'Suggest nearby results and explain which filters are active.',
    priority: 'medium',
    dueIn: 5,
  },
  {
    status: 'in-progress',
    title: 'Move image uploads to the new storage',
    description: 'Old links have to keep working until the end of the quarter.',
    priority: 'medium',
    dueIn: null,
  },
  {
    status: 'done',
    title: 'Interview five customers about reports',
    description: 'Notes are in the research folder.',
    priority: 'medium',
    dueIn: -6,
  },
  {
    status: 'done',
    title: 'Update the holiday support hours',
    description: '',
    priority: 'low',
    dueIn: -3,
  },
  {
    status: 'done',
    title: 'Cut the dashboard loading time',
    description: 'The slowest query now runs once an hour instead of on every visit.',
    priority: 'high',
    dueIn: -8,
  },
  {
    status: 'done',
    title: 'Remove the old pricing page',
    description: 'Visitors are redirected to the new one.',
    priority: 'low',
    dueIn: null,
  },
];

/** Fixed ids are safe: there is one board in each browser, and sample tasks are made only once. */
const sampleId = (index: number) =>
  taskIdSchema.parse(`00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`);

/** Makes the tasks for a first visit, with due dates around the given day. */
export function createSampleBoard(today: CalendarDay, now: string): Board {
  return samples.reduce<Board>((board, { status, dueIn, ...details }, index) => {
    const id = sampleId(index);
    const dueDate = dueIn === null ? null : addDays(today, dueIn);
    return {
      tasks: { ...board.tasks, [id]: { id, ...details, dueDate, createdAt: now, updatedAt: now } },
      columns: { ...board.columns, [status]: [...board.columns[status], id] },
    };
  }, emptyBoard);
}
