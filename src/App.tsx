import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header';
import SummaryBar from './components/SummaryBar';
import Controls, { type SortKey } from './components/Controls';
import Column from './components/Column';
import TicketForm, { type TicketDraft } from './components/TicketForm';
import ParseChatModal from './components/ParseChatModal';
import Toast, { ShortcutHint, type ToastState } from './components/Toast';
import { loadRaw, saveRaw } from './lib/storage';
import { loadChefs, saveChefs } from './lib/chefs';
import { toLocalInputValue } from './lib/time';
import { nextTicketId, seedTickets } from './lib/seed';
import type { Priority, Status, Ticket } from './lib/types';
import { STATUS_META, STATUS_ORDER } from './lib/types';

const STORE_KEY = 'orderup.tickets.v1';
const EVENT_TARGET = Date.now() + 48 * 3600_000;

const EMPTY_WITTY: Record<Status, string[]> = {
  todo: [
    'The rail is bare. Either you are ahead of schedule or behind the gossip.',
    'No orders yet. The kitchen suspects peace. It will not last.',
  ],
  inprogress: [
    'Nothing on the fire. The smoke alarm feels useless.',
    'Flatline on the grill. Suspiciously calm in here.',
  ],
  served: [
    'Nothing served yet. The pass is hungry.',
    'Clean plates, zero glory. Go serve something.',
  ],
};

const PRIORITY_RANK: Record<Priority, number> = { URGENT: 0, HIGH: 1, NORMAL: 2, LOW: 3 };

