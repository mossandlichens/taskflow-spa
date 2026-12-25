import { type Status, type TaskId } from '@/features/tasks';

export const taskButtonId = (taskId: TaskId) => `open-${taskId}`;
export const columnHeadingId = (status: Status) => `column-${status}`;

/** Finds the button of a card, or the heading of its column when the card is not on the screen. */
export function findFocusTarget(taskId: TaskId | undefined, status: Status): HTMLElement | null {
  const card = taskId && document.getElementById(taskButtonId(taskId));
  return card ?? document.getElementById(columnHeadingId(status));
}
