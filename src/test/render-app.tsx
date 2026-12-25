import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { toast } from 'sonner';

import { App } from '@/app/app';
import { useBoardStore } from '@/features/board';
import { useFilterStore } from '@/features/filters';
import { type Board, type Status, statusNames } from '@/features/tasks';
import { useThemeStore } from '@/features/theme';

import { fakeStorage } from './fake-storage';

/** Opens the app on a saved board, with its own storage, and returns someone to use it. */
export function renderApp(board: Board): UserEvent {
  fakeStorage({ 'taskflow.board': JSON.stringify({ version: 1, board }) });
  toast.dismiss();
  useThemeStore.getState().openTheme();
  useBoardStore.getState().openBoard();
  useFilterStore.getState().clearFilters();
  const user = userEvent.setup();
  render(<App />);
  return user;
}

/** The titles in a column, from top to bottom. */
export function titlesIn(status: Status): string[] {
  const column = screen.getByRole('region', { name: statusNames[status] });
  return within(column)
    .queryAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent);
}

/** Chooses an option of a select, such as "High" in "Priority". */
export async function choose(user: UserEvent, select: string | RegExp, option: string) {
  await user.click(screen.getByRole('combobox', { name: select }));
  await user.click(await screen.findByRole('option', { name: option }));
}
