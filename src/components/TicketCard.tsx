import { AlarmClock, ChefHat, Clock, MessageSquareText, Pencil, Trash2 } from 'lucide-react';
import type { Ticket } from '../lib/types';
import { PRIORITY_STYLES } from '../lib/types';
import { relTime, fmtDeadline } from '../lib/time';

interface Props {
  ticket: Ticket;
  now: number;
  onDragStart: (e: React.DragEvent, ticket: Ticket) => void;
  onDragEnd: () => void;
  isDragging: boolean;
  onEdit: (ticket: Ticket) => void;
  onDelete: (ticket: Ticket) => void;
  onMove: (ticket: Ticket, dir: 'back' | 'forward' | 'serve' | 'reopen') => void;
  dimmed?: boolean;
}

export default function TicketCard({
  ticket,
  now,
  onDragStart,
  onDragEnd,
  isDragging,
  onEdit,
  onDelete,
  onMove,
  dimmed,
}: Props) {
  const rel = relTime(ticket.deadline, now);
  const styles = PRIORITY_STYLES[ticket.priority];
  const overdue = rel.overdue && ticket.status !== 'served';
  const draggable = ticket.status !== 'served';

  const moveButtons: { label: string; dir: 'back' | 'forward' | 'serve' | 'reopen'; primary?: boolean }[] =
    ticket.status === 'todo'
      ? [{ label: 'Start →', dir: 'forward', primary: true }]
      : ticket.status === 'inprogress'
        ? [
            { label: '← Move Back', dir: 'back' },
            { label: 'Serve ✓', dir: 'serve', primary: true },
          ]
        : [{ label: '↩ Send Back', dir: 'reopen' }];

  return (
    <article
      draggable={draggable}
      onDragStart={(e) => onDragStart(e, ticket)}
      onDragEnd={onDragEnd}
      className={`ticket-edge receipt-lines group relative cursor-grab rounded-lg border border-newsprint-edge bg-newsprint p-4 pb-5 shadow-ticket transition-all duration-200
        hover:-translate-y-0.5 hover:shadow-lift active:cursor-grabbing
        ${isDragging ? 'opacity-40 rotate-2 scale-[0.98] shadow-drag' : ''}
        ${dimmed ? 'opacity-50 saturate-[0.6]' : ''}
        ${overdue ? 'ring-1 ring-urgent/30' : ''}`}
      aria-label={`${ticket.priority} ticket ${ticket.id}: ${ticket.title}`}
    >
      {/* tilt stub like a clipped receipt corner */}
      <div className="absolute right-0 top-0 h-6 w-6 overflow-hidden">
        <div className="absolute -right-3 -top-3 h-6 w-6 rotate-45 bg-newsprint-edge/70" />
      </div>

      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-[11px] font-bold tracking-wide text-steel-500">
          #{ticket.id}
        </span>
        <span
          className={`stamp inline-block px-1.5 py-0.5 text-[9px] leading-none ${styles.text}`}
          style={{ animation: 'none' }}
        >
          {ticket.priority}
        </span>
      </div>

      <h3 className="mt-2 text-sm font-semibold leading-snug text-steel-900">{ticket.title}</h3>

      {overdue && (
        <span className="stamp stamp-in mt-2 inline-block bg-transparent px-2 py-1 text-[11px] text-urgent">
          OVERDUE
        </span>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
            overdue ? 'bg-urgent-light text-urgent' : rel.soon ? 'bg-high-light text-high' : 'bg-steel-100 text-steel-600'
          }`}
        >
          {overdue ? <AlarmClock className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
          {fmtDeadline(ticket.deadline)} · {rel.text}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-steel-100 px-2 py-0.5 font-medium text-steel-700">
          <ChefHat className="h-3 w-3" />
          {ticket.chef}
        </span>
      </div>

      {ticket.notes && (
        <p className="mt-2 flex items-start gap-1.5 border-t border-dashed border-newsprint-edge pt-2 text-xs italic leading-relaxed text-steel-500">
          <MessageSquareText className="mt-0.5 h-3 w-3 shrink-0" />
          {ticket.notes}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100 max-md:opacity-100">
        <div className="flex gap-1.5">
          {moveButtons.map((b) => (
            <button
              key={b.dir}
              onClick={() => onMove(ticket, b.dir)}
              className={`press rounded-md px-2 py-1 text-[11px] font-semibold ${
                b.primary
                  ? 'bg-normal text-white hover:bg-normal/90'
                  : 'bg-steel-100 text-steel-700 hover:bg-steel-200'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(ticket)}
            className="press rounded-md p-1.5 text-steel-500 hover:bg-steel-100 hover:text-steel-800"
            aria-label={`Edit ${ticket.id}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onDelete(ticket)}
            className="press rounded-md p-1.5 text-steel-500 hover:bg-urgent-light hover:text-urgent"
            aria-label={`Delete ${ticket.id}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