function loadTickets(): Ticket[] {
  const raw = loadRaw(STORE_KEY);
  if (!raw) {
    const seeded = seedTickets();
    saveRaw(STORE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    const parsed = JSON.parse(raw) as Ticket[];
    if (!Array.isArray(parsed)) throw new Error('bad shape');
    return parsed.filter((t) => t && typeof t.id === 'string' && typeof t.title === 'string');
  } catch {
    return seedTickets();
  }
}

export default function App() {
  const [tickets, setTickets] = useState<Ticket[]>(loadTickets);
  const [chefs, setChefs] = useState<string[]>(loadChefs);
  const [now, setNow] = useState(Date.now());
  const [query, setQuery] = useState('');
  const [activePriorities, setActivePriorities] = useState<Priority[]>([]);
  const [activeChef, setActiveChef] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('deadline');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Ticket | null>(null);
  const [prefill, setPrefill] = useState<Partial<TicketDraft> | undefined>(undefined);
  const [chatOpen, setChatOpen] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<Status | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [mobileTab, setMobileTab] = useState<Status>('todo');
  const searchRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    saveRaw(STORE_KEY, JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    saveChefs(chefs);
  }, [chefs]);

  const showToast = useCallback((message: string, actionLabel?: string, onAction?: () => void) => {
    setToast({ id: Date.now(), message, actionLabel, onAction });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 5000);
  }, []);

  const chefStats = useMemo(() => {
    const counts = new Map<string, { total: number; served: number }>();
    for (const name of chefs) counts.set(name, { total: 0, served: 0 });
    for (const t of tickets) {
      const c = counts.get(t.chef) ?? { total: 0, served: 0 };
      c.total += 1;
      if (t.status === 'served') c.served += 1;
      counts.set(t.chef, c);
    }
    return [...counts.entries()]
      .map(([name, c]) => ({ name, ...c }))
      .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  }, [tickets, chefs]);

  const addChef = useCallback(
    (raw: string): boolean => {
      const name = raw.trim().replace(/\s+/g, ' ');
      if (!name) return false;
      let ok = true;
      setChefs((prev) => {
        const exists = prev.some((c) => c.toLowerCase() === name.toLowerCase());
        if (exists) {
          ok = false;
          return prev;
        }
        return [...prev, name];
      });
      return ok;
    },
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = tickets;
    if (activeChef) list = list.filter((t) => t.chef === activeChef);
    if (activePriorities.length > 0) list = list.filter((t) => activePriorities.includes(t.priority));
    if (q) {
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.chef.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          (t.notes ?? '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [tickets, query, activeChef, activePriorities]);

  const sorted = useMemo(() => {
    const cmp: Record<SortKey, (a: Ticket, b: Ticket) => number> = {
      deadline: (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
      priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
      newest: (a, b) => b.createdAt - a.createdAt,
    };
    return [...filtered].sort(cmp[sort]);
  }, [filtered, sort]);

  const byStatus = useMemo(() => {
    const map: Record<Status, Ticket[]> = { todo: [], inprogress: [], served: [] };
    for (const t of sorted) map[t.status].push(t);
    return map;
  }, [sorted]);

  const allocateId = useCallback(
    (list: Ticket[]) => {
      const { id, num } = nextTicketId(list);
      return { id, num };
    },
    []
  );

  const handleCreate = useCallback(
    (draft: TicketDraft) => {
      addChef(draft.chef);
      setTickets((prev) => {
        const { id, num } = allocateId(prev);
        const ticket: Ticket = {
          ...draft,
          id,
          num,
          status: 'todo',
          createdAt: Date.now(),
          notes: draft.notes || undefined,
        };
        return [...prev, ticket];
      });
      setFormOpen(false);
      setEditing(null);
      setPrefill(undefined);
      showToast(`Order fired — ${draft.title} is on the rail.`);
    },
    [allocateId, addChef, showToast]
  );

  const handleEdit = useCallback(
    (draft: TicketDraft) => {
      if (!editing) return;
      addChef(draft.chef);
      setTickets((prev) =>
        prev.map((t) =>
          t.id === editing.id ? { ...t, ...draft, notes: draft.notes || undefined } : t
        )
      );
      setFormOpen(false);
      setEditing(null);
      showToast(`Ticket ${editing.id} amended.`);
    },
    [editing, addChef, showToast]
  );

  const openNew = useCallback(() => {
    setEditing(null);
    setPrefill(undefined);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((t: Ticket) => {
    setEditing(t);
    setPrefill(undefined);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback(
    (t: Ticket) => {
      setTickets((prev) => prev.filter((x) => x.id !== t.id));
      showToast(`Scrapped ${t.id}. One less fire to fight.`, 'Undo', () =>
        setTickets((prev) => {
          if (prev.some((x) => x.id === t.id)) return prev;
          return [...prev, t];
        })
      );
    },
    [showToast]
  );

  const moveTicket = useCallback(
    (t: Ticket, dir: 'back' | 'forward' | 'serve' | 'reopen') => {
      const next: Status =
        dir === 'forward' ? 'inprogress' : dir === 'serve' ? 'served' : dir === 'reopen' ? 'inprogress' : 'todo';
      setTickets((prev) => prev.map((x) => (x.id === t.id ? { ...x, status: next } : x)));
      const verb =
        next === 'served'
          ? `Served ${t.id}. Ding!`
          : next === 'inprogress'
            ? `${t.id} is on the fire.`
            : `${t.id} sent back to the rail.`;
      showToast(verb, 'Undo', () =>
        setTickets((prev) => prev.map((x) => (x.id === t.id ? { ...x, status: t.status } : x)))
      );
    },
    [showToast]
  );

  const moveById = useCallback(
    (id: string, status: Status) => {
      setTickets((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
    },
    []
  );

  // Drag and drop
  const onDragStart = useCallback((e: React.DragEvent, t: Ticket) => {
    if (t.status === 'served') return;
    setDraggingId(t.id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', t.id);
  }, []);

  const onDragEnd = useCallback(() => {
    setDraggingId(null);
    setDropTarget(null);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent, status: Status | null) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (status !== null) setDropTarget(status);
  }, []);

  const onDrop = useCallback(
    (status: Status) => {
      if (draggingId) {
        const t = tickets.find((x) => x.id === draggingId);
        if (t && t.status !== status) {
          moveById(draggingId, status);
          const verb =
            status === 'served'
              ? `Served ${t.id}. Ding!`
              : status === 'inprogress'
                ? `${t.id} is on the fire.`
                : `${t.id} sent back to the rail.`;
          showToast(verb, 'Undo', () => moveById(t.id, t.status));
        }
      }
      setDraggingId(null);
      setDropTarget(null);
    },
    [draggingId, tickets, moveById, showToast]
  );

  // Chat parse approve
  const approveDrafts = useCallback(
    (drafts: TicketDraft[]) => {
      const safeDeadline = (raw: string): string => {
        const t = new Date(raw).getTime();
        return Number.isNaN(t) || !raw ? toLocalInputValue(new Date(Date.now() + 24 * 3600_000)) : raw;
      };
      setTickets((prev) => {
        const list = [...prev];
        drafts.forEach((d, i) => {
          const { id, num } = nextTicketId(list);
          list.push({
            ...d,
            id,
            num,
            deadline: safeDeadline(d.deadline),
            status: 'todo',
            createdAt: Date.now() + i,
            notes: d.notes || undefined,
          });
        });
        return list;
      });
      setChatOpen(false);
      showToast(`Approved ${drafts.length} ticket(s) onto the rail. The chat has been tamed.`);
    },
    [showToast]
  );

  const resetDemo = useCallback(() => {
    setTickets((prev) => {
      const fresh = seedTickets();
      showToast('Board reset. Fresh tickets, fresh chaos.', 'Undo', () => setTickets(prev));
      return fresh;
    });
  }, [showToast]);

  // Shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        openNew();
      } else if (e.key === '/') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openNew]);

  const totals = useMemo(
    () => ({
      total: tickets.length,
      pending: tickets.filter((t) => t.status !== 'served').length,
      served: tickets.filter((t) => t.status === 'served').length,
    }),
    [tickets]
  );

  const emptyIdx = useRef(0);
  const wittyFor = (status: Status) => {
    emptyIdx.current += 1;
    return EMPTY_WITTY[status][emptyIdx.current % 2];
  };

  return (
    <div className="min-h-screen bg-steel-100">
      <Header onParseChat={() => setChatOpen(true)} eventTarget={EVENT_TARGET} />

      <SummaryBar
        total={totals.total}
        pending={totals.pending}
        served={totals.served}
        chefs={chefStats}
        activeChef={activeChef}
        onChefFilter={setActiveChef}
        onAddChef={addChef}
      />

      <Controls
        query={query}
        onQuery={setQuery}
        searchRef={searchRef}
        activePriorities={activePriorities}
        onTogglePriority={(p) =>
          setActivePriorities((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))
        }
        sort={sort}
        onSort={setSort}
        onReset={resetDemo}
      />

      {/* Desktop board */}
      <main className="mx-auto hidden max-w-7xl gap-4 px-4 pb-10 pt-4 sm:px-6 lg:grid lg:grid-cols-3">
        {STATUS_ORDER.map((status) => (
          <Column
            key={status}
            status={status}
            tickets={byStatus[status]}
            now={now}
            draggingId={draggingId}
            dropTarget={dropTarget}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onEdit={openEdit}
            onDelete={handleDelete}
            onMove={moveTicket}
            onAddTo={status === 'todo' ? openNew : undefined}
            wittyEmpty={wittyFor(status)}
          />
        ))}
      </main>

      {/* Mobile board */}
      <main className="mx-auto max-w-7xl px-4 pb-10 pt-4 sm:px-6 lg:hidden">
        <div className="mb-3 flex gap-1 rounded-lg border border-steel-200 bg-white p-1">
          {STATUS_ORDER.map((s) => (
            <button
              key={s}
              onClick={() => setMobileTab(s)}
              className={`press flex-1 rounded-md px-2 py-1.5 text-xs font-bold transition-colors ${
                mobileTab === s ? 'bg-steel-800 text-white' : 'text-steel-500 hover:bg-steel-100'
              }`}
            >
              {STATUS_META[s].label}
              <span className="ml-1 tabular-nums opacity-60">{byStatus[s].length}</span>
            </button>
          ))}
        </div>
        <Column
          status={mobileTab}
          tickets={byStatus[mobileTab]}
          now={now}
          draggingId={null}
          dropTarget={null}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onDragOver={onDragOver}
          onDrop={onDrop}
          onEdit={openEdit}
          onDelete={handleDelete}
          onMove={moveTicket}
          onAddTo={mobileTab === 'todo' ? openNew : undefined}
          wittyEmpty={wittyFor(mobileTab)}
        />
      </main>

      {/* Floating add button (mobile) */}
      <button
        onClick={openNew}
        className="press fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-steel-900 text-2xl font-light text-amber-400 shadow-2xl ring-1 ring-steel-700 hover:bg-steel-800 lg:hidden"
        aria-label="New ticket"
      >
        +
      </button>

      <TicketForm
        open={formOpen}
        editing={editing}
        chefs={chefs}
        prefill={prefill}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
          setPrefill(undefined);
        }}
        onSubmit={editing ? handleEdit : handleCreate}
      />

      <ParseChatModal open={chatOpen} chefs={chefs} onClose={() => setChatOpen(false)} onApprove={approveDrafts} />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <ShortcutHint />
    </div>
  );
}
