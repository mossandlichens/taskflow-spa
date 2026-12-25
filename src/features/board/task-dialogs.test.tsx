import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';

import { buildBoard, buildTask } from '@/test/builders';
import { choose, renderApp, titlesIn } from '@/test/render-app';

import { useBoardStore } from './board-store';

const titleField = () => screen.getByRole('textbox', { name: 'Title' });
const button = (name: string) => screen.getByRole('button', { name });

test('CT-01 explains that a title is needed and saves nothing', async () => {
  const user = renderApp(buildBoard());

  await user.click(button('New task'));
  await user.click(button('Add task'));

  expect(titleField()).toBeInvalid();
  expect(titleField()).toHaveAccessibleDescription('Enter a title.');
  expect(titleField()).toHaveFocus();
  expect(screen.getByRole('dialog', { name: 'New task' })).toBeVisible();
  expect(useBoardStore.getState().board.tasks).toEqual({});

  await user.type(titleField(), '   ');
  await user.click(button('Add task'));
  expect(titleField()).toHaveAccessibleDescription('Enter a title.');
});

test('CT-02 explains how long a title may be and saves nothing', async () => {
  const user = renderApp(buildBoard());

  await user.click(button('New task'));
  await user.click(titleField());
  await user.paste('a'.repeat(121));
  await user.click(button('Add task'));

  expect(titleField()).toHaveAccessibleDescription('Use 120 characters or fewer. This has 121.');
  expect(useBoardStore.getState().board.tasks).toEqual({});

  await user.type(titleField(), '{Backspace}');
  expect(titleField()).toBeValid();
});

test('CT-03 creates a task from only a title', async () => {
  const user = renderApp(buildBoard());

  await user.click(button('New task'));
  await user.type(titleField(), 'Water the plants{Enter}');

  await waitFor(() => {
    expect(titlesIn('todo')).toEqual(['Water the plants']);
  });
  expect(Object.values(useBoardStore.getState().board.tasks)).toMatchObject([
    { title: 'Water the plants', description: '', priority: 'medium', dueDate: null },
  ]);
});

test('CT-04 keeps both dialogs open when the user clicks outside', async () => {
  const user = renderApp(buildBoard({ todo: [buildTask(1, { title: 'Water the plants' })] }));
  const clickOutside = async () => {
    await user.pointer({ keys: '[MouseLeft]', target: document.body });
  };

  await user.click(button('New task'));
  await user.type(titleField(), 'Call the bank');
  await clickOutside();
  expect(titleField()).toHaveValue('Call the bank');
  await user.click(button('Cancel'));

  await user.click(await screen.findByRole('button', { name: 'Water the plants' }));
  await user.type(titleField(), ' today');
  await clickOutside();
  expect(titleField()).toHaveValue('Water the plants today');
});

test('CT-05 starts from the current values and saves a new title', async () => {
  const task = buildTask(1, {
    title: 'Water the plants',
    description: 'Twice a week',
    priority: 'high',
    dueDate: '2026-06-12',
  });
  const user = renderApp(buildBoard({ 'in-progress': [task] }));

  await user.click(button('Water the plants'));
  expect(titleField()).toHaveValue('Water the plants');
  expect(screen.getByLabelText('Description')).toHaveValue('Twice a week');
  expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent('In Progress');
  expect(screen.getByRole('combobox', { name: 'Priority' })).toHaveTextContent('High');
  expect(screen.getByLabelText('Due date')).toHaveValue('2026-06-12');

  await user.clear(titleField());
  await user.type(titleField(), 'Water the garden');
  await user.click(button('Save changes'));

  await waitFor(() => {
    expect(titlesIn('in-progress')).toEqual(['Water the garden']);
  });
  expect(useBoardStore.getState().board.tasks[task.id]).toMatchObject({
    title: 'Water the garden',
    description: 'Twice a week',
    priority: 'high',
    dueDate: '2026-06-12',
  });
});

