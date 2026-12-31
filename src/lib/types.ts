export type Priority = 'URGENT' | 'HIGH' | 'NORMAL' | 'LOW';
export type Status = 'todo' | 'inprogress' | 'served';

export const PRIORITIES: Priority[] = ['URGENT', 'HIGH', 'NORMAL', 'LOW'];

export const PRIORITY_STYLES: Record<
  Priority,
  { text: string; bg: string; border: string; chip: string; dot: string }
> = {
  URGENT: {
    text: 'text-urgent',
    bg: 'bg-urgent-light',
    border: 'border-urgent/40',
    chip: 'bg-urgent text-white',
    dot: 'bg-urgent',
  },
  HIGH: {
    text: 'text-high',
    bg: 'bg-high-light',
    border: 'border-high/40',
    chip: 'bg-high text-white',
    dot: 'bg-high',
  },
  NORMAL: {
    text: 'text-normal',
    bg: 'bg-normal-light',
    border: 'border-normal/40',
    chip: 'bg-normal text-white',
    dot: 'bg-normal',
  },
  LOW: {
    text: 'text-low',
    bg: 'bg-low-light',
    border: 'border-low/40',
    chip: 'bg-low text-white',
    dot: 'bg-low',
  },
};

export interface Ticket {
  id: string;          // display id e.g. "TKT-104"
  num: number;         // numeric part, used to allocate the next id
  title: string;
  deadline: string;    // ISO datetime (local, seconds precision)
  priority: Priority;
  chef: string;
  notes?: string;
  status: Status;
  createdAt: number;   // epoch ms
}

export const STATUS_ORDER: Status[] = ['todo', 'inprogress', 'served'];

export const STATUS_META: Record<
  Status,
  { label: string; sub: string; accent: string; badge: string }
> = {
  todo: {
    label: 'To Do',
    sub: 'On the rail',
    accent: 'border-t-steel-500',
    badge: 'bg-steel-700 text-steel-100',
  },
  inprogress: {
    label: 'In Progress',
    sub: 'On the fire',
    accent: 'border-t-high',
    badge: 'bg-high text-white',
  },
  served: {
    label: 'Served',
    sub: 'Out the pass',
    accent: 'border-t-normal',
    badge: 'bg-normal text-white',
  },
};
