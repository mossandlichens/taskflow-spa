import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVerticalIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { type Status, type Task, TaskCard, type TaskId } from '@/features/tasks';
import { type CalendarDay } from '@/lib/dates';
import { usePrefersReducedMotion } from '@/lib/use-media-query';

import { taskButtonId } from './element-ids';

interface DraggableCardProps {
  task: Task;
  status: Status;
  today: CalendarDay;
  onOpen: (taskId: TaskId) => void;
}

/** A card in its column. Dragging starts only from the handle, so that swiping the card scrolls. */
export function DraggableCard({ task, status, today, onOpen }: DraggableCardProps) {
  const reducedMotion = usePrefersReducedMotion();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    attributes: { roleDescription: 'movable task' },
    ...(reducedMotion ? { transition: null } : {}),
  });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
    >
      <TaskCard
        task={task}
        status={status}
        today={today}
        look={isDragging ? 'gap' : 'resting'}
        title={
          <button
            type="button"
            id={taskButtonId(task.id)}
            onClick={() => {
              onOpen(task.id);
            }}
            // The button covers the whole card, below the handle.
            className="cursor-pointer text-left outline-none after:absolute after:inset-0"
          >
            {task.title}
          </button>
        }
        handle={
          <Button
            ref={setActivatorNodeRef}
            variant="ghost"
            size="icon-sm"
            aria-label={`Move ${task.title}`}
            className="cursor-grab touch-none text-muted-foreground group-data-target/column:text-foreground"
            {...attributes}
            {...listeners}
          >
            <GripVerticalIcon aria-hidden />
          </Button>
        }
      />
    </li>
  );
}

/** The copy that follows the pointer. It only shows the card, so nothing on it has an id. */
export function HeldCard({ task, status, today }: Omit<DraggableCardProps, 'onOpen'>) {
  return (
    <TaskCard
      task={task}
      status={status}
      today={today}
      look="held"
      title={task.title}
      handle={
        <span className="flex size-7 items-center justify-center">
          <GripVerticalIcon aria-hidden className="size-4" />
        </span>
      }
    />
  );
}
