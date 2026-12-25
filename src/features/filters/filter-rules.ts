import { dueState, type Status, type Task } from '@/features/tasks';
import { addDays, type CalendarDay } from '@/lib/dates';

import { type DueFilter, type Filters } from './filter-schemas';

type FilteredTask = Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>;

function matchesSearch({ title, description }: FilteredTask, search: string): boolean {
  const text = search.trim().toLowerCase();
  return title.toLowerCase().includes(text) || description.toLowerCase().includes(text);
}

function matchesDue(
  task: FilteredTask,
  status: Status,
  due: DueFilter,
  today: CalendarDay,
): boolean {
  switch (due) {
    case 'any':
      return true;
    case 'overdue':
      return dueState(task, status, today) === 'overdue';
    case 'next-7-days':
      return task.dueDate !== null && task.dueDate >= today && task.dueDate <= addDays(today, 6);
    case 'no-date':
      return task.dueDate === null;
  }
}

export function isFiltering({ search, priority, due }: Filters): boolean {
  return search.trim() !== '' || priority !== 'any' || due !== 'any';
}

/** Says what keeps a task off the screen. */
export function whatHides(
  task: FilteredTask,
  status: Status,
  { search, priority, due }: Filters,
  today: CalendarDay,
): 'nothing' | 'search' | 'filters' | 'search and filters' {
  const passesSearch = matchesSearch(task, search);
  const passesFilters =
    (priority === 'any' || task.priority === priority) && matchesDue(task, status, due, today);
  if (passesSearch) return passesFilters ? 'nothing' : 'filters';
  return passesFilters ? 'search' : 'search and filters';
}

export function matchesFilters(
  task: FilteredTask,
  status: Status,
  filters: Filters,
  today: CalendarDay,
): boolean {
  return whatHides(task, status, filters, today) === 'nothing';
}
