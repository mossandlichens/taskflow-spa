import {
  type Board,
  type Status,
  statuses,
  type Task,
  type TaskDetails,
  type TaskId,
} from './task-schemas';

export const emptyBoard: Board = {
  tasks: {},
  columns: { todo: [], 'in-progress': [], done: [] },
};

/** Where a card goes in its column. It is named by a neighbour, because other cards may be hidden. */
export type Place =
  { kind: 'top' } | { kind: 'before'; taskId: TaskId } | { kind: 'after'; taskId: TaskId };

export function findStatus(board: Board, taskId: TaskId): Status | undefined {
  return statuses.find((status) => board.columns[status].includes(taskId));
}

export function tasksIn(board: Board, status: Status): Task[] {
  return board.columns[status].flatMap((id) => board.tasks[id] ?? []);
}

function insert(ids: readonly TaskId[], taskId: TaskId, place: Place): TaskId[] {
  switch (place.kind) {
    case 'top':
      return [taskId, ...ids];
    case 'before': {
      const index = ids.indexOf(place.taskId);
      // Another tab may have removed the neighbour during the drag.
      return index === -1 ? [...ids, taskId] : ids.toSpliced(index, 0, taskId);
    }
    case 'after': {
      const index = ids.indexOf(place.taskId);
      return index === -1 ? [...ids, taskId] : ids.toSpliced(index + 1, 0, taskId);
    }
  }
}

function withoutTask(columns: Board['columns'], taskId: TaskId): Board['columns'] {
  const others = (status: Status) => columns[status].filter((id) => id !== taskId);
  return { todo: others('todo'), 'in-progress': others('in-progress'), done: others('done') };
}

export function createTask(
  board: Board,
  { status, ...details }: TaskDetails,
  { id, now }: { id: TaskId; now: string },
): Board {
  return {
    tasks: { ...board.tasks, [id]: { id, ...details, createdAt: now, updatedAt: now } },
    columns: { ...board.columns, [status]: [id, ...board.columns[status]] },
  };
}

export function moveTask(
  board: Board,
  taskId: TaskId,
  { status, place }: { status: Status; place: Place },
): Board {
  if (!board.tasks[taskId]) return board;
  const columns = withoutTask(board.columns, taskId);
  return {
    tasks: board.tasks,
    columns: { ...columns, [status]: insert(columns[status], taskId, place) },
  };
}

export function editTask(
  board: Board,
  taskId: TaskId,
  { status, ...details }: TaskDetails,
  now: string,
): Board {
  const task = board.tasks[taskId];
  if (!task) return board;
  const edited: Board = {
    ...board,
    tasks: { ...board.tasks, [taskId]: { ...task, ...details, updatedAt: now } },
  };
  return findStatus(board, taskId) === status
    ? edited
    : moveTask(edited, taskId, { status, place: { kind: 'top' } });
}

export function deleteTask(board: Board, taskId: TaskId): Board {
  return {
    tasks: Object.fromEntries(Object.entries(board.tasks).filter(([id]) => id !== taskId)),
    columns: withoutTask(board.columns, taskId),
  };
}

/** The card that takes the focus when this one goes: the next one, or else the one before it. */
export function findNeighbour(ids: readonly TaskId[], taskId: TaskId): TaskId | undefined {
  const index = ids.indexOf(taskId);
  return index === -1 ? undefined : (ids[index + 1] ?? ids[index - 1]);
}
