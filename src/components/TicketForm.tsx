import { useEffect, useRef, useState } from 'react';
import { ChefHat, CalendarClock, X } from 'lucide-react';
import type { Priority, Ticket } from '../lib/types';
import { PRIORITIES, PRIORITY_STYLES } from '../lib/types';
import { toLocalInputValue } from '../lib/time';

export interface TicketDraft {
  title: string;
  deadline: string;
  priority: Priority;
  chef: string;
  notes: string;
}

interface Props {
  open: boolean;
  editing: Ticket | null;
  chefs: string[];
  prefill?: Partial<TicketDraft>;
  onClose: () => void;
  onSubmit: (draft: TicketDraft) => void;
}

const QUICK_DEADLINES: { label: string; hours: number }[] = [
  { label: 'Tonight', hours: 6 },
  { label: '12h', hours: 12 },
  { label: '24h', hours: 24 },
  { label: '48h', hours: 48 },
];

export default function TicketForm({ open, editing, chefs, prefill, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<Priority>('NORMAL');
  const [chef, setChef] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ title?: string; deadline?: string; chef?: string }>({});
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editing) {
      setTitle(editing.title);
      setDeadline(toLocalInputValue(new Date(editing.deadline)));
      setPriority(editing.priority);
      setChef(editing.chef);
      setNotes(editing.notes ?? '');
    } else {
      setTitle(prefill?.title ?? '');
      setDeadline(prefill?.deadline ?? '');
      setPriority(prefill?.priority ?? 'NORMAL');
      setChef(prefill?.chef ?? chefs[0] ?? '');
      setNotes(prefill?.notes ?? '');
      requestAnimationFrame(() => titleRef.current?.focus());
    }
  }, [open, editing, prefill, chefs]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const validate = (): boolean => {
    const next: typeof errors = {};
    if (!title.trim()) next.title = 'Every order needs a name.';
    else if (title.trim().length < 4) next.title = 'Give the order at least 4 characters.';
    if (!deadline) next.deadline = 'Pick a pickup time.';
    else if (new Date(deadline).getTime() < Date.now() - 60_000 && !editing)
      next.deadline = 'That time already passed.';
    if (!chef.trim()) next.chef = 'Who is cooking this?';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      title: title.trim(),
      deadline,
      priority,
      chef: chef.trim(),
      notes: notes.trim(),
    });
  };

  const applyQuick = (hours: number) => {
    setDeadline(toLocalInputValue(new Date(Date.now() + hours * 3600_000)));
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={editing ? 'Edit ticket' : 'New ticket'}>
      <div className="absolute inset-0 bg-steel-950/60 animate-fade-in" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in-right flex-col bg-steel-50 shadow-2xl">
        <header className="flex items-center justify-between bg-steel-900 px-5 py-4">
          <div>
            <p className="font-mono text-[11px] text-steel-400">
              {editing ? `EDITING ${editing.id}` : 'NEW ORDER'}
            </p>
            <h2 className="text-base font-bold text-steel-50">{editing ? 'Amend the order' : 'Fire a new order'}</h2>
          </div>
          <button
            onClick={onClose}
            className="press rounded-md p-1.5 text-steel-300 hover:bg-steel-800 hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={submit} className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          <div>
            <label htmlFor="tk-title" className="mb-1 block text-xs font-semibold text-steel-700">
              Order title
            </label>
            <input
              id="tk-title"
              ref={titleRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Print 200 posters"
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-steel-500 focus:ring-2 focus:ring-steel-300 ${
                errors.title ? 'border-urgent' : 'border-steel-200'
              }`}
            />
            {errors.title && <p className="mt-1 text-xs font-medium text-urgent">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="tk-deadline" className="mb-1 flex items-center gap-1 text-xs font-semibold text-steel-700">
              <CalendarClock className="h-3.5 w-3.5" /> Deadline
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK_DEADLINES.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => applyQuick(q.hours)}
                  className="press rounded-full bg-steel-100 px-2.5 py-1 text-[11px] font-semibold text-steel-600 hover:bg-steel-200"
                >
                  {q.label}
                </button>
              ))}
            </div>
            <input
              id="tk-deadline"
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-steel-500 focus:ring-2 focus:ring-steel-300 ${
                errors.deadline ? 'border-urgent' : 'border-steel-200'
              }`}
            />
            {errors.deadline && <p className="mt-1 text-xs font-medium text-urgent">{errors.deadline}</p>}
          </div>

          <div>
            <span className="mb-1 block text-xs font-semibold text-steel-700">Priority stamp</span>
            <div className="grid grid-cols-4 gap-1.5">
              {PRIORITIES.map((p) => {
                const s = PRIORITY_STYLES[p];
                const active = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`press rounded-md border py-1.5 text-[11px] font-bold uppercase tracking-wide transition-all ${
                      active ? `${s.chip} border-transparent shadow-sm` : `${s.text} ${s.bg} ${s.border} opacity-60 hover:opacity-100`
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-1 flex items-center gap-1 text-xs font-semibold text-steel-700">
              <ChefHat className="h-3.5 w-3.5" /> Chef on duty
            </span>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {chefs.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setChef(c)}
                  className={`press flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition-all ${
                    chef === c
                      ? 'border-steel-800 bg-steel-800 text-white'
                      : 'border-steel-200 bg-white text-steel-600 hover:border-steel-400'
                  }`}
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-steel-300 text-[9px] font-bold text-steel-800">
                    {c.slice(0, 1).toUpperCase()}
                  </span>
                  {c}
                </button>
              ))}
            </div>
            <input
              value={chef}
              onChange={(e) => setChef(e.target.value)}
              placeholder="Or type a new name…"
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-steel-500 focus:ring-2 focus:ring-steel-300 ${
                errors.chef ? 'border-urgent' : 'border-steel-200'
              }`}
            />
            {errors.chef && <p className="mt-1 text-xs font-medium text-urgent">{errors.chef}</p>}
          </div>

          <div>
            <label htmlFor="tk-notes" className="mb-1 block text-xs font-semibold text-steel-700">
              Notes <span className="font-normal text-steel-400">(optional)</span>
            </label>
            <textarea
              id="tk-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Special instructions for the pass…"
              className="w-full resize-none rounded-lg border border-steel-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-steel-500 focus:ring-2 focus:ring-steel-300"
            />
          </div>

          <div className="mt-auto flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="press flex-1 rounded-lg border border-steel-200 bg-white py-2.5 text-sm font-semibold text-steel-700 hover:bg-steel-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="press flex-1 rounded-lg bg-steel-900 py-2.5 text-sm font-bold text-white hover:bg-steel-800"
            >
              {editing ? 'Save changes' : 'Fire order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
