import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { buildBoard, buildTask } from '@/test/builders';

import { columnOf, openBoard, openTask, phone } from './support/app';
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

/** Half-way through an animation, neither the colours nor the sizes are final. */
async function waitForAnimations(page: Page) {
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
}

async function expectNoProblems(page: Page, part?: string) {
  await waitForAnimations(page);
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

    test(`E2E-42 keeps text readable under the pointer (${colorScheme})`, async ({ page }) => {
      await openBoard(page, board);
      await page.getByRole('button', { name: 'Task 4', exact: true }).hover();
      await expectNoProblems(page);
      await page.getByRole('button', { name: 'Task 2', exact: true }).hover();
      await expectNoProblems(page);
    });

    test(`E2E-43 keeps text readable under a held card (${colorScheme})`, async ({ page }) => {
      await openBoard(page, board);

      await pickUp(page, 'Task 1');
      await dragTo(page, await besideCard(page, 'Task 4', 'below'));
      await expect(announcement(page)).toHaveText('Task 1 moved to In Progress, position 3 of 3.');
      await expect(columnOf(page, 'in-progress')).toHaveAttribute('data-target', 'true');
      await waitForAnimations(page);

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

test('E2E-42 never covers the focused control with the column buttons', async ({ page }) => {
  await page.setViewportSize(phone);
  await openBoard(
    page,
    buildBoard({ todo: Array.from({ length: 12 }, (_, index) => buildTask(index + 1)) }),
  );
  await page.getByRole('button', { name: 'Move Task 12' }).focus();

  const hidden: string[] = [];
  const first = page.getByRole('button', { name: 'Task 1', exact: true });
  while (!(await first.evaluate((button) => button === document.activeElement))) {
    await page.keyboard.press('Shift+Tab');
    const name = await page.evaluate(() => {
      const focused = document.activeElement;
      const bar = document.querySelector('nav');
      if (!focused || !bar || bar.contains(focused)) return 'not a card';
      const isHidden = focused.getBoundingClientRect().top < bar.getBoundingClientRect().bottom;
      return isHidden && (focused.getAttribute('aria-label') ?? focused.textContent);
    });
    if (name) hidden.push(name);
  }
  expect(hidden).toEqual([]);
});

for (const width of [320, 1280]) {
  test(`E2E-42 loses no text when the user widens its spacing (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openBoard(page, board);
    // The values of WCAG 1.4.12.
    await page.addStyleTag({
      content: `* {
        line-height: 1.5 !important;
        letter-spacing: 0.12em !important;
        word-spacing: 0.16em !important;
      }`,
    });
    await waitForAnimations(page);

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    for (const name of [/^Filter by priority/, /^Filter by due date/]) {
      const label = page.getByRole('combobox', { name }).locator('[data-slot=select-value]');
      const cutOff = await label.evaluate((element) => element.scrollWidth - element.clientWidth);
      expect(cutOff).toBeLessThanOrEqual(0);
    }
  });
}
