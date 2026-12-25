import { expect, test } from '@playwright/test';

import { putInStorage } from './support/app';

const darkClass = /\bdark\b/;

test.use({ colorScheme: 'light' });

test('E2E-36 keeps the chosen theme after a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Theme: System' }).click();
  await page.getByRole('menuitemradio', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveClass(darkClass);

  await page.reload();
  await expect(page.locator('html')).toHaveClass(darkClass);
  await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible();
});

test('E2E-37 follows the device until a theme is chosen', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Theme: System' })).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(darkClass);

  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveClass(darkClass);
});

test('E2E-38 is dark before the page first draws', async ({ page }) => {
  await putInStorage(page.context(), { 'taskflow.theme': '"dark"' });
  // The app never loads here, so only the script in the page can have set the theme.
  await page.route('**/*.js', (route) => route.abort());
  await page.goto('/');

  await expect(page.locator('#root')).toBeEmpty();
  await expect(page.locator('html')).toHaveClass(darkClass);
  // Nothing before the script can draw: the head holds no content, and the body comes after it.
  const isInHead = await page.evaluate(
    () => document.head.querySelector('script:not([src])') !== null,
  );
  expect(isInHead).toBe(true);
});
