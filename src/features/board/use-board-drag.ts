import {
  type Active,
  type Announcements,
  closestCenter,
  type CollisionDetection,
  type DndContextProps,
  type DropAnimation,
  type KeyboardCoordinateGetter,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  type Over,
  pointerWithin,
  TouchSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useEffect, useRef, useState } from 'react';

import {
  type Place,
  type Status,
  statuses,
  statusNames,
  statusSchema,
  type Task,
  type TaskId,
  taskIdSchema,
} from '@/features/tasks';
import { usePrefersReducedMotion } from '@/lib/use-media-query';

import {
  type DropTarget,
  findColumn,
  orderAfterDrop,
  placeInColumn,
  type ShownOrder,
} from './drag-rules';

// A column's drop zone has its status as id, and a card has its task's id.
const toStatus = (id: UniqueIdentifier) => statusSchema.safeParse(id).data;
const toTaskId = (id: UniqueIdentifier) => taskIdSchema.safeParse(id).data;

function toTarget(active: Active, over: Over): DropTarget | undefined {
  const status = toStatus(over.id);
  if (status) return { kind: 'column', status };
  const taskId = toTaskId(over.id);
  const held = active.rect.current.translated;
  const lowerHalf = held !== null && held.top > over.rect.top + over.rect.height / 2;
  return taskId && { kind: 'card', taskId, lowerHalf };
}

const screenReaderInstructions = {
  draggable:
    'To move this task, press Space. Use the up and down arrows to change its position, and the left and right arrows to change its column. Press Space again to drop it, or Escape to cancel.',
};

// A few pixels tell a drag from a click.
const pointerOptions = { activationConstraint: { distance: 5 } };

/** Picks the target whose top left corner is closest to that of the held card. */
const closestCorner: CollisionDetection = ({
  collisionRect,
  droppableRects,
  droppableContainers,
}) =>
  droppableContainers
    .flatMap(({ id }) => {
      const rect = droppableRects.get(id);
      if (!rect) return [];
      const value = Math.hypot(rect.left - collisionRect.left, rect.top - collisionRect.top);
      return [{ id, data: { value } }];
    })
    .sort((a, b) => a.data.value - b.data.value);

/** Moves a held card by keyboard: up and down its column, or across to the same height in the next. */
function stepByKey(
  key: string,
  { order, heldId, overId }: { order: ShownOrder; heldId: TaskId; overId: TaskId },
): TaskId | Status | undefined {
  const status = findColumn(order, heldId);
  if (!status) return undefined;
  const ids = order[status];
  const index = ids.indexOf(ids.includes(overId) ? overId : heldId);

  const across = (step: 1 | -1) => {
    const next = statuses[statuses.indexOf(status) + step];
    // An empty column is itself the target.
    return next && (order[next][index] ?? order[next].at(-1) ?? next);
  };

  switch (key) {
    case 'ArrowUp':
      return ids[index - 1];
    case 'ArrowDown':
      return ids[index + 1];
    case 'ArrowLeft':
      return across(-1);
    case 'ArrowRight':
      return across(1);
    default:
      return undefined;
  }
}

interface BoardDragOptions {
  /** The cards on the screen, without the ones that filters hide. */
  shown: Readonly<Record<Status, readonly Task[]>>;
  onMove: (taskId: TaskId, target: { status: Status; place: Place }) => void;
}

interface Drag {
  taskId: TaskId;
  order: ShownOrder;
  /** False until the card first leaves the place it was picked up from. */
  hasMoved: boolean;
}

interface BoardDrag {
  order: ShownOrder;
  heldId: TaskId | undefined;
  /** The column the held card would land in. */
  targetStatus: Status | undefined;
  contextProps: DndContextProps;
  overlayProps: { dropAnimation?: DropAnimation | null; transition?: string };
}

