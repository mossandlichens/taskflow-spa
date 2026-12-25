import { useRef } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useFilterStore, whatHides } from '@/features/filters';
import {
  DeleteTaskDialog,
  findNeighbour,
  findStatus,
  type TaskDetails,
  TaskForm,
  type TaskId,
} from '@/features/tasks';
import { useToday } from '@/lib/use-today';

import { useBoardStore } from './board-store';
import { findFocusTarget } from './element-ids';

export type TaskDialog =
  | { kind: 'closed' }
  | { kind: 'create' }
  | { kind: 'edit'; taskId: TaskId }
  /** The question is shown on top of the edit form, which keeps what was typed. */
  | { kind: 'confirm-delete'; taskId: TaskId };

const newTask: TaskDetails = {
  title: '',
  description: '',
  priority: 'medium',
  dueDate: null,
  status: 'todo',
};

interface TaskDialogsProps {
  dialog: TaskDialog;
  onChange: (dialog: TaskDialog) => void;
}

export function TaskDialogs({ dialog, onChange }: TaskDialogsProps) {
  const board = useBoardStore((state) => state.board);
  const createTask = useBoardStore((state) => state.createTask);
  const editTask = useBoardStore((state) => state.editTask);
  const deleteTask = useBoardStore((state) => state.deleteTask);
  const filters = useFilterStore((state) => state.filters);
  const clearFilters = useFilterStore((state) => state.clearFilters);
  const today = useToday();
  // Where the focus goes when what opened the dialog may be gone. Otherwise it goes back there.
  const focusTarget = useRef<() => HTMLElement | null>(null);

  const findFocus = () => focusTarget.current?.() ?? true;

  const taskId =
    dialog.kind === 'edit' || dialog.kind === 'confirm-delete' ? dialog.taskId : undefined;
  const task = taskId && board.tasks[taskId];
  const status = taskId && findStatus(board, taskId);
  // Another tab may have deleted the task that is open here.
  const isOpen = dialog.kind === 'create' || task !== undefined;

  const close = (findTarget: (() => HTMLElement | null) | null = null) => {
    focusTarget.current = findTarget;
    onChange({ kind: 'closed' });
  };

  const save = (details: TaskDetails) => {
    if (taskId) {
      editTask(taskId, details);
      close(() => findFocusTarget(taskId, details.status));
    } else {
      createTask(details);
      close();
    }
    const hiddenBy = whatHides(details, details.status, filters, today);
    if (hiddenBy !== 'nothing') {
      const verb = hiddenBy === 'search' ? 'is' : 'are';
      toast.info(`Task saved. Your ${hiddenBy} ${verb} hiding it.`, {
        duration: 10_000,
        action: { label: 'Clear filters', onClick: clearFilters },
      });
    }
  };

  const remove = () => {
    if (!taskId || !status) return;
    const shownIds = board.columns[status].filter((id) => {
      const other = board.tasks[id];
      return other && whatHides(other, status, filters, today) === 'nothing';
    });
    const neighbour = findNeighbour(shownIds, taskId);
    deleteTask(taskId);
    toast.success('Task deleted.');
    close(() => findFocusTarget(neighbour, status));
  };

  return (
    <Dialog
      open={isOpen}
      disablePointerDismissal
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      {isOpen && (
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto" finalFocus={findFocus}>
          <DialogHeader>
            <DialogTitle>{task ? 'Edit task' : 'New task'}</DialogTitle>
          </DialogHeader>
          <TaskForm
            key={taskId ?? 'new'}
            initial={task && status ? { ...task, status } : newTask}
            saveLabel={task ? 'Save changes' : 'Add task'}
            onSave={save}
          >
            {taskId && (
              <Button
                variant="destructive"
                className="sm:mr-auto"
                onClick={() => {
                  onChange({ kind: 'confirm-delete', taskId });
                }}
              >
                Delete
              </Button>
            )}
          </TaskForm>
          {task && taskId && (
            <DeleteTaskDialog
              title={task.title}
              open={dialog.kind === 'confirm-delete'}
              onCancel={() => {
                onChange({ kind: 'edit', taskId });
              }}
              onDelete={remove}
              // Both dialogs close after a delete, so both have to agree.
              findFocus={findFocus}
            />
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
