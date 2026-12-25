import { expect, test } from 'vitest';

import { fakeStorage } from '@/test/fake-storage';

import { useThemeStore } from './theme-store';

const theme = () => useThemeStore.getState().theme;

test('UT-32 saves the chosen theme and opens it again', () => {
  const storage = fakeStorage();

  expect(useThemeStore.getState().chooseTheme('dark')).toEqual({ ok: true });
  expect(storage.entries.get('taskflow.theme')).toBe('"dark"');

  useThemeStore.setState({ theme: 'light' });
  useThemeStore.getState().openTheme();
  expect(theme()).toBe('dark');
});

test('UT-32 uses System when the saved choice is not a theme', () => {
  fakeStorage({ 'taskflow.theme': '"sepia"' });
  useThemeStore.setState({ theme: 'dark' });

  useThemeStore.getState().openTheme();

  expect(theme()).toBe('system');
});