export function useBoardDrag({ shown, onMove }: BoardDragOptions): BoardDrag {
  const [drag, setDrag] = useState<Drag>();
  const reducedMotion = usePrefersReducedMotion();

  const ids = (status: Status) => shown[status].map(({ id }) => id);
  const start: ShownOrder = {
    todo: ids('todo'),
    'in-progress': ids('in-progress'),
    done: ids('done'),
  };
  const order = drag?.order ?? start;

  const findTarget: CollisionDetection = (args) => {
    const among = (keep: (id: UniqueIdentifier) => boolean) => ({
      ...args,
      droppableContainers: args.droppableContainers.filter(({ id }) => keep(id)),
    });
    const isEmpty = (status: Status) => order[status].length === 0;

    if (!args.pointerCoordinates) {
      // The keyboard puts the held card's top left corner exactly on its target.
      return closestCorner(
        among((id) => {
          const status = toStatus(id);
          return status ? isEmpty(status) : true;
        }),
      );
    }
    const column = pointerWithin(among((id) => toStatus(id) !== undefined))[0];
    const status = column && toStatus(column.id);
    if (!status) return [];
    if (isEmpty(status)) return [column];
    return closestCenter(
      among((id) => {
        const taskId = toTaskId(id);
        return taskId !== undefined && order[status].includes(taskId);
      }),
    );
  };

  // A sensor keeps the options it had when the card was picked up, so it reads the order from here.
  const latestOrder = useRef(order);
  useEffect(() => {
    latestOrder.current = order;
  });
  const moveByKey: KeyboardCoordinateGetter = (event, { context }) => {
    if (!event.code.startsWith('Arrow')) return undefined;
    event.preventDefault();
    const heldId = context.active ? toTaskId(context.active.id) : undefined;
    if (!heldId) return undefined;
    const overId = (context.over && toTaskId(context.over.id)) ?? heldId;
    const target = stepByKey(event.code, { order: latestOrder.current, heldId, overId });
    const rect = target && context.droppableRects.get(target);
    return rect ? { x: rect.left, y: rect.top } : undefined;
  };

  const sensors = useSensors(
    useSensor(MouseSensor, pointerOptions),
    useSensor(TouchSensor, pointerOptions),
    useSensor(KeyboardSensor, { coordinateGetter: moveByKey }),
  );

  const preview = (active: Active, over: Over) => {
    const taskId = toTaskId(active.id);
    const target = toTarget(active, over);
    return taskId && target ? orderAfterDrop(order, taskId, target) : order;
  };

  const titleOf = (id: UniqueIdentifier) =>
    statuses.flatMap((status) => shown[status]).find((task) => task.id === id)?.title ?? 'The task';

  const describePlace = (taskOrder: ShownOrder, id: UniqueIdentifier) => {
    const taskId = toTaskId(id);
    const status = taskId && findColumn(taskOrder, taskId);
    if (!status) return 'the board';
    const position = taskOrder[status].indexOf(taskId) + 1;
    return `${statusNames[status]}, position ${position} of ${taskOrder[status].length}`;
  };

  const cancelled = (id: UniqueIdentifier) =>
    `Move cancelled. ${titleOf(id)} is back where it was.`;

  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      `Picked up ${titleOf(active.id)} in ${describePlace(order, active.id)}.`,
    onDragOver: ({ active, over }) => {
      const title = titleOf(active.id);
      if (!over) return `${title} is not over a column.`;
      // Right after the pick-up, the card is over its own place. That is no news.
      if (over.id === active.id && !drag?.hasMoved) return undefined;
      return `${title} moved to ${describePlace(preview(active, over), active.id)}.`;
    },
    onDragEnd: ({ active, over }) =>
      over
        ? `${titleOf(active.id)} dropped in ${describePlace(preview(active, over), active.id)}.`
        : cancelled(active.id),
    onDragCancel: ({ active }) => cancelled(active.id),
  };

  const contextProps: DndContextProps = {
    id: 'board',
    sensors,
    collisionDetection: findTarget,
    // Cards that change column change the height of both.
    measuring: { droppable: { strategy: MeasuringStrategy.Always } },
    accessibility: { announcements, screenReaderInstructions },
    onDragStart: ({ active }) => {
      const taskId = toTaskId(active.id);
      if (taskId) setDrag({ taskId, order, hasMoved: false });
    },
    onDragOver: ({ active, over }) => {
      if (over?.id === active.id) return;
      // Inside one column, dnd-kit slides the cards itself. The order only changes between columns.
      const next = over && preview(active, over);
      const taskId = toTaskId(active.id);
      const changesColumn =
        next && taskId && findColumn(next, taskId) !== findColumn(order, taskId);
      // This can arrive just after the drop, and must not start the drag again.
      setDrag(
        (current) =>
          current && { ...current, order: changesColumn ? next : current.order, hasMoved: true },
      );
    },
    onDragEnd: ({ active, over }) => {
      setDrag(undefined);
      if (!drag || !over) return;
      const next = preview(active, over);
      const status = findColumn(next, drag.taskId);
      if (!status) return;
      const isUnmoved =
        status === findColumn(start, drag.taskId) &&
        next[status].indexOf(drag.taskId) === start[status].indexOf(drag.taskId);
      if (!isUnmoved) {
        onMove(drag.taskId, { status, place: placeInColumn(next[status], drag.taskId) });
      }
    },
    onDragCancel: () => {
      setDrag(undefined);
    },
  };

  return {
    order,
    heldId: drag?.taskId,
    targetStatus: drag && findColumn(order, drag.taskId),
    contextProps,
    overlayProps: reducedMotion ? { dropAnimation: null, transition: 'none' } : {},
  };
}
