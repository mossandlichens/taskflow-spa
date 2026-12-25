import { expect, type Locator, test } from '@playwright/test';

import { buildBoard, buildTask } from '@/test/builders';

import { columnOf, openBoard, openTask, phone } from './support/app';

const board = buildBoard({
  todo: Array.from({ length: 5 }, (_, index) => buildTask(index + 1)),
  'in-progress': Array.from({ length: 5 }, (_, index) => buildTask(index + 11)),
  done: Array.from({ length: 5 }, (_, index) => buildTask(index + 21)),
});

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('This element is not on the page.');
  return box;
}

test('E2E-39 puts the columns side by side, or one below the other on a phone', async ({
  page,
}) => {
  await openBoard(page, board);
  const boxes = async () => ({
    todo: await boxOf(columnOf(page, 'todo')),
    inProgress: await boxOf(columnOf(page, 'in-progress')),
    done: await boxOf(columnOf(page, 'done')),
  });

  const wide = await boxes();
  expect(wide.inProgress.x).toBeGreaterThan(wide.todo.x + wide.todo.width);
  expect(wide.done.x).toBeGreaterThan(wide.inProgress.x + wide.inProgress.width);
  expect(wide.done.y).toBe(wide.todo.y);

  await page.setViewportSize(phone);
  const small = await boxes();
  expect(small.inProgress.y).toBeGreaterThan(small.todo.y + small.todo.height);
  expect(small.done.y).toBeGreaterThan(small.inProgress.y + small.inProgress.height);
  expect(small.done.x).toBe(small.todo.x);
});

test('E2E-40 fits a screen that is 320 px wide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const longWord = 'Rindfleischetikettierung'.repeat(4);
  await openBoard(
    page,
    buildBoard({
      todo: [buildTask(1, { title: longWord, description: longWord, dueDate: '2026-06-09' })],
      'in-progress': [buildTask(2)],
    }),
  );
  const expectToFit = async (part: Locator) => {
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(320);
    for (const button of await part.getByRole('button').all()) {
      await button.scrollIntoViewIfNeeded();
      await expect(button).toBeInViewport({ ratio: 1 });
      const box = await boxOf(button);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
    }
  };

  await expectToFit(page.locator('body'));
  await openTask(page, longWord);
  await expectToFit(page.getByRole('dialog', { name: 'Edit task' }));
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expectToFit(page.getByRole('alertdialog'));
});

test('E2E-41 jumps to each column on a phone', async ({ page }) => {
  await page.setViewportSize(phone);
  await openBoard(page, board);
  const buttons = page.getByRole('navigation', { name: 'Jump to column' });

  await columnOf(page, 'done').scrollIntoViewIfNeeded();
  for (const [status, name] of [
    ['in-progress', 'Go to In Progress, 5 tasks'],
    ['todo', 'Go to To Do, 5 tasks'],
    ['done', 'Go to Done, 5 tasks'],
  ] as const) {
    await expect(buttons).toBeInViewport({ ratio: 1 });
    await buttons.getByRole('button', { name }).click();
    const heading = columnOf(page, status).getByRole('heading', { level: 2 });
    await expect(heading).toBeInViewport({ ratio: 1 });
    // The column starts just below the buttons, unless the page ends first.
    await expect
      .poll(async () => {
        const gap = (await boxOf(heading)).y - (await boxOf(buttons)).y;
        const isAtEnd = await page.evaluate(
          () => window.innerHeight + window.scrollY >= document.body.scrollHeight - 1,
        );
        return isAtEnd || (gap > 50 && gap < 100);
      })
      .toBe(true);
  }
});
