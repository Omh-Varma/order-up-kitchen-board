const memoryStore = new Map<string, string>();
let storageOk: boolean | null = null;

function probe(): boolean {
  if (storageOk !== null) return storageOk;
  try {
    const k = '__orderup_probe__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    storageOk = true;
  } catch {
    storageOk = false;
  }
  return storageOk;
}

export function loadRaw(key: string): string | null {
  if (probe()) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  return memoryStore.get(key) ?? null;
}

export function saveRaw(key: string, value: string): void {
  if (probe()) {
    try {
      window.localStorage.setItem(key, value);
      return;
    } catch {
      /* fall through to memory */
    }
  }
  memoryStore.set(key, value);
}
