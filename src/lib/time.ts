export interface RelTime {
  text: string;
  overdue: boolean;
  soon: boolean; // within 3h
}

export function relTime(deadline: string, now: number = Date.now()): RelTime {
  const diff = new Date(deadline).getTime() - now;
  if (Number.isNaN(diff)) {
    return { text: 'no deadline set', overdue: false, soon: false };
  }
  const abs = Math.abs(diff);
  const h = Math.floor(abs / 3600_000);
  const m = Math.floor((abs % 3600_000) / 60_000);

  const span = h >= 1 ? `${h}h` : `${Math.max(m, 1)}m`;
  if (diff < 0) {
    return { text: `${span} overdue`, overdue: true, soon: true };
  }
  return { text: `in ${span}`, overdue: false, soon: diff < 3 * 3600_000 };
}

export function fmtDeadline(deadline: string): string {
  const d = new Date(deadline);
  if (Number.isNaN(d.getTime())) return 'No deadline';
  return d.toLocaleString(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function countdown(target: number, now: number): string {
  const diff = Math.max(0, target - now);
  const h = Math.floor(diff / 3600_000);
  const m = Math.floor((diff % 3600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
