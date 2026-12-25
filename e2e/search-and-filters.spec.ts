import { expect, test } from '@playwright/test';

import { buildBoard, buildTask } from '@/test/builders';

import { choose, openBoard, openTask, saveDialog, titlesIn } from './support/app';

const board = buildBoard({
  todo: [
    buildTask(1, { title: 'Write the report', priority: 'high', dueDate: '2026-06-09' }),
    buildTask(2, { title: 'Water the plants', description: 'Ask the caretaker first' }),
    buildTask(3, { title: 'Print the report', priority: 'high', dueDate: '2026-06-20' }),
  ],
  done: [buildTask(4, { title: 'Send the report', priority: 'low' })],
});
const allTitles = ['Write the report', 'Water the plants', 'Print the report', 'Send the report'];

test.beforeEach(async ({ page }) => {
  await openBoard(page, board);
});

test('E2E-22 searches titles and descriptions', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: 'Search tasks' });
  const cards = page.getByRole('heading', { level: 3 });

  await search.fill('PLANTS');
  await expect(cards).toHaveText(['Water the plants']);
  await search.fill('caretaker');
  await expect(cards).toHaveText(['Water the plants']);
});

test('E2E-23 filters by priority', async ({ page }) => {
  await choose(page, /Filter by priority/, 'High');

  await expect(page.getByRole('heading', { level: 3 })).toHaveText([
    'Write the report',
    'Print the report',
  ]);
  await expect(page.getByText('2 of 4 tasks')).toBeVisible();
});

test('E2E-24 combines the search with both filters', async ({ page }) => {
  const cards = page.getByRole('heading', { level: 3 });

  await page.getByRole('searchbox').fill('report');
  await expect(cards).toHaveText(['Write the report', 'Print the report', 'Send the report']);
  await choose(page, /Filter by priority/, 'High');
  await expect(cards).toHaveText(['Write the report', 'Print the report']);
  await choose(page, /Filter by due date/, 'Overdue');
  await expect(cards).toHaveText(['Write the report']);
});

test('E2E-25 shows every task after clearing and after a reload', async ({ page }) => {
  const cards = page.getByRole('heading', { level: 3 });
  const setAll = async () => {
    await page.getByRole('searchbox').fill('report');
    await choose(page, /Filter by priority/, 'High');
    await choose(page, /Filter by due date/, 'Overdue');
    await expect(cards).toHaveCount(1);
  };

  await setAll();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(cards).toHaveText(allTitles);

  await setAll();
  await page.reload();
  await expect(cards).toHaveText(allTitles);
  await expect(page.getByRole('searchbox')).toHaveValue('');
});

test('E2E-26 explains a new task that the filters hide', async ({ page }) => {
  await choose(page, /Filter by priority/, 'High');
  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByLabel('Title').fill('Call the bank');
  await saveDialog(page, 'Add task');

  const message = page.getByRole('listitem').filter({ hasText: 'Task saved.' });
  await expect(message).toContainText('Task saved. Your filters are hiding it.');
  await expect(titlesIn(page, 'todo')).toHaveText(['Write the report', 'Print the report']);

  await message.getByRole('button', { name: 'Clear filters' }).click();
  await expect(titlesIn(page, 'todo').first()).toHaveText('Call the bank');
});

test('E2E-27 explains an edited task that the search hides', async ({ page }) => {
  await page.getByRole('searchbox').fill('plants');
  await openTask(page, 'Water the plants');
  await page.getByLabel('Title').fill('Water the garden');
  await saveDialog(page, 'Save changes');

  await expect(page.getByText('Task saved. Your search is hiding it.')).toBeVisible();
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(0);
  // The card is gone, so the focus is on the heading of its column.
  await expect(page.getByRole('heading', { name: 'To Do' })).toBeFocused();

  await page.reload();
  await expect(titlesIn(page, 'todo').nth(1)).toHaveText('Water the garden');
});

test('E2E-28 shows no message when the new task is visible', async ({ page }) => {
  await choose(page, /Filter by priority/, 'High');
  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByLabel('Title').fill('Call the bank');
  await choose(page, 'Priority', 'High');
  await saveDialog(page, 'Add task');

  await expect(titlesIn(page, 'todo').first()).toHaveText('Call the bank');
  await expect(page.getByText('Task saved.')).toHaveCount(0);
});
