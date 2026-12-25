import { create } from 'zustand';

import { loadValue, type SaveResult, saveValue } from '@/lib/safe-storage';

import { type Theme, themeSchema } from './theme-schema';

// The script in index.html reads the same key before the page first draws.
const storageKey = 'taskflow.theme';

interface ThemeState {
  theme: Theme;
  openTheme: () => void;
  /** Applies the theme even when it cannot be saved, and says so in the result. */
  chooseTheme: (theme: Theme) => SaveResult;
}

export const useThemeStore = create<ThemeState>()((set) => ({
  theme: 'system',
  openTheme: () => {
    const loaded = loadValue(storageKey, (saved) => themeSchema.safeParse(saved).data);
    set({ theme: loaded.kind === 'loaded' ? loaded.value : 'system' });
  },
  chooseTheme: (theme) => {
    set({ theme });
    return saveValue(storageKey, theme);
  },
}));
