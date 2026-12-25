import {
  type Board,
  boardSchema,
  type Status,
  type Task,
  taskIdSchema,
  taskSchema,
} from '@/features/tasks';

/** The day that date tests treat as today. */
export const today = '2026-06-10';

const created = '2026-06-01T08:00:00.000Z';

/** A readable id for tests: `testId(3)` is always the same one. */
export function testId(number: number) {
  return taskIdSchema.parse(`10000000-0000-4000-8000-${String(number).padStart(12, '0')}`);
}

/** A valid task. A test states only what matters to it. */
export function buildTask(number: number, details: Partial<Task> = {}): Task {
  return taskSchema.parse({
    id: testId(number),
    title: `Task ${number}`,
    description: '',
    priority: 'medium',
    dueDate: null,
    createdAt: created,
    updatedAt: created,
    ...details,
  });
}

function freeze<Value>(value: Value): Value {
  if (typeof value === 'object' && value !== null) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

/** A valid board that cannot be changed, so that a rule that changes its input fails. */
export function buildBoard(columns: Partial<Record<Status, readonly Task[]>> = {}): Board {
  const { todo = [], 'in-progress': inProgress = [], done = [] } = columns;
  const ids = (tasks: readonly Task[]) => tasks.map(({ id }) => id);
  return freeze(
    boardSchema.parse({
      tasks: Object.fromEntries([...todo, ...inProgress, ...done].map((task) => [task.id, task])),
      columns: { todo: ids(todo), 'in-progress': ids(inProgress), done: ids(done) },
    }),
  );
}
