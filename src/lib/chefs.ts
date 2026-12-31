import { loadRaw, saveRaw } from './storage';

const KEY = 'orderup.chefs.v1';

export const DEFAULT_CHEFS = ['Aisha', 'Marco', 'Priya', 'Jordan'];

export function loadChefs(): string[] {
  const raw = loadRaw(KEY);
  if (!raw) return [...DEFAULT_CHEFS];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      const names = parsed.filter((x): x is string => typeof x === 'string' && x.trim().length > 0);
      if (names.length > 0) return names;
    }
  } catch {
    /* corrupted storage falls back to defaults */
  }
  return [...DEFAULT_CHEFS];
}

export function saveChefs(chefs: string[]): void {
  saveRaw(KEY, JSON.stringify(chefs));
}
