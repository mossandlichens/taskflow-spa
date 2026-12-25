import { expect, test } from '@playwright/test';

import { buildBoard, buildTask } from '@/test/builders';

import { cardOf, choose, openBoard, openTask, saveDialog, setDay, titlesIn } from './support/app';

test('E2E-08 shows how urgent a task is until it is done', async ({ page }) => {
  await openBoard(
    page,
    buildBoard({
      todo: [
        buildTask(1, { title: 'Yesterday', dueDate: '2026-06-09', priority: 'high' }),
        buildTask(2, { title: 'Today', dueDate: '2026-06-10' }),
        buildTask(3, { title: 'Tomorrow', dueDate: '2026-06-11', priority: 'low' }),
      ],
    }),
  );

  await expect(cardOf(page, 'Yesterday')).toContainText('Overdue, Jun 9');
  await expect(cardOf(page, 'Yesterday')).toContainText('High');
  await expect(cardOf(page, 'Today')).toContainText('Due today');
  await expect(cardOf(page, 'Tomorrow')).toContainText('Due Jun 11');

  await openTask(page, 'Yesterday');
  await choose(page, 'Status', 'Done');
  await saveDialog(page, 'Save changes');
  await expect(titlesIn(page, 'done')).toHaveText(['Yesterday']);
  await expect(cardOf(page, 'Yesterday')).toContainText('Due Jun 9');
  await expect(cardOf(page, 'Yesterday')).not.toContainText('Overdue');
});

test('E2E-09 changes Due today to Overdue on the next day', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1, { dueDate: '2026-06-10' })] }));
  await expect(cardOf(page, 'Task 1')).toContainText('Due today');

  await setDay(page, '2026-06-11');
  await page.reload();
  await expect(cardOf(page, 'Task 1')).toContainText('Overdue, Jun 10');
});

test('E2E-09 catches up when a page stayed open past midnight', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1, { dueDate: '2026-06-10' })] }));
  await expect(cardOf(page, 'Task 1')).toContainText('Due today');

  await setDay(page, '2026-06-11');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(cardOf(page, 'Task 1')).toContainText('Overdue, Jun 10');
});

test('E2E-10 filters by due date', async ({ page }) => {
  await openBoard(
    page,
    buildBoard({
      todo: [
        buildTask(1, { title: 'Yesterday', dueDate: '2026-06-09' }),
        buildTask(2, { title: 'Today', dueDate: '2026-06-10' }),
        buildTask(3, { title: 'In 6 days', dueDate: '2026-06-16' }),
        buildTask(4, { title: 'In 7 days', dueDate: '2026-06-17' }),
        buildTask(5, { title: 'No date' }),
      ],
      done: [buildTask(6, { title: 'Yesterday, done', dueDate: '2026-06-09' })],
    }),
  );
  const cards = page.getByRole('heading', { level: 3 });

  await choose(page, /Filter by due date/, 'Overdue');
  await expect(cards).toHaveText(['Yesterday']);
  await choose(page, /Filter by due date/, 'Next 7 days');
  await expect(cards).toHaveText(['Today', 'In 6 days']);
  await choose(page, /Filter by due date/, 'No due date');
  await expect(cards).toHaveText(['No date']);
});
