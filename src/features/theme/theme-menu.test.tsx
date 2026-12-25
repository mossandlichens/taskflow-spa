import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { buildBoard } from '@/test/builders';
import { renderApp } from '@/test/render-app';

test('CT-16 applies each theme and marks it as the current one', async () => {
  const user = renderApp(buildBoard());

  for (const { name, isDark } of [
    { name: 'Light', isDark: false },
    { name: 'Dark', isDark: true },
    { name: 'System', isDark: false },
  ]) {
    await user.click(screen.getByRole('button', { name: /^Theme:/ }));
    await user.click(await screen.findByRole('menuitemradio', { name }));
    expect(document.documentElement.classList.contains('dark')).toBe(isDark);

    await user.click(await screen.findByRole('button', { name: `Theme: ${name}` }));
    expect(await screen.findByRole('menuitemradio', { name })).toBeChecked();
    expect(screen.getAllByRole('menuitemradio', { checked: true })).toHaveLength(1);
    await user.keyboard('{Escape}');
  }
});
