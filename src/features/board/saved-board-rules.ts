import { z } from 'zod';

import { type Board, boardSchema } from '@/features/tasks';

/** Turns a board from one version into the next. It gets data that has not been checked yet. */
export type Upgrade = (board: unknown) => unknown;

/** The first step turns version 1 into version 2, and so on. Never edit or remove an older step. */
export const upgrades: readonly Upgrade[] = [];

const savedBoardSchema = z.object({ version: z.int().min(1), board: z.unknown() });

export function toSavedBoard(board: Board): z.infer<typeof savedBoardSchema> {
  return { version: upgrades.length + 1, board };
}

/** Returns `undefined` for anything that is not a valid board, or that a newer app has saved. */
export function readSavedBoard(
  saved: unknown,
  steps: readonly Upgrade[] = upgrades,
): Board | undefined {
  const envelope = savedBoardSchema.safeParse(saved);
  if (!envelope.success || envelope.data.version > steps.length + 1) return undefined;
  const upgraded = steps
    .slice(envelope.data.version - 1)
    .reduce((board, upgrade) => upgrade(board), envelope.data.board);
  return boardSchema.safeParse(upgraded).data;
}
