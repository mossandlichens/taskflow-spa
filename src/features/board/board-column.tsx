import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CircleCheckIcon, CircleIcon, ClockIcon, type LucideIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { type Status, statusNames, type Task, type TaskId } from '@/features/tasks';
import { type CalendarDay } from '@/lib/dates';

import { DraggableCard } from './draggable-card';
import { columnHeadingId } from './element-ids';

const statusIcons = {
  todo: CircleIcon,
  'in-progress': ClockIcon,
  done: CircleCheckIcon,
} as const satisfies Record<Status, LucideIcon>;

interface BoardColumnProps {
  status: Status;
  tasks: readonly Task[];
  /** Filters are hiding tasks of this column. */
  hasHiddenTasks: boolean;
  /** A held card would land here. */
  isTarget: boolean;
  today: CalendarDay;
  onOpenTask: (taskId: TaskId) => void;
}

export function BoardColumn({
  status,
  tasks,
  hasHiddenTasks,
  isTarget,
  today,
  onOpenTask,
}: BoardColumnProps) {
  const { setNodeRef } = useDroppable({ id: status });
  const Icon = statusIcons[status];

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={columnHeadingId(status)}
      data-target={isTarget || undefined}
      className="group/column flex min-h-40 min-w-0 scroll-mt-16 flex-col gap-3 rounded-xl bg-muted/50 p-3 data-target:bg-accent"
    >
      <div className="flex items-center gap-2">
        <Icon
          aria-hidden
          className="size-4 text-muted-foreground group-data-target/column:text-foreground"
        />
        <h2
          id={columnHeadingId(status)}
          tabIndex={-1}
          className="rounded-sm text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          {statusNames[status]}
        </h2>
        <Badge variant="secondary" className="ml-auto">
          {tasks.length}
          <span className="sr-only">{tasks.length === 1 ? ' task' : ' tasks'}</span>
        </Badge>
      </div>
      {tasks.length === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-6 text-center text-sm text-muted-foreground group-data-target/column:text-foreground">
          {hasHiddenTasks ? 'No matching tasks' : 'No tasks here yet'}
        </p>
      ) : (
        <SortableContext items={tasks.map(({ id }) => id)} strategy={verticalListSortingStrategy}>
          <ul className="flex flex-col gap-3">
            {tasks.map((task) => (
              <DraggableCard
                key={task.id}
                task={task}
                status={status}
                today={today}
                onOpen={onOpenTask}
              />
            ))}
          </ul>
        </SortableContext>
      )}
    </section>
  );
}
