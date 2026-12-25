import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('SETUP-02 opens the built app with no detectable accessibility problems', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: 'TaskFlow' })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});
