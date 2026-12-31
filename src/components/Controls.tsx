import { ArrowDownWideNarrow, RotateCcw, Search, X } from 'lucide-react';
import type { Priority } from '../lib/types';
import { PRIORITIES, PRIORITY_STYLES } from '../lib/types';

export type SortKey = 'deadline' | 'priority' | 'newest';

interface Props {
  query: string;
  onQuery: (q: string) => void;
  searchRef: React.RefObject<HTMLInputElement>;
  activePriorities: Priority[];
  onTogglePriority: (p: Priority) => void;
  sort: SortKey;
  onSort: (s: SortKey) => void;
  onReset: () => void;
}

const SORT_LABELS: Record<SortKey, string> = {
  deadline: 'Deadline',
  priority: 'Priority',
  newest: 'Newest',
};

export default function Controls({
  query,
  onQuery,
  searchRef,
  activePriorities,
  onTogglePriority,
  sort,
  onSort,
  onReset,
}: Props) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-2 px-4 pt-4 sm:px-6">
      <div className="relative min-w-[200px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-400" />
        <input
          ref={searchRef}
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search orders, chefs, IDs, notes…  (press /)"
          className="w-full rounded-lg border border-steel-200 bg-white py-2 pl-9 pr-8 text-sm outline-none transition-colors focus:border-steel-500 focus:ring-2 focus:ring-steel-300"
        />
        {query && (
          <button
            onClick={() => onQuery('')}
            className="press absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-steel-400 hover:bg-steel-100 hover:text-steel-700"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 rounded-lg border border-steel-200 bg-white p-1">
        {PRIORITIES.map((p) => {
          const s = PRIORITY_STYLES[p];
          const active = activePriorities.includes(p);
          return (
            <button
              key={p}
              onClick={() => onTogglePriority(p)}
              className={`press rounded-md px-2 py-1 text-[11px] font-bold uppercase tracking-wide transition-all ${
                active ? `${s.chip}` : `${s.text} opacity-50 hover:opacity-90`
              }`}
              aria-pressed={active}
            >
              {p}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1 rounded-lg border border-steel-200 bg-white p-1">
        <ArrowDownWideNarrow className="ml-1 h-3.5 w-3.5 text-steel-400" />
        {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
          <button
            key={k}
            onClick={() => onSort(k)}
            className={`press rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
              sort === k ? 'bg-steel-800 text-white' : 'text-steel-500 hover:bg-steel-100'
            }`}
          >
            {SORT_LABELS[k]}
          </button>
        ))}
      </div>

      <button
        onClick={onReset}
        className="press flex items-center gap-1.5 rounded-lg border border-steel-200 bg-white px-3 py-2 text-xs font-semibold text-steel-600 hover:bg-steel-100"
        title="Reset board to the demo tickets"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset Demo
      </button>
    </div>
  );
}
