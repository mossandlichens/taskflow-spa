import { screen, waitFor } from '@testing-library/react';
import { expect, test } from 'vitest';

import { buildBoard, buildTask } from '@/test/builders';
import { choose, renderApp, titlesIn } from '@/test/render-app';

import { noFilters } from './filter-schemas';
import { useFilterStore } from './filter-store';

const searchBox = () => screen.getByRole('searchbox', { name: 'Search tasks' });

test('CT-10 changes the board with each letter of a search', async () => {
  const user = renderApp(
    buildBoard({
      todo: [buildTask(1, { title: 'Water the plants' }), buildTask(2, { title: 'Wash the car' })],
    }),
  );

  await user.type(searchBox(), 'WA');
  expect(titlesIn('todo')).toEqual(['Water the plants', 'Wash the car']);

  await user.type(searchBox(), 't');
  expect(titlesIn('todo')).toEqual(['Water the plants']);
  expect(screen.getByText('1 of 2 tasks')).toBeVisible();
});

test('CT-11 sets both filters with only the keyboard', async () => {
  const user = renderApp(buildBoard());

  await user.tab();
  while (document.activeElement !== searchBox()) await user.tab();

  await user.tab();
  await user.keyboard('{Enter}');
  await screen.findByRole('option', { name: 'High' });
  await user.keyboard('{ArrowDown}{Enter}');
  const priority = await screen.findByRole('combobox', { name: 'Filter by priority: High' });
  expect(priority).toHaveTextContent('High');
  await waitFor(() => {
    expect(priority).toHaveFocus();
  });

  await user.tab();
  await user.keyboard('{Enter}');
  await screen.findByRole('option', { name: 'Overdue' });
  await user.keyboard('{ArrowDown}{Enter}');
  expect(
    await screen.findByRole('combobox', { name: 'Filter by due date: Overdue' }),
  ).toHaveTextContent('Overdue');
});

test('CT-12 clears the search and both filters with one button', async () => {
  const user = renderApp(buildBoard({ todo: [buildTask(1)] }));
  await user.type(searchBox(), 'nothing like this');
  await choose(user, /Filter by priority/, 'High');
  await choose(user, /Filter by due date/, 'No due date');
  expect(screen.getByText('No matching tasks')).toBeVisible();

  await user.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(useFilterStore.getState().filters).toEqual(noFilters);
  expect(searchBox()).toHaveValue('');
  expect(searchBox()).toHaveFocus();
  expect(screen.getByRole('combobox', { name: 'Filter by priority: Any priority' })).toBeVisible();
  expect(screen.getByRole('combobox', { name: 'Filter by due date: Any due date' })).toBeVisible();
  expect(titlesIn('todo')).toEqual(['Task 1']);
});
