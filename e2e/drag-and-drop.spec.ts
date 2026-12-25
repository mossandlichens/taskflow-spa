import { expect, test } from '@playwright/test';

import { buildBoard, buildTask } from '@/test/builders';

import { choose, columnOf, expectColumns, openBoard, phone, titlesIn } from './support/app';
import {
  announcement,
  besideCard,
  centreOf,
  centreOfColumn,
  dragTo,
  drop,
  handleOf,
  pickUp,
  swipe,
} from './support/dragging';

const smallBoard = buildBoard({
  todo: [buildTask(1), buildTask(2), buildTask(3)],
  'in-progress': [buildTask(4), buildTask(5)],
});
const smallColumns = {
  todo: ['Task 1', 'Task 2', 'Task 3'],
  'in-progress': ['Task 4', 'Task 5'],
  done: [],
};

test('E2E-11 drags a card to another column with a mouse', async ({ page }) => {
  await openBoard(page, smallBoard);

  await pickUp(page, 'Task 1');
  await dragTo(page, await besideCard(page, 'Task 5', 'above'));
  await expect(announcement(page)).toHaveText('Task 1 moved to In Progress, position 2 of 3.');
  await drop(page, 'Task 1');
  await expect(titlesIn(page, 'in-progress')).toHaveText(['Task 4', 'Task 1', 'Task 5']);
  await page.reload();

  await expectColumns(page, {
    todo: ['Task 2', 'Task 3'],
    'in-progress': ['Task 4', 'Task 1', 'Task 5'],
    done: [],
  });
});

test('E2E-12 drops a card into an empty column', async ({ page }) => {
  await openBoard(page, smallBoard);

  await pickUp(page, 'Task 2');
  await dragTo(page, await centreOfColumn(page, 'done'));
  await expect(announcement(page)).toHaveText('Task 2 moved to Done, position 1 of 1.');
  await drop(page, 'Task 2');

  await expectColumns(page, {
    todo: ['Task 1', 'Task 3'],
    'in-progress': ['Task 4', 'Task 5'],
    done: ['Task 2'],
  });
});

test('E2E-13 changes nothing when a drag is given up', async ({ page }) => {
  await openBoard(page, smallBoard);

  await pickUp(page, 'Task 1');
  await dragTo(page, await centreOfColumn(page, 'done'));
  await dragTo(page, await centreOf(page.getByRole('heading', { name: 'TaskFlow' })));
  await expect(announcement(page)).toHaveText('Task 1 is not over a column.');
  await page.mouse.up();
  await expect(announcement(page)).toHaveText('Move cancelled. Task 1 is back where it was.');
  await expectColumns(page, smallColumns);

  await pickUp(page, 'Task 2');
  await dragTo(page, await centreOfColumn(page, 'done'));
  await page.keyboard.press('Escape');
  await expect(announcement(page)).toHaveText('Move cancelled. Task 2 is back where it was.');
  await page.mouse.up();
  await expectColumns(page, smallColumns);
  await page.reload();
  await expectColumns(page, smallColumns);
});

test('E2E-14 scrolls the page while a card is held near an edge', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 500 });
  await openBoard(
    page,
    buildBoard({ todo: Array.from({ length: 15 }, (_, index) => buildTask(index + 1)) }),
  );
  const scrollTop = () => page.evaluate(() => window.scrollY);

  await pickUp(page, 'Task 1');
  await dragTo(page, { x: 200, y: 490 });
  await expect.poll(scrollTop).toBeGreaterThan(200);

  await dragTo(page, { x: 200, y: 10 });
  await expect.poll(scrollTop).toBe(0);
  await page.keyboard.press('Escape');
  await page.mouse.up();
});

test('E2E-15 reorders a column and keeps the new order', async ({ page }) => {
  await openBoard(page, smallBoard);

  await pickUp(page, 'Task 1');
  await dragTo(page, await centreOf(handleOf(page, 'Task 3')));
  await expect(announcement(page)).toHaveText('Task 1 moved to To Do, position 3 of 3.');
  await drop(page, 'Task 1');
  await expect(titlesIn(page, 'todo')).toHaveText(['Task 2', 'Task 3', 'Task 1']);
  await page.reload();

  await expect(titlesIn(page, 'todo')).toHaveText(['Task 2', 'Task 3', 'Task 1']);
});

