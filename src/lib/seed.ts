import type { Ticket, Status, Priority } from './types';

function hoursFromNow(h: number): string {
  const d = new Date(Date.now() + h * 3600_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface SeedSpec {
  title: string;
  hours: number;
  priority: Priority;
  chef: string;
  notes?: string;
  status: Status;
}

const SEED: SeedSpec[] = [
  {
    title: 'Print 200 event posters at campus press',
    hours: -6,
    priority: 'URGENT',
    chef: 'Aisha',
    notes: 'Vendor needs final PDF by tonight. Use the v3 logo file.',
    status: 'todo',
  },
  {
    title: 'Confirm DJ sound check slot with union',
    hours: -2,
    priority: 'HIGH',
    chef: 'Marco',
    status: 'inprogress',
  },
  {
    title: 'Collect sponsor banner from print shop',
    hours: 9,
    priority: 'HIGH',
    chef: 'Priya',
    notes: 'Shop closes at 8pm. Bring the receipt.',
    status: 'todo',
  },
  {
    title: 'Build registration desk signage',
    hours: 19,
    priority: 'NORMAL',
    chef: 'Aisha',
    status: 'todo',
  },
  {
    title: 'Recruit 10 volunteers for gate duty',
    hours: 26,
    priority: 'URGENT',
    chef: 'Jordan',
    notes: 'Post in the club group chat, then DM the response form.',
    status: 'todo',
  },
  {
    title: 'Test projector + HDMI adapters in auditorium',
    hours: 33,
    priority: 'NORMAL',
    chef: 'Marco',
    status: 'inprogress',
  },
  {
    title: 'Submit final headcount to catering',
    hours: 40,
    priority: 'HIGH',
    chef: 'Priya',
    status: 'todo',
  },
  {
    title: 'Book transport for equipment crate',
    hours: 47,
    priority: 'LOW',
    chef: 'Jordan',
    status: 'served',
  },
];

export function seedTickets(): Ticket[] {
  let num = 100;
  return SEED.map((s, i) => ({
    id: `TKT-${++num}`,
    num,
    title: s.title,
    deadline: hoursFromNow(s.hours),
    priority: s.priority,
    chef: s.chef,
    notes: s.notes,
    status: s.status,
    createdAt: Date.now() - (SEED.length - i) * 60_000,
  }));
}

export function nextTicketId(tickets: Ticket[]): { id: string; num: number } {
  const max = tickets.reduce((m, t) => Math.max(m, t.num), 100);
  const num = max + 1;
  return { id: `TKT-${num}`, num };
}
