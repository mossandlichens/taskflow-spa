import { expect, test } from 'vitest';

import { type Status, type Task } from '@/features/tasks';
import { buildTask, today } from '@/test/builders';

import { matchesFilters, whatHides } from './filter-rules';
import { type Filters, noFilters } from './filter-schemas';

/** The titles of the tasks that match. Tasks are in To Do unless a status is given. */
function find(
  filters: Partial<Filters>,
  tasks: readonly (Task | readonly [Task, Status])[],
): string[] {
  return tasks
    .map((entry) => ('id' in entry ? ([entry, 'todo'] as const) : entry))
    .filter(([task, status]) => matchesFilters(task, status, { ...noFilters, ...filters }, today))
    .map(([task]) => task.title);
}

test('UT-17 searches titles and descriptions in any case', () => {
  const tasks = [
    buildTask(1, { title: 'Write the report' }),
    buildTask(2, { title: 'Call the bank', description: 'Ask about the Report from May' }),
    buildTask(3, { title: 'Water the plants' }),
  ];

  expect(find({ search: 'REPORT' }, tasks)).toEqual(['Write the report', 'Call the bank']);
  expect(find({ search: ' report ' }, tasks)).toEqual(['Write the report', 'Call the bank']);
  expect(find({ search: '  ' }, tasks)).toHaveLength(3);
});

test('UT-18 finds tasks by priority', () => {
  const tasks = [
    buildTask(1, { title: 'Low', priority: 'low' }),
    buildTask(2, { title: 'Medium', priority: 'medium' }),
    buildTask(3, { title: 'High', priority: 'high' }),
  ];

  expect(find({ priority: 'high' }, tasks)).toEqual(['High']);
});

test('UT-19 leaves finished tasks out of Overdue', () => {
  const tasks = [
    buildTask(1, { title: 'Late', dueDate: '2026-06-09' }),
    [buildTask(2, { title: 'Late but done', dueDate: '2026-06-09' }), 'done'],
    buildTask(3, { title: 'Today', dueDate: '2026-06-10' }),
  ] as const;

  expect(find({ due: 'overdue' }, tasks)).toEqual(['Late']);
});

test('UT-20 counts today and the six days after it as the next 7 days', () => {
  const tasks = [
    buildTask(1, { title: '9 June', dueDate: '2026-06-09' }),
    buildTask(2, { title: '10 June', dueDate: '2026-06-10' }),
    buildTask(3, { title: '16 June', dueDate: '2026-06-16' }),
    buildTask(4, { title: '17 June', dueDate: '2026-06-17' }),
    [buildTask(5, { title: '12 June, done', dueDate: '2026-06-12' }), 'done'],
  ] as const;

  expect(find({ due: 'next-7-days' }, tasks)).toEqual(['10 June', '16 June', '12 June, done']);
});

test('UT-21 finds tasks with no date', () => {
  const tasks = [
    buildTask(1, { title: 'Dated', dueDate: '2026-06-12' }),
    buildTask(2, { title: 'Undated' }),
  ];

  expect(find({ due: 'no-date' }, tasks)).toEqual(['Undated']);
});

test('UT-22 combines the search with both filters', () => {
  const match = { title: 'Report', priority: 'high', dueDate: '2026-06-09' } as const;
  const tasks = [
    buildTask(1, match),
    buildTask(2, { ...match, title: 'Other word' }),
    buildTask(3, { ...match, priority: 'low' }),
    buildTask(4, { ...match, dueDate: '2026-06-12' }),
  ];
  const filters = { search: 'report', priority: 'high', due: 'overdue' } as const;

  expect(find(filters, tasks)).toEqual(['Report']);
  expect(tasks.map((task) => whatHides(task, 'todo', filters, today))).toEqual([
    'nothing',
    'search',
    'filters',
    'filters',
  ]);
});
