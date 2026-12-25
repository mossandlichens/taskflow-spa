import { z } from 'zod';

export const statusSchema = z.enum(['todo', 'in-progress', 'done']);
export type Status = z.infer<typeof statusSchema>;

/** The columns, in the order they are shown. */
export const statuses = statusSchema.options;

export const prioritySchema = z.enum(['low', 'medium', 'high']);
export type Priority = z.infer<typeof prioritySchema>;

export const taskIdSchema = z.uuid().brand<'TaskId'>();
export type TaskId = z.infer<typeof taskIdSchema>;

export const maxTitleLength = 120;

const titleSchema = z
  .string()
  .trim()
  .min(1, 'Enter a title.')
  .max(maxTitleLength, {
    error: ({ input }) =>
      `Use ${maxTitleLength} characters or fewer. This has ${typeof input === 'string' ? input.length : 'more'}.`,
  });

const dueDateSchema = z.iso.date('Enter a date that exists.').nullable();

export const taskSchema = z.object({
  id: taskIdSchema,
  title: titleSchema,
  description: z.string(),
  priority: prioritySchema,
  dueDate: dueDateSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type Task = z.infer<typeof taskSchema>;

/** What the user can fill in. The status is the column the task goes to, so it is not on the task. */
export const taskDetailsSchema = taskSchema
  .pick({ title: true, description: true, priority: true })
  .extend({
    status: statusSchema,
    // An empty date field gives an empty text.
    dueDate: z.preprocess((value) => (value === '' ? null : value), dueDateSchema),
  });
export type TaskDetails = z.infer<typeof taskDetailsSchema>;

export const boardSchema = z
  .object({
    tasks: z.record(taskIdSchema, taskSchema),
    /** The ids in each column, in the order shown. A task's status is the column that lists it. */
    columns: z.record(statusSchema, z.array(taskIdSchema)),
  })
  .refine(({ tasks, columns }) => {
    const listed = Object.values(columns).flat();
    return (
      listed.length === Object.keys(tasks).length &&
      new Set(listed).size === listed.length &&
      listed.every((id) => tasks[id]?.id === id)
    );
  }, 'Every task has to be in exactly one column.');
export type Board = z.infer<typeof boardSchema>;