test('E2E-16 moves a card by keyboard and announces each step', async ({ page }) => {
  await openBoard(page, smallBoard);

  await handleOf(page, 'Task 2').focus();
  await page.keyboard.press('Space');
  await expect(announcement(page)).toHaveText('Picked up Task 2 in To Do, position 2 of 3.');
  await page.keyboard.press('ArrowRight');
  await expect(announcement(page)).toHaveText('Task 2 moved to In Progress, position 2 of 3.');
  await page.keyboard.press('ArrowDown');
  await expect(announcement(page)).toHaveText('Task 2 moved to In Progress, position 3 of 3.');
  await page.keyboard.press('ArrowRight');
  await expect(announcement(page)).toHaveText('Task 2 moved to Done, position 1 of 1.');
  await page.keyboard.press('ArrowLeft');
  await expect(announcement(page)).toHaveText('Task 2 moved to In Progress, position 1 of 3.');
  await page.keyboard.press('ArrowDown');
  await expect(announcement(page)).toHaveText('Task 2 moved to In Progress, position 2 of 3.');
  await page.keyboard.press('Space');
  await expect(announcement(page)).toHaveText('Task 2 dropped in In Progress, position 2 of 3.');

  await expectColumns(page, {
    todo: ['Task 1', 'Task 3'],
    'in-progress': ['Task 4', 'Task 2', 'Task 5'],
    done: [],
  });
  await expect(handleOf(page, 'Task 2')).toBeFocused();
  await expect(page.locator('*:focus-visible')).toHaveCount(1);
});

test('E2E-17 puts a card back when a move by keyboard is cancelled', async ({ page }) => {
  await openBoard(page, smallBoard);

  await handleOf(page, 'Task 2').focus();
  await page.keyboard.press('Space');
  await expect(announcement(page)).toContainText('Picked up Task 2');
  await page.keyboard.press('ArrowRight');
  await expect(announcement(page)).toContainText('moved to In Progress');
  await page.keyboard.press('Escape');

  await expect(announcement(page)).toHaveText('Move cancelled. Task 2 is back where it was.');
  await expectColumns(page, smallColumns);
  await expect(handleOf(page, 'Task 2')).toBeFocused();
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: phone });

  test('E2E-18 drags a card by its handle', async ({ page }) => {
    await openBoard(page, buildBoard({ todo: [buildTask(1)], 'in-progress': [buildTask(2)] }));

    const from = await centreOf(handleOf(page, 'Task 1'));
    await swipe(page, from, await besideCard(page, 'Task 2', 'above'));
    await expect(titlesIn(page, 'todo')).toHaveCount(0);
    await page.reload();

    await expectColumns(page, { todo: [], 'in-progress': ['Task 1', 'Task 2'], done: [] });
  });

  test('E2E-19 scrolls, and moves no card, when a card is swiped', async ({ page }) => {
    await openBoard(page, smallBoard);

    const from = await centreOf(page.getByRole('heading', { name: 'Task 3' }));
    await swipe(page, from, { x: from.x, y: from.y - 300 });

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await expectColumns(page, smallColumns);
  });
});

test('E2E-20 keeps the order of hidden cards', async ({ page }) => {
  await openBoard(
    page,
    buildBoard({
      todo: [buildTask(4, { priority: 'high' })],
      done: [
        buildTask(1, { priority: 'high' }),
        buildTask(2, { priority: 'low' }),
        buildTask(3, { priority: 'high' }),
      ],
    }),
  );
  await choose(page, /Filter by priority/, 'High');
  await expect(titlesIn(page, 'done')).toHaveText(['Task 1', 'Task 3']);

  await pickUp(page, 'Task 4');
  await dragTo(page, await besideCard(page, 'Task 3', 'above'));
  await expect(announcement(page)).toHaveText('Task 4 moved to Done, position 2 of 3.');
  await drop(page, 'Task 4');
  await expect(titlesIn(page, 'done')).toHaveText(['Task 1', 'Task 4', 'Task 3']);
  await page.getByRole('button', { name: 'Clear filters' }).click();

  await expect(titlesIn(page, 'done')).toHaveText(['Task 1', 'Task 2', 'Task 4', 'Task 3']);
});

test('E2E-21 drops a card without a slide when the device asks for less motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openBoard(page, smallBoard);
  const slides = () =>
    page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(
            ({ effect }) =>
              effect instanceof KeyframeEffect &&
              effect.getKeyframes().some((frame) => 'transform' in frame),
          ).length,
    );

  await pickUp(page, 'Task 1');
  await dragTo(page, await centreOf(handleOf(page, 'Task 2')));
  await expect(announcement(page)).toHaveText('Task 1 moved to To Do, position 2 of 3.');
  expect(await slides()).toBe(0);
  await dragTo(page, await centreOfColumn(page, 'done'));
  await expect(announcement(page)).toHaveText('Task 1 moved to Done, position 1 of 1.');
  await page.mouse.up();

  await expect(titlesIn(page, 'done')).toHaveText(['Task 1']);
  expect(await slides()).toBe(0);
  await expect(columnOf(page, 'done')).not.toHaveAttribute('data-target');
});
