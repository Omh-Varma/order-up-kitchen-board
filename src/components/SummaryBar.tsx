import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Flame, ListChecks, UserPlus, X } from 'lucide-react';

interface Props {
  total: number;
  pending: number;
  served: number;
  chefs: { name: string; total: number; served: number }[];
  activeChef: string | null;
  onChefFilter: (chef: string | null) => void;
  onAddChef: (name: string) => boolean;
}

export default function SummaryBar({ total, pending, served, chefs, activeChef, onChefFilter, onAddChef }: Props) {
  const pct = total === 0 ? 0 : Math.round((served / total) * 100);

  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const openAdd = () => {
    setAddOpen(true);
    setName('');
    setError(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Give the chef a name.');
      return;
    }
    if (chefs.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('That chef is already on the lineup.');
      return;
    }
    if (onAddChef(trimmed)) {
      setAddOpen(false);
      setName('');
      setError(null);
    } else {
      setError('That chef is already on the lineup.');
    }
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6" aria-label="Service summary">
      <div className="rounded-xl border border-steel-200 bg-white/80 p-4 shadow-ticket backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <ListChecks className="h-4 w-4 text-steel-500" />
              <span className="text-2xl font-extrabold tabular-nums text-steel-900">{total}</span>
              <span className="text-xs font-medium text-steel-500">total</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-high" />
              <span className="text-2xl font-extrabold tabular-nums text-high">{pending}</span>
              <span className="text-xs font-medium text-steel-500">on the fire</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-normal" />
              <span className="text-2xl font-extrabold tabular-nums text-normal">{served}</span>
              <span className="text-xs font-medium text-steel-500">served</span>
            </div>
          </div>

          <div className="flex min-w-[160px] flex-1 items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-steel-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-high via-amber-400 to-normal transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-mono text-sm font-bold tabular-nums text-steel-700">{pct}%</span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-steel-100 pt-3">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-steel-400">
            Chef Lineup
          </span>
          <button
            onClick={() => onChefFilter(null)}
            className={`press rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
              activeChef === null ? 'bg-steel-800 text-white' : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
            }`}
          >
            All
          </button>
          {chefs.map((c) => (
            <button
              key={c.name}
              onClick={() => onChefFilter(activeChef === c.name ? null : c.name)}
              className={`press flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                activeChef === c.name ? 'bg-steel-800 text-white' : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-steel-300 text-[9px] font-bold text-steel-800">
                {c.name.slice(0, 1).toUpperCase()}
              </span>
              {c.name}
              <span className="tabular-nums opacity-60">{c.served}/{c.total}</span>
              {activeChef === c.name && <X className="h-3 w-3" />}
            </button>
          ))}
          <button
            onClick={addOpen ? () => setAddOpen(false) : openAdd}
            className={`press flex items-center gap-1 rounded-full border border-dashed px-2.5 py-1 text-xs font-semibold transition-colors ${
              addOpen
                ? 'border-steel-800 bg-steel-800 text-white'
                : 'border-steel-300 text-steel-500 hover:border-steel-500 hover:text-steel-700'
            }`}
            aria-expanded={addOpen}
          >
            {addOpen ? <X className="h-3 w-3" /> : <UserPlus className="h-3 w-3" />}
            {addOpen ? 'Cancel' : 'Chef'}
          </button>
          {addOpen && (
            <div className="flex w-full items-start gap-2 sm:w-auto">
              <div className="flex-1">
                <input
                  ref={inputRef}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      submit();
                    } else if (e.key === 'Escape') {
                      setAddOpen(false);
                    }
                  }}
                  placeholder="New chef name…"
                  className={`w-full rounded-lg border bg-white px-3 py-1.5 text-sm outline-none transition-colors focus:border-steel-500 focus:ring-2 focus:ring-steel-300 sm:w-48 ${
                    error ? 'border-urgent' : 'border-steel-300'
                  }`}
                />
                {error && (
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-urgent">
                    <AlertCircle className="h-3 w-3" />
                    {error}
                  </p>
                )}
              </div>
              <button
                onClick={submit}
                className="press mt-0.5 flex items-center gap-1 rounded-lg bg-steel-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-steel-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
