import { expect, test } from '@playwright/test';

import { buildBoard, buildTask } from '@/test/builders';

import {
  boardKey,
  cardOf,
  choose,
  createTask,
  deleteTask,
  expectColumns,
  openBoard,
  openTask,
  putInStorage,
  saveDialog,
  setDay,
  titlesIn,
} from './support/app';

test('E2E-29 keeps a changed board after a reload', async ({ page }) => {
  await setDay(page);
  await page.goto('/');

  await openTask(page, 'Write release notes for version 2.4');
  await choose(page, 'Status', 'Done');
  await saveDialog(page, 'Save changes');
  await openTask(page, 'Redesign the empty search page');
  await page.getByLabel('Title').fill('Redesign the search page');
  await saveDialog(page, 'Save changes');
  await deleteTask(page, 'Book a room for the quarterly review');

  const columns = {
    todo: [
      'Renew the staging SSL certificate',
      'Reply to the accessibility audit',
      'Collect ideas for the onboarding tour',
    ],
    'in-progress': [
      'Fix the duplicate invoice emails',
      'Redesign the search page',
      'Move image uploads to the new storage',
    ],
    done: [
      'Write release notes for version 2.4',
      'Interview five customers about reports',
      'Update the holiday support hours',
      'Cut the dashboard loading time',
      'Remove the old pricing page',
    ],
  };
  await expectColumns(page, columns);
  await page.reload();
  await expectColumns(page, columns);
});

test('E2E-30 keeps an emptied board empty', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1)], done: [buildTask(2)] }));

  await deleteTask(page, 'Task 1');
  await deleteTask(page, 'Task 2');
  await expect(page.getByText('No tasks here yet')).toHaveCount(3);
  await page.reload();

  await expect(page.getByText('No tasks here yet')).toHaveCount(3);
});

test('E2E-31 opens an empty board and keeps a copy of damaged data', async ({ page }) => {
  const damaged = '{"version":1,"board":{"tasks"';
  await putInStorage(page.context(), { [boardKey]: damaged });
  await page.goto('/');

  await expect(page.getByText('Your saved board could not be read')).toBeVisible();
  await expect(page.getByText('No tasks here yet')).toHaveCount(3);

  await createTask(page, 'Water the plants');
  await expect(titlesIn(page, 'todo')).toHaveText(['Water the plants']);
  const copy = await page.evaluate((key) => localStorage.getItem(`${key}.backup-1`), boardKey);
  expect(copy).toBe(damaged);
});

test('E2E-32 works, and warns, when storage is blocked', async ({ page }) => {
  await setDay(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('Made-up failure', 'SecurityError');
      },
    });
  });
  await page.goto('/');

  await expect(page.getByText('because this browser blocks storage')).toBeVisible();
  await expect(titlesIn(page, 'todo')).toHaveCount(5);
  await createTask(page, 'Water the plants');
  await expect(titlesIn(page, 'todo')).toHaveCount(6);
  await expect(cardOf(page, 'Water the plants')).toBeVisible();
});

test('E2E-33 keeps every task on screen when storage is full', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1)] }));
  await expect(titlesIn(page, 'todo')).toHaveCount(1);
  await page.evaluate(() => {
    // Fill the storage for real, with smaller and smaller pieces.
    for (let size = 1_000_000; size >= 1; size = Math.floor(size / 2)) {
      try {
        for (let piece = 0; ; piece += 1)
          localStorage.setItem(`${size}-${piece}`, 'x'.repeat(size));
      } catch {
        // No room for this size. Try a smaller one.
      }
    }
  });

  await createTask(page, 'Water the plants');

  await expect(page.getByText('because the storage of this browser is full')).toBeVisible();
  await expect(titlesIn(page, 'todo')).toHaveText(['Water the plants', 'Task 1']);
});

test('E2E-34 shows a new task in the other tab', async ({ page, context }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1)] }));
  const otherTab = await context.newPage();
  await otherTab.goto('/');
  await expect(titlesIn(otherTab, 'todo')).toHaveText(['Task 1']);

  await createTask(page, 'Water the plants');

  await expect(titlesIn(otherTab, 'todo')).toHaveText(['Water the plants', 'Task 1']);
});

test('E2E-35 shows the last saved board in both tabs', async ({ page, context }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1)] }));
  const otherTab = await context.newPage();
  await otherTab.goto('/');

  await createTask(page, 'Water the plants');
  await expect(titlesIn(otherTab, 'todo')).toHaveCount(2);
  await deleteTask(otherTab, 'Task 1');

  for (const tab of [page, otherTab]) {
    await expect(titlesIn(tab, 'todo')).toHaveText(['Water the plants']);
    await tab.reload();
    await expect(titlesIn(tab, 'todo')).toHaveText(['Water the plants']);
  }
});
