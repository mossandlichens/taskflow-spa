import { onTestFinished, vi } from 'vitest';

type Failure = 'none' | 'full' | 'blocked';

interface FakeStorage {
  /** Everything that was saved, by key. */
  entries: Map<string, string>;
  failWith: (failure: Failure) => void;
}

function check(failure: Failure): void {
  switch (failure) {
    case 'none':
      return;
    case 'full':
      throw new DOMException('Made-up failure', 'QuotaExceededError');
    case 'blocked':
      throw new DOMException('Made-up failure', 'SecurityError');
  }
}

/** Replaces the browser's storage for one test. It can be full or blocked. */
export function fakeStorage(saved: Record<string, string> = {}): FakeStorage {
  const entries = new Map(Object.entries(saved));
  let failure: Failure = 'none';
  const original: unknown = Reflect.get(window, 'localStorage');
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => {
      // Full storage can still be read.
      check(failure === 'full' ? 'none' : failure);
      return entries.get(key) ?? null;
    },
    setItem: (key: string, text: string) => {
      check(failure);
      entries.set(key, text);
    },
  });
  onTestFinished(() => {
    vi.stubGlobal('localStorage', original);
  });
  return {
    entries,
    failWith: (next) => {
      failure = next;
    },
  };
}
