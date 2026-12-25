import { useEffect } from 'react';

import { useMediaQuery } from '@/lib/use-media-query';

import { useThemeStore } from './theme-store';

export function useIsDark(): boolean {
  const theme = useThemeStore((state) => state.theme);
  const deviceIsDark = useMediaQuery('(prefers-color-scheme: dark)');
  return theme === 'system' ? deviceIsDark : theme === 'dark';
}

/** Puts the theme on the page. The script in index.html does the same before the first draw. */
export function useApplyTheme(): void {
  const isDark = useIsDark();
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);
}