test('CT-06 moves a task by its status', async () => {
  const user = renderApp(buildBoard({ todo: [buildTask(1)], done: [buildTask(2)] }));

  await user.click(button('Task 1'));
  await choose(user, 'Status', 'Done');
  await user.click(button('Save changes'));

  await waitFor(() => {
    expect(titlesIn('done')).toEqual(['Task 1', 'Task 2']);
  });
  expect(titlesIn('todo')).toEqual([]);
});

test('CT-07 keeps the task and what was typed when a delete is cancelled', async () => {
  const user = renderApp(buildBoard({ todo: [buildTask(1)] }));

  await user.click(button('Task 1'));
  await user.type(titleField(), ' is changed');
  await user.click(button('Delete'));
  const question = await screen.findByRole('alertdialog', { name: 'Delete this task?' });
  await user.click(within(question).getByRole('button', { name: 'Cancel' }));

  await waitFor(() => {
    expect(question).not.toBeInTheDocument();
  });
  expect(titleField()).toHaveValue('Task 1 is changed');
  await user.click(button('Cancel'));
  await waitFor(() => {
    expect(titlesIn('todo')).toEqual(['Task 1']);
  });
});

test('CT-08 deletes a task only after the user confirms', async () => {
  const user = renderApp(buildBoard({ todo: [buildTask(1), buildTask(2), buildTask(3)] }));

  await user.click(button('Task 2'));
  await user.click(button('Delete'));
  expect(await screen.findByText('“Task 2” will be deleted for good.')).toBeVisible();
  expect(Object.keys(useBoardStore.getState().board.tasks)).toHaveLength(3);

  await user.click(button('Delete task'));
  await waitFor(() => {
    expect(titlesIn('todo')).toEqual(['Task 1', 'Task 3']);
  });
  await waitFor(() => {
    expect(button('Task 3')).toHaveFocus();
  });
});

test('CT-13 says that the filters hide a new task, and announces it', async () => {
  const user = renderApp(buildBoard({ todo: [buildTask(1, { priority: 'high' })] }));
  await choose(user, /Filter by priority/, 'High');

  await user.click(button('New task'));
  await user.type(titleField(), 'Water the plants{Enter}');

  const message = await screen.findByText('Task saved. Your filters are hiding it.');
  expect(message.closest('[aria-live="polite"]')).toBeInTheDocument();
  expect(titlesIn('todo')).toEqual(['Task 1']);

  // The toolbar has a button with the same name.
  const toast = message.closest('li');
  if (!toast) throw new Error('The message is not in a list.');
  await user.click(within(toast).getByRole('button', { name: 'Clear filters' }));
  expect(titlesIn('todo')).toEqual(['Water the plants', 'Task 1']);
});

test('CT-14 says that the filters hide an edited task', async () => {
  const user = renderApp(buildBoard({ todo: [buildTask(1, { priority: 'high' })] }));
  await choose(user, /Filter by priority/, 'High');

  await user.click(button('Task 1'));
  await choose(user, 'Priority', 'Low');
  await user.click(button('Save changes'));

  expect(await screen.findByText('Task saved. Your filters are hiding it.')).toBeInTheDocument();
  expect(Object.values(useBoardStore.getState().board.tasks)).toMatchObject([{ priority: 'low' }]);
});

test('CT-15 shows no message when the saved task is visible', async () => {
  const user = renderApp(buildBoard({ todo: [buildTask(1, { priority: 'high' })] }));
  await choose(user, /Filter by priority/, 'High');

  await user.click(button('New task'));
  await user.type(titleField(), 'Water the plants');
  await choose(user, 'Priority', 'High');
  await user.click(button('Add task'));

  await waitFor(() => {
    expect(titlesIn('todo')).toEqual(['Water the plants', 'Task 1']);
  });
  expect(screen.queryByText(/Task saved/)).not.toBeInTheDocument();
});
