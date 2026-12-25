import { type Place, type Status, statuses, type TaskId } from '@/features/tasks';

/** The ids of the cards that are shown in each column, from top to bottom. */
export type ShownOrder = Readonly<Record<Status, readonly TaskId[]>>;

/** What a held card is over: a card, or an empty part of a column. */
export type DropTarget =
  { kind: 'column'; status: Status } | { kind: 'card'; taskId: TaskId; lowerHalf: boolean };

export function findColumn(order: ShownOrder, taskId: TaskId): Status | undefined {
  return statuses.find((status) => order[status].includes(taskId));
}

/** The order that is shown if the held card is dropped on the target. */
export function orderAfterDrop(order: ShownOrder, taskId: TaskId, target: DropTarget): ShownOrder {
  const from = findColumn(order, taskId);
  const to = target.kind === 'column' ? target.status : findColumn(order, target.taskId);
  if (!from || !to) return order;

  const rest = order[from].filter((id) => id !== taskId);
  if (target.kind === 'column') {
    return from === to ? order : { ...order, [from]: rest, [to]: [...order[to], taskId] };
  }
  const targetIndex = order[to].indexOf(target.taskId);
  // Inside its own column, the held card takes the place of the target, and the target makes room.
  if (from === to) return { ...order, [to]: rest.toSpliced(targetIndex, 0, taskId) };
  const index = target.lowerHalf ? targetIndex + 1 : targetIndex;
  return { ...order, [from]: rest, [to]: order[to].toSpliced(index, 0, taskId) };
}

/** Turns the shown position into a place next to a visible card, so that hidden cards keep theirs. */
export function placeInColumn(ids: readonly TaskId[], taskId: TaskId): Place {
  const index = ids.indexOf(taskId);
  const next = ids[index + 1];
  if (next) return { kind: 'before', taskId: next };
  const previous = ids[index - 1];
  return previous ? { kind: 'after', taskId: previous } : { kind: 'top' };
}
