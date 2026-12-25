export type SaveResult = { ok: true } | { ok: false; reason: 'full' | 'blocked' };

export type LoadResult<Value> =
  | { kind: 'empty' }
  | { kind: 'loaded'; value: Value }
  | { kind: 'blocked' }
  | { kind: 'damaged'; backedUp: boolean };

function writeText(key: string, text: string): SaveResult {
  try {
    window.localStorage.setItem(key, text);
    return { ok: true };
  } catch (error) {
    const isFull = error instanceof DOMException && error.name === 'QuotaExceededError';
    return { ok: false, reason: isFull ? 'full' : 'blocked' };
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    // Text that is not JSON fails the caller's check, like any other damaged value.
    return undefined;
  }
}

/** Keeps a copy beside the original. An earlier copy with other content is never overwritten. */
function backUp(key: string, text: string): boolean {
  for (let number = 1; ; number += 1) {
    const backupKey = `${key}.backup-${number}`;
    const existing = window.localStorage.getItem(backupKey);
    if (existing === text) return true;
    if (existing === null) return writeText(backupKey, text).ok;
  }
}

/**
 * Reads a value and checks it. `check` returns `undefined` for anything it does not accept, and the
 * original text is then backed up.
 */
export function loadValue<Value>(
  key: string,
  check: (saved: unknown) => Value | undefined,
): LoadResult<Value> {
  try {
    const text = window.localStorage.getItem(key);
    if (text === null) return { kind: 'empty' };
    const value = check(parseJson(text));
    return value === undefined
      ? { kind: 'damaged', backedUp: backUp(key, text) }
      : { kind: 'loaded', value };
  } catch {
    return { kind: 'blocked' };
  }
}

export function saveValue(key: string, value: unknown): SaveResult {
  return writeText(key, JSON.stringify(value));
}

/** Calls back when another tab changes the value. Returns a function that stops listening. */
export function watchValue(key: string, onChange: () => void): () => void {
  const listener = (event: StorageEvent) => {
    // The key is null when the other tab cleared everything.
    if (event.key === key || event.key === null) onChange();
  };
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener('storage', listener);
  };
}
