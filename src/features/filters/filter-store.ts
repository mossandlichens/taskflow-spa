import { create } from 'zustand';

import { type DueFilter, type Filters, noFilters, type PriorityFilter } from './filter-schemas';

interface FilterState {
  filters: Filters;
  search: (text: string) => void;
  choosePriority: (priority: PriorityFilter) => void;
  chooseDue: (due: DueFilter) => void;
  clearFilters: () => void;
}

/** Filters are never saved. After a reload, a forgotten one would hide tasks without a visible reason. */
export const useFilterStore = create<FilterState>()((set) => ({
  filters: noFilters,
  search: (text) => {
    set(({ filters }) => ({ filters: { ...filters, search: text } }));
  },
  choosePriority: (priority) => {
    set(({ filters }) => ({ filters: { ...filters, priority } }));
  },
  chooseDue: (due) => {
    set(({ filters }) => ({ filters: { ...filters, due } }));
  },
  clearFilters: () => {
    set({ filters: noFilters });
  },
}));
