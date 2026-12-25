import { expect, test } from 'vitest';

import { fakeStorage } from '@/test/fake-storage';

import { noFilters } from './filter-schemas';
import { useFilterStore } from './filter-store';

test('UT-31 clears every filter and saves none of them', () => {
  const storage = fakeStorage();
  const { search, choosePriority, chooseDue, clearFilters } = useFilterStore.getState();

  search('report');
  choosePriority('high');
  chooseDue('overdue');
  expect(useFilterStore.getState().filters).toEqual({
    search: 'report',
    priority: 'high',
    due: 'overdue',
  });

  clearFilters();
  expect(useFilterStore.getState().filters).toEqual(noFilters);
  expect(storage.entries.size).toBe(0);
});
