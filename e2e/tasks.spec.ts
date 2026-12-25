import { expect, type Locator, test } from '@playwright/test';

import { buildBoard, buildTask } from '@/test/builders';

import {
  boardKey,
  cardOf,
  choose,
  createTask,
  expectColumns,
  openBoard,
  openTask,
  putInStorage,
  saveDialog,
  setDay,
  titlesIn,
} from './support/app';

test('E2E-01 shows the sample tasks on the first visit', async ({ page }) => {
  await setDay(page);
  await page.goto('/');

  await expect(titlesIn(page, 'todo')).toHaveCount(5);
  await expect(titlesIn(page, 'in-progress')).toHaveCount(3);
  await expect(titlesIn(page, 'done')).toHaveCount(4);
  await expect(cardOf(page, 'Renew the staging SSL certificate')).toContainText('Due today');
});

test('E2E-02 creates a task with every field and keeps it', async ({ page }) => {
  await openBoard(page, buildBoard({ 'in-progress': [buildTask(1)] }));

  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByLabel('Title').fill('Water the plants');
  await page.getByLabel('Description').fill('Twice a week');
  await choose(page, 'Status', 'In Progress');
  await choose(page, 'Priority', 'High');
  await page.getByLabel('Due date', { exact: true }).fill('2026-06-15');
  await saveDialog(page, 'Add task');
  await page.reload();

  await expectColumns(page, { todo: [], 'in-progress': ['Water the plants', 'Task 1'], done: [] });
  const card = cardOf(page, 'Water the plants');
  await expect(card).toContainText('Twice a week');
  await expect(card).toContainText('High');
  await expect(card).toContainText('Due Jun 15');
});

test('E2E-03 creates the task after an error is corrected', async ({ page }) => {
  await openBoard(page, buildBoard());

  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByRole('button', { name: 'Add task' }).click();
  await expect(page.getByText('Enter a title.')).toBeVisible();

  await page.getByLabel('Title').fill('Water the plants');
  await expect(page.getByText('Enter a title.')).toBeHidden();
  await saveDialog(page, 'Add task');
  await expect(titlesIn(page, 'todo')).toHaveText(['Water the plants']);
});

test('E2E-04 edits a task in its place', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1), buildTask(2), buildTask(3)] }));

  await openTask(page, 'Task 2');
  await page.getByLabel('Title').fill('Water the plants');
  await page.getByLabel('Description').fill('Twice a week');
  await choose(page, 'Priority', 'Low');
  await page.getByLabel('Due date', { exact: true }).fill('2026-06-15');
  await saveDialog(page, 'Save changes');
  await page.reload();

  await expect(titlesIn(page, 'todo')).toHaveText(['Task 1', 'Water the plants', 'Task 3']);
  const card = cardOf(page, 'Water the plants');
  await expect(card).toContainText('Twice a week');
  await expect(card).toContainText('Low');
  await expect(card).toContainText('Due Jun 15');
});

test('E2E-05 moves a task without dragging', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1)], 'in-progress': [buildTask(2)] }));

  await openTask(page, 'Task 1');
  await choose(page, 'Status', 'In Progress');
  await saveDialog(page, 'Save changes');
  await page.reload();

  await expectColumns(page, { todo: [], 'in-progress': ['Task 1', 'Task 2'], done: [] });
});

test('E2E-06 deletes a task only after a yes', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1), buildTask(2), buildTask(3)] }));
  const question = page.getByRole('alertdialog', { name: 'Delete this task?' });

  await openTask(page, 'Task 2');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await question.getByRole('button', { name: 'Cancel' }).click();
  await expect(question).toHaveCount(0);
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(titlesIn(page, 'todo')).toHaveText(['Task 1', 'Task 2', 'Task 3']);

  await openTask(page, 'Task 2');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await question.getByRole('button', { name: 'Delete task' }).click();
  await expect(titlesIn(page, 'todo')).toHaveText(['Task 1', 'Task 3']);
  await page.reload();
  await expect(titlesIn(page, 'todo')).toHaveText(['Task 1', 'Task 3']);
});

