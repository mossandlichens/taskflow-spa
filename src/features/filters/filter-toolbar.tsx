import { useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { isFiltering } from './filter-rules';
import {
  type DueFilter,
  dueFilterSchema,
  type PriorityFilter,
  priorityFilterSchema,
} from './filter-schemas';
import { useFilterStore } from './filter-store';

const priorityItems = [
  { value: 'any', label: 'Any priority' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
] as const satisfies readonly { value: PriorityFilter; label: string }[];

const dueItems = [
  { value: 'any', label: 'Any due date' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'next-7-days', label: 'Next 7 days' },
  { value: 'no-date', label: 'No due date' },
] as const satisfies readonly { value: DueFilter; label: string }[];

interface FilterSelectProps {
  label: string;
  items: readonly { value: string; label: string }[];
  value: string;
  onChoose: (value: unknown) => void;
}

function FilterSelect({ label, items, value, onChoose }: FilterSelectProps) {
  const chosen = items.find((item) => item.value === value);
  return (
    <Select items={items} value={value} onValueChange={onChoose}>
      <SelectTrigger
        aria-label={`${label}: ${chosen?.label ?? value}`}
        className="flex-1 md:min-w-36 md:flex-none"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface FilterToolbarProps {
  shownCount: number;
  totalCount: number;
}

export function FilterToolbar({ shownCount, totalCount }: FilterToolbarProps) {
  const { filters, search, choosePriority, chooseDue, clearFilters } = useFilterStore();
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <section aria-label="Search and filters" className="flex flex-wrap items-center gap-2 p-4">
      <Input
        ref={searchRef}
        type="search"
        aria-label="Search tasks"
        placeholder="Search tasks"
        value={filters.search}
        onChange={(event) => {
          search(event.target.value);
        }}
        className="md:w-72"
      />
      <FilterSelect
        label="Filter by priority"
        items={priorityItems}
        value={filters.priority}
        onChoose={(value) => {
          choosePriority(priorityFilterSchema.parse(value));
        }}
      />
      <FilterSelect
        label="Filter by due date"
        items={dueItems}
        value={filters.due}
        onChoose={(value) => {
          chooseDue(dueFilterSchema.parse(value));
        }}
      />
      {isFiltering(filters) && (
        <Button
          variant="ghost"
          onClick={() => {
            clearFilters();
            // This button goes away, so the focus needs a new place.
            searchRef.current?.focus();
          }}
        >
          Clear filters
        </Button>
      )}
      {/* It is always on the page, so that screen readers announce the first change too. */}
      <p role="status" className="text-sm text-muted-foreground empty:absolute">
        {isFiltering(filters) && `${shownCount} of ${totalCount} tasks`}
      </p>
    </section>
  );
}
