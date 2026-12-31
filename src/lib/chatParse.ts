import type { Priority } from './types';

export interface ParsedLine {
  title: string;
  chef: string;
  priority: Priority;
  deadline: string; // local datetime value for <input type="datetime-local">
}

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

const WEEKDAYS: Record<string, number> = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
};

const MONTH_RE = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec';
const WEEKDAY_RE =
  'sun(?:day)?|mon(?:day)?|tues?(?:day)?|wed(?:nesday)?|thur?s(?:day)?|fri(?:day)?|sat(?:urday)?';

const DATE_RE = new RegExp(
  `\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?(${MONTH_RE})[a-z]*\\b` +
    `|\\b(${MONTH_RE})[a-z]*\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b` +
    `|\\b(${WEEKDAY_RE})\\b` +
    `|\\b(today|tonight|tomorrow|tmrw|tmr|day after tomorrow)\\b`,
  'i'
);

const TIME_RE =
  /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|\b(\d{1,2}):(\d{2})\b|\b(noon|midday|midnight)\b/i;

const PRIORITY_COMPOUND_RE = /\b(?:high|low|normal)\s+priority\b/gi;
const PRIORITY_WORD_RE = /\b(?:urgent|asap|important|critical|emergency)\b/gi;

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toLocalValue(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function explicitDate(now: Date, month: number, day: number): Date {
  const candidate = new Date(now.getFullYear(), month, day);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (candidate.getTime() < todayStart) {
    return new Date(now.getFullYear() + 1, month, day);
  }
  return candidate;
}

function extractDateTime(
  line: string,
  now: Date
): { date: Date; matched: string[] } | null {
  const dm = DATE_RE.exec(line);
  if (!dm) return null;

  const matched = [dm[0]];
  let base: Date;
  let defaultHour = 18;
  let weekdayToday = false;

  if (dm[1] !== undefined && dm[2] !== undefined) {
    base = explicitDate(now, MONTHS[dm[2].slice(0, 3)], parseInt(dm[1], 10));
  } else if (dm[3] !== undefined && dm[4] !== undefined) {
    base = explicitDate(now, MONTHS[dm[3].slice(0, 3)], parseInt(dm[4], 10));
  } else if (dm[5] !== undefined) {
    const target = WEEKDAYS[dm[5].slice(0, 3)];
    const daysAhead = (target - now.getDay() + 7) % 7;
    weekdayToday = daysAhead === 0;
    base = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead);
  } else {
    const rel = dm[6].toLowerCase();
    const dayOffset =
      rel === 'today' || rel === 'tonight' ? 0 : rel === 'day after tomorrow' ? 2 : 1;
    if (rel === 'tonight') defaultHour = 21;
    base = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
  }

  const tm = TIME_RE.exec(line);
  let hours: number;
  let minutes = 0;
  if (tm) {
    matched.push(tm[0]);
    if (tm[6]) {
      hours = tm[6].toLowerCase() === 'midnight' ? 0 : 12;
    } else if (tm[4] !== undefined && tm[5] !== undefined) {
      hours = parseInt(tm[4], 10);
      minutes = parseInt(tm[5], 10);
    } else {
      hours = parseInt(tm[1], 10);
      minutes = tm[2] ? parseInt(tm[2], 10) : 0;
      const ap = tm[3]?.toLowerCase();
      if (ap === 'pm' && hours < 12) hours += 12;
      else if (ap === 'am' && hours === 12) hours = 0;
    }
  } else {
    hours = defaultHour;
  }

  const date = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hours, minutes);
  if (weekdayToday && date.getTime() <= now.getTime()) {
    date.setDate(date.getDate() + 7);
  }
  return { date, matched };
}

function canonicalChef(raw: string, chefs: string[]): string {
  const name = raw.trim().replace(/\s+/g, ' ');
  const found = chefs.find((c) => c.toLowerCase() === name.toLowerCase());
  return found ?? name.charAt(0).toUpperCase() + name.slice(1);
}

function extractChef(line: string, chefs: string[]): { chef: string | null; rest: string } {
  const rest = line.trim();

  const colon = rest.match(/^\s*([A-Za-z][A-Za-z .'-]{0,24}?)\s*:\s*/);
  if (colon) {
    return { chef: canonicalChef(colon[1], chefs), rest: rest.slice(colon[0].length) };
  }

  const at = rest.match(/^\s*@(\w[\w .'-]{0,24})\s*/);
  if (at) {
    return { chef: canonicalChef(at[1], chefs), rest: rest.slice(at[0].length) };
  }

  for (const c of chefs) {
    const re = new RegExp(`\\b${escapeRe(c)}\\b`, 'i');
    const m = re.exec(rest);
    if (m) {
      return { chef: c, rest: rest.replace(m[0], ' ') };
    }
  }
  return { chef: null, rest };
}

function detectPriority(line: string): Priority {
  const l = line.toLowerCase();
  if (/(urgent|asap|!!|right now|immediately|emergency)/.test(l)) return 'URGENT';
  if (/(high|important|critical|please)/.test(l)) return 'HIGH';
  if (/\blow\b|whenever|eventually|\blol\b/.test(l)) return 'LOW';
  return 'NORMAL';
}

function buildTitle(rest: string, strip: string[]): string {
  let t = rest;
  for (const part of strip) {
    if (part) t = t.replace(new RegExp(escapeRe(part), 'i'), ' ');
  }
  t = t.replace(PRIORITY_COMPOUND_RE, ' ').replace(PRIORITY_WORD_RE, ' ');
  t = t.replace(/\?{2,}/g, ' ').replace(/!{2,}/g, '!');
  t = t.replace(/\s+/g, ' ').trim();
  t = t.replace(/[\s,]*\b(?:by|on|before|until|till|at)\s*$/i, '');
  t = t.replace(/^(?:by|on|before|until|till|at)\s+/i, '');
  t = t.replace(/\s+[-–—]\s*$/, '').replace(/^[-–—]\s*/, '');
  t = t.replace(/^[,\s]+|[,;\s]+$/g, '').trim();
  if (!t) return '';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function defaultDeadline(now: Date): string {
  return toLocalValue(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 18, 0));
}

export function parseLine(line: string, chefs: string[], now: Date = new Date()): ParsedLine {
  const { chef, rest } = extractChef(line, chefs);
  const dt = extractDateTime(line, now);
  const title = buildTitle(rest, dt ? dt.matched : []);

  return {
    title: title || rest.replace(/\s+/g, ' ').trim() || 'Untitled task',
    chef: chef ?? chefs[0] ?? 'Unassigned',
    priority: detectPriority(line),
    deadline: dt ? toLocalValue(dt.date) : defaultDeadline(now),
  };
}
