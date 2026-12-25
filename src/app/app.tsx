import { PlusIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/sonner';
import {
  Board,
  followOtherTabs,
  StorageMessages,
  type TaskDialog,
  TaskDialogs,
} from '@/features/board';
import { ThemeMenu, useApplyTheme, useThemeStore } from '@/features/theme';

export function App() {
  const [dialog, setDialog] = useState<TaskDialog>({ kind: 'closed' });
  const theme = useThemeStore((state) => state.theme);
  useApplyTheme();
  useEffect(() => followOtherTabs(), []);

  return (
    <>
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <h1 className="text-lg font-semibold tracking-tight">TaskFlow</h1>
        <div className="flex items-center gap-2">
          <ThemeMenu />
          <Button
            onClick={() => {
              setDialog({ kind: 'create' });
            }}
          >
            <PlusIcon aria-hidden data-icon="inline-start" />
            New task
          </Button>
        </div>
      </header>
      <main>
        <Board
          onOpenTask={(taskId) => {
            setDialog({ kind: 'edit', taskId });
          }}
        />
      </main>
      <TaskDialogs dialog={dialog} onChange={setDialog} />
      {/* The toaster comes first, so that it is listening when the first message is sent. */}
      <Toaster theme={theme} />
      <StorageMessages />
    </>
  );
}
