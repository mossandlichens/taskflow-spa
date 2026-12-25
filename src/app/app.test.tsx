import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { App } from '@/app/app';

test('SETUP-01 shows the name of the app', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: 'TaskFlow' })).toBeVisible();
});
