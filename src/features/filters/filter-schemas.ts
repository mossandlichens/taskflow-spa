import { z } from 'zod';

import { prioritySchema } from '@/features/tasks';

export const priorityFilterSchema = z.enum(['any', ...prioritySchema.options]);
export type PriorityFilter = z.infer<typeof priorityFilterSchema>;

export const dueFilterSchema = z.enum(['any', 'overdue', 'next-7-days', 'no-date']);
export type DueFilter = z.infer<typeof dueFilterSchema>;

export interface Filters {
  search: string;
  priority: PriorityFilter;
  due: DueFilter;
}

export const noFilters: Filters = { search: '', priority: 'any', due: 'any' };
