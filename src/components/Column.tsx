import { Inbox, Plus } from 'lucide-react';
import type { Status, Ticket } from '../lib/types';
import { STATUS_META } from '../lib/types';
import TicketCard from './TicketCard';

interface Props {
  status: Status;
  tickets: Ticket[];
  now: number;
  draggingId: string | null;
  dropTarget: Status | null;
  onDragStart: (e: React.DragEvent, ticket: Ticket) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent, status: Status | null) => void;
  onDrop: (status: Status) => void;
  onEdit: (ticket: Ticket) => void;
  onDelete: (ticket: Ticket) => void;
  onMove: (ticket: Ticket, dir: 'back' | 'forward' | 'serve' | 'reopen') => void;
  onAddTo?: () => void;
  wittyEmpty: string;
}

export default function Column({
  status,
  tickets,
  now,
  draggingId,
  dropTarget,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  onEdit,
  onDelete,
  onMove,
  onAddTo,
  wittyEmpty,
}: Props) {
  const meta = STATUS_META[status];
  const isTarget = dropTarget === status && draggingId !== null;

  return (
    <section
      onDragOver={(e) => onDragOver(e, status)}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) onDragOver(e, null);
      }}
      onDrop={() => onDrop(status)}
      className={`flex min-h-0 flex-col rounded-xl border border-steel-200 bg-steel-50/60 transition-colors duration-200 ${
        isTarget ? 'bg-steel-100 ring-2 ring-dashed ring-steel-400' : ''
      }`}
    >
      <header className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold tracking-tight text-steel-800">{meta.label}</h2>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${meta.badge}`}
          >
            {tickets.length}
          </span>
        </div>
        {onAddTo && (
          <button
            onClick={onAddTo}
            className="press rounded-md p-1 text-steel-400 hover:bg-steel-200 hover:text-steel-700"
            aria-label={`Add ticket to ${meta.label}`}
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </header>
      <p className="px-4 pb-2 text-[11px] font-medium uppercase tracking-wider text-steel-400">
        {meta.sub}
      </p>

      <div className="rail-scroll flex min-h-[140px] flex-1 flex-col gap-3 overflow-y-auto px-3 pb-4">
        {tickets.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-steel-200 py-8 text-center">
            <Inbox className="h-5 w-5 text-steel-300" />
            <p className="max-w-[26ch] text-xs text-steel-400">{wittyEmpty}</p>
          </div>
        ) : (
          tickets.map((t) => (
            <TicketCard
              key={t.id}
              ticket={t}
              now={now}
              isDragging={draggingId === t.id}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onEdit={onEdit}
              onDelete={onDelete}
              onMove={onMove}
            />
          ))
        )}
      </div>
    </section>
  );
}
