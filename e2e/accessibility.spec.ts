import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { buildBoard, buildTask } from '@/test/builders';

import { columnOf, openBoard, openTask } from './support/app';
import { announcement, besideCard, dragTo, pickUp } from './support/dragging';

const board = buildBoard({
  todo: [
    buildTask(1, { description: 'Twice a week', priority: 'high', dueDate: '2026-06-09' }),
    buildTask(2, { description: 'Before noon', priority: 'low', dueDate: '2026-06-10' }),
  ],
  'in-progress': [
    buildTask(3, { description: 'Ask first', dueDate: '2026-06-12' }),
    buildTask(4, { description: 'Bring the keys', priority: 'low', dueDate: '2026-06-09' }),
  ],
});

/** Waits for the end of an animation, because a half-faded dialog has no final colours. */
async function expectNoProblems(page: Page, part?: string) {
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
  const builder = new AxeBuilder({ page });
  const { violations } = await (part ? builder.include(part) : builder).analyze();
  expect(violations).toEqual([]);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in the ${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test(`E2E-42 has no detectable problems on the main screens (${colorScheme})`, async ({
      page,
    }) => {
      await openBoard(page, board);
      await expect(columnOf(page, 'done')).toContainText('No tasks here yet');
      await expectNoProblems(page);

      await openTask(page, 'Task 1');
      await expectNoProblems(page);

      await page.getByLabel('Title').fill('');
      await page.getByRole('button', { name: 'Save changes' }).click();
      await expect(page.getByText('Enter a title.')).toBeVisible();
      await expectNoProblems(page);

      await page.getByRole('button', { name: 'Delete', exact: true }).click();
      await expect(page.getByRole('alertdialog')).toBeVisible();
      await expectNoProblems(page);
    });

    test(`E2E-43 keeps text readable under a held card (${colorScheme})`, async ({ page }) => {
      await openBoard(page, board);

      await pickUp(page, 'Task 1');
      await dragTo(page, await besideCard(page, 'Task 4', 'below'));
      await expect(announcement(page)).toHaveText('Task 1 moved to In Progress, position 3 of 3.');
      await expect(columnOf(page, 'in-progress')).toHaveAttribute('data-target', 'true');
      await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);

      const { violations, passes, incomplete } = await new AxeBuilder({ page })
        .include('[data-target]')
        .withRules(['color-contrast'])
        .analyze();
      expect(violations).toEqual([]);
      expect(incomplete).toEqual([]);
      const selectors = passes.flatMap(({ nodes }) => nodes.map(({ target }) => target.join()));
      const texts = await Promise.all(
        selectors.map((selector) => page.locator(selector).innerText()),
      );
      expect(texts).toEqual(
        expect.arrayContaining(['Ask first', 'Due Jun 12', 'Overdue, Jun 9', 'Bring the keys']),
      );

      await page.keyboard.press('Escape');
      await page.mouse.up();
    });
  });
}
