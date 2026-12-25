import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { buildTask, today } from '@/test/builders';

import { TaskCard } from './task-card';
import { type Task } from './task-schemas';

function renderCard(details: Partial<Task>) {
  const { unmount } = render(
    <TaskCard
      task={buildTask(1, details)}
      status="todo"
      today={today}
      look="resting"
      title="Task 1"
      handle={null}
    />,
  );
  return unmount;
}

test('CT-09 shows the priority and the due date of a card as text', () => {
  const removeOverdue = renderCard({ priority: 'high', dueDate: '2026-06-09' });
  expect(screen.getByText('High')).toBeVisible();
  expect(screen.getByText('Overdue, Jun 9')).toBeVisible();
  removeOverdue();

  const removeToday = renderCard({ priority: 'medium', dueDate: '2026-06-10' });
  expect(screen.getByText('Medium')).toBeVisible();
  expect(screen.getByText('Due today')).toBeVisible();
  removeToday();

  renderCard({ priority: 'low', dueDate: null });
  expect(screen.getByText('Low')).toBeVisible();
  expect(screen.queryByText(/Due|Overdue/)).not.toBeInTheDocument();
});