test('E2E-07 creates, edits and deletes a task by keyboard', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1)] }));
  const focused = page.locator('*:focus-visible');
  const newTask = page.getByRole('button', { name: 'New task' });
  const pressUntilFocused = async (name: string) => {
    const button = page.getByRole('button', { name, exact: true });
    const isFocused = (locator: Locator) =>
      locator.evaluate((element) => element === document.activeElement);
    for (let presses = 0; presses < 20; presses += 1) {
      await page.keyboard.press('Tab');
      // The browser draws the focus of the calendar button inside a date field by itself.
      const dateField = page.locator('input[type=date]');
      const isOnDate = (await dateField.count()) > 0 && (await isFocused(dateField));
      if (!isOnDate) await expect(focused).toHaveCount(1);
      if (await isFocused(button)) return;
    }
    throw new Error(`Tab never reaches ${name}.`);
  };

  await expect(newTask).toBeVisible();
  await pressUntilFocused('New task');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Title')).toBeFocused();
  await page.keyboard.type('Water the plants');
  await page.keyboard.press('Enter');
  await expect(titlesIn(page, 'todo')).toHaveText(['Water the plants', 'Task 1']);
  await expect(newTask).toBeFocused();
  await expect(focused).toHaveCount(1);

  await pressUntilFocused('Water the plants');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Title')).toBeFocused();
  await page.keyboard.press('End');
  await page.keyboard.type(' today');
  await page.keyboard.press('Enter');
  await expect(titlesIn(page, 'todo')).toHaveText(['Water the plants today', 'Task 1']);
  await expect(
    page.getByRole('button', { name: 'Water the plants today', exact: true }),
  ).toBeFocused();
  await expect(focused).toHaveCount(1);

  for (const title of ['Water the plants today', 'Task 1']) {
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Title')).toHaveValue(title);
    await pressUntilFocused('Delete');
    await page.keyboard.press('Enter');
    const question = page.getByRole('alertdialog');
    await expect(question.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await pressUntilFocused('Delete task');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: title, exact: true })).toHaveCount(0);
    await expect(focused).toHaveCount(1);
  }
  await expect(page.getByRole('heading', { name: 'To Do' })).toBeFocused();
});

test('E2E-07 returns the focus to the card when an edit is cancelled', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1)] }));

  await page.getByRole('button', { name: 'Task 1', exact: true }).press('Enter');
  await expect(page.getByLabel('Title')).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(page.getByRole('button', { name: 'Task 1', exact: true })).toBeFocused();
  await createTask(page, 'Task 2');
  await expect(titlesIn(page, 'todo')).toHaveText(['Task 2', 'Task 1']);
});

test('E2E-07 keeps the focus in the form when a message had it', async ({ page }) => {
  await openBoard(page, buildBoard({ todo: [buildTask(1), buildTask(2)] }));
  await openTask(page, 'Task 1');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('button', { name: 'Delete task' }).click();
  const card = page.getByRole('button', { name: 'Task 2', exact: true });
  await expect(card).toBeFocused();
  const message = page.getByRole('listitem').filter({ hasText: 'Task deleted.' });
  await expect(message).toBeVisible();

  // A quick Tab can reach the message just before the form takes the focus.
  await message.evaluate((element) => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.click();
    element.focus();
  });

  await expect(page.getByLabel('Title')).toHaveValue('Task 2');
  await expect(page.getByLabel('Title')).toBeFocused();
});

test('E2E-07 leaves a lasting message with Tab, and returns the focus when it closes', async ({
  page,
}) => {
  await putInStorage(page.context(), { [boardKey]: 'damaged' });
  await page.goto('/');
  const lastFilter = page.getByRole('combobox', { name: /^Filter by due date/ });
  const close = page.getByRole('button', { name: 'Close toast' });
  await expect(close).toBeVisible();
  const goToMessage = async () => {
    await lastFilter.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
  };

  // The message is the last thing on the page. After it, Tab starts again at the top.
  await goToMessage();
  await page.keyboard.press('Tab');
  await expect(lastFilter).not.toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: /^Theme/ })).toBeFocused();

  await goToMessage();
  await page.keyboard.press('Enter');
  await expect(close).toHaveCount(0);
  await expect(lastFilter).toBeFocused();
});
