import { type TaskId, taskIdSchema } from './task-schemas';

/**
 * Makes a random UUID, version 4. `crypto.randomUUID` is missing on a page opened over plain http, such
 * as a development server that a phone opens by its network address.
 */
export function createTaskId(): TaskId {
  const hex = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
  // The first digit of the third group is the version. That of the fourth one is the variant, 8 to b.
  const variant = '89ab'.charAt(Number.parseInt(hex.charAt(16), 16) % 4);
  return taskIdSchema.parse(
    `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20)}`,
  );
}
