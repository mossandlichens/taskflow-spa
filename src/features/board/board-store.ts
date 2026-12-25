import { create } from 'zustand';

import {
  type Board,
  createSampleBoard,
  createTask,
  createTaskId,
  deleteTask,
  editTask,
  emptyBoard,
  moveTask,
  type Place,
  type Status,
  type TaskDetails,
  type TaskId,
} from '@/features/tasks';
import { toCalendarDay } from '@/lib/dates';
import { loadValue, saveValue, watchValue } from '@/lib/safe-storage';

import { readSavedBoard, toSavedBoard } from './saved-board-rules';

const storageKey = 'taskflow.board';

/** What went wrong when the board was opened. */
export type OpenProblem = 'none' | 'damaged' | 'damaged-without-backup';
/** Why the latest change is not saved. */
export type SaveProblem = 'none' | 'full' | 'blocked';

interface BoardState {
  board: Board;
  openProblem: OpenProblem;
  saveProblem: SaveProblem;
  openBoard: () => void;
  createTask: (details: TaskDetails) => TaskId;
  editTask: (taskId: TaskId, details: TaskDetails) => void;
  moveTask: (taskId: TaskId, target: { status: Status; place: Place }) => void;
  deleteTask: (taskId: TaskId) => void;
}

type OpenedBoard = Pick<BoardState, 'board' | 'openProblem' | 'saveProblem'>;

function open(): OpenedBoard {
  const loaded = loadValue(storageKey, (saved) => readSavedBoard(saved));
  const now = new Date();
  // Sample tasks are not saved until the first change, so an unused board always looks current.
  const samples = () => createSampleBoard(toCalendarDay(now), now.toISOString());
  switch (loaded.kind) {
    case 'loaded':
      return { board: loaded.value, openProblem: 'none', saveProblem: 'none' };
    case 'empty':
      return { board: samples(), openProblem: 'none', saveProblem: 'none' };
    case 'blocked':
      return { board: samples(), openProblem: 'none', saveProblem: 'blocked' };
    case 'damaged':
      return {
        board: emptyBoard,
        openProblem: loaded.backedUp ? 'damaged' : 'damaged-without-backup',
        saveProblem: 'none',
      };
  }
}

export const useBoardStore = create<BoardState>()((set, get) => {
  // The change stays on screen even when it cannot be saved.
  const change = (rule: (board: Board) => Board) => {
    const board = rule(get().board);
    const saved = saveValue(storageKey, toSavedBoard(board));
    set({ board, saveProblem: saved.ok ? 'none' : saved.reason });
  };

  return {
    board: emptyBoard,
    openProblem: 'none',
    saveProblem: 'none',
    openBoard: () => {
      set(open());
    },
    createTask: (details) => {
      const id = createTaskId();
      change((board) => createTask(board, details, { id, now: new Date().toISOString() }));
      return id;
    },
    editTask: (taskId, details) => {
      change((board) => editTask(board, taskId, details, new Date().toISOString()));
    },
    moveTask: (taskId, target) => {
      change((board) => moveTask(board, taskId, target));
    },
    deleteTask: (taskId) => {
      change((board) => deleteTask(board, taskId));
    },
  };
});

/** Shows what another tab saved. Returns a function that stops listening. */
export function followOtherTabs(): () => void {
  return watchValue(storageKey, () => {
    useBoardStore.getState().openBoard();
  });
}
