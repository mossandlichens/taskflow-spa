import { useEffect } from 'react';
import { toast } from 'sonner';

import { type OpenProblem, type SaveProblem, useBoardStore } from './board-store';

const openMessages = {
  damaged:
    'Your saved board could not be read, so the board is empty. A copy of the saved data is kept in this browser.',
  'damaged-without-backup':
    'Your saved board could not be read, so the board is empty. There was no room to keep a copy. The saved data stays in this browser until you change the board.',
} as const satisfies Record<Exclude<OpenProblem, 'none'>, string>;

const saveMessages = {
  full: 'Your changes are not being saved, because the storage of this browser is full.',
  blocked: 'Your changes are not being saved, because this browser blocks storage for this page.',
} as const satisfies Record<Exclude<SaveProblem, 'none'>, string>;

/** Shows a warning for as long as its text is given, or until the user closes it. */
function useWarning(id: string, text: string | undefined): void {
  useEffect(() => {
    if (text) toast.warning(text, { id, duration: Infinity, closeButton: true });
    else toast.dismiss(id);
  }, [id, text]);
}

/** Tells the user when something affects their data. */
export function StorageMessages() {
  const openProblem = useBoardStore((state) => state.openProblem);
  const saveProblem = useBoardStore((state) => state.saveProblem);
  useWarning('open-problem', openProblem === 'none' ? undefined : openMessages[openProblem]);
  useWarning('save-problem', saveProblem === 'none' ? undefined : saveMessages[saveProblem]);
  return null;
}
