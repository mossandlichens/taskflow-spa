import { DndContext, DragOverlay } from '@dnd-kit/core';

import { FilterToolbar, matchesFilters, useFilterStore } from '@/features/filters';
import { type Status, statuses, type TaskId, tasksIn } from '@/features/tasks';
import { useToday } from '@/lib/use-today';

import { BoardColumn } from './board-column';
import { useBoardStore } from './board-store';
import { ColumnNav } from './column-nav';
import { HeldCard } from './draggable-card';
import { useBoardDrag } from './use-board-drag';

interface BoardProps {
  onOpenTask: (taskId: TaskId) => void;
}

export function Board({ onOpenTask }: BoardProps) {
  const board = useBoardStore((state) => state.board);
  const moveTask = useBoardStore((state) => state.moveTask);
  const filters = useFilterStore((state) => state.filters);
  const today = useToday();

  const find = (status: Status) =>
    tasksIn(board, status).filter((task) => matchesFilters(task, status, filters, today));
  const shown = { todo: find('todo'), 'in-progress': find('in-progress'), done: find('done') };
  const counts = {
    todo: shown.todo.length,
    'in-progress': shown['in-progress'].length,
    done: shown.done.length,
  };

  const { order, heldId, targetStatus, contextProps, overlayProps } = useBoardDrag({
    shown,
    onMove: moveTask,
  });
  const held = heldId && board.tasks[heldId];

  return (
    <>
      <FilterToolbar
        shownCount={counts.todo + counts['in-progress'] + counts.done}
        totalCount={Object.keys(board.tasks).length}
      />
      <ColumnNav counts={counts} />
      <DndContext {...contextProps}>
        <div className="grid gap-4 p-4 md:grid-cols-3 md:pt-0">
          {statuses.map((status) => (
            <BoardColumn
              key={status}
              status={status}
              tasks={order[status].flatMap((id) => board.tasks[id] ?? [])}
              hasHiddenTasks={board.columns[status].length > counts[status]}
              isTarget={targetStatus === status}
              today={today}
              onOpenTask={onOpenTask}
            />
          ))}
        </div>
        <DragOverlay {...overlayProps}>
          {held && targetStatus && <HeldCard task={held} status={targetStatus} today={today} />}
        </DragOverlay>
      </DndContext>
    </>
  );
}
