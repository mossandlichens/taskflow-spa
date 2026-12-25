import { expect, test } from 'vitest';

import { fakeStorage } from '@/test/fake-storage';

import { loadValue, saveValue } from './safe-storage';

const acceptText = (saved: unknown) => (typeof saved === 'string' ? saved : undefined);

test('UT-27 says whether storage is full or blocked, and does not crash', () => {
  const storage = fakeStorage();
  expect(saveValue('key', 'value')).toEqual({ ok: true });

  storage.failWith('full');
  expect(saveValue('key', 'other')).toEqual({ ok: false, reason: 'full' });
  expect(loadValue('key', acceptText)).toEqual({ kind: 'loaded', value: 'value' });

  storage.failWith('blocked');
  expect(saveValue('key', 'other')).toEqual({ ok: false, reason: 'blocked' });
  expect(loadValue('key', acceptText)).toEqual({ kind: 'blocked' });
});

test('UT-25 keeps every damaged value once, and says when no copy fits', () => {
  const storage = fakeStorage({ key: '1' });

  expect(loadValue('key', acceptText)).toEqual({ kind: 'damaged', backedUp: true });
  expect(loadValue('key', acceptText)).toEqual({ kind: 'damaged', backedUp: true });
  storage.entries.set('key', '2');
  loadValue('key', acceptText);
  expect([...storage.entries]).toEqual([
    ['key', '2'],
    ['key.backup-1', '1'],
    ['key.backup-2', '2'],
  ]);

  storage.entries.set('key', '3');
  storage.failWith('full');
  expect(loadValue('key', acceptText)).toEqual({ kind: 'damaged', backedUp: false });
  expect(storage.entries.get('key')).toBe('3');
});
