import { type BrowserContext, expect, type Locator, type Page } from '@playwright/test';

import { type Board, type Status, statusNames } from '@/features/tasks';

export const boardKey = 'taskflow.board';
export const phone = { width: 375, height: 667 };

/** Sets the clock of the browser. The tests treat 10 June 2026 as today. */
export async function setDay(page: Page, day = '2026-06-10') {
  await page.clock.setFixedTime(new Date(`${day}T09:00:00+02:00`));
}

/** Puts values into storage before the first page opens. A reload does not repeat it. */
export async function putInStorage(context: BrowserContext, values: Record<string, string>) {
  await context.addInitScript((entries) => {
    if (sessionStorage.getItem('test-is-prepared')) return;
    sessionStorage.setItem('test-is-prepared', 'yes');
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
  }, values);
}

/** Opens the app on a chosen board and a fixed day. */
export async function openBoard(page: Page, board: Board) {
  await setDay(page);
  await putInStorage(page.context(), { [boardKey]: JSON.stringify({ version: 1, board }) });
  await page.goto('/');
}

export function columnOf(page: Page, status: Status): Locator {
  return page.getByRole('region', { name: statusNames[status], exact: true });
}

export function titlesIn(page: Page, status: Status): Locator {
  return columnOf(page, status).getByRole('heading', { level: 3 });
}

/** Waits until the columns show these titles, in this order. */
export async function expectColumns(page: Page, columns: Record<Status, string[]>) {
  await expect(titlesIn(page, 'todo')).toHaveText(columns.todo);
  await expect(titlesIn(page, 'in-progress')).toHaveText(columns['in-progress']);
  await expect(titlesIn(page, 'done')).toHaveText(columns.done);
}

export function cardOf(page: Page, title: string): Locator {
  return page.getByRole('listitem').filter({
    has: page.getByRole('heading', { level: 3, name: title, exact: true }),
  });
}

export async function openTask(page: Page, title: string) {
  await page.getByRole('button', { name: title, exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Edit task' })).toBeVisible();
}

export async function choose(page: Page, select: string | RegExp, option: string) {
  await page.getByRole('combobox', { name: select }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}

export async function saveDialog(page: Page, button: 'Add task' | 'Save changes') {
  await page.getByRole('button', { name: button }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

export async function createTask(page: Page, title: string) {
  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByRole('textbox', { name: 'Title' }).fill(title);
  await saveDialog(page, 'Add task');
}

export async function deleteTask(page: Page, title: string) {
  await openTask(page, title);
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('button', { name: 'Delete task' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}
