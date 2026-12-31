import { useEffect, useState } from 'react';
import { ChefHat, Megaphone } from 'lucide-react';
import WeatherStrip from './WeatherStrip';
import { countdown } from '../lib/time';

interface Props {
  onParseChat: () => void;
  eventTarget: number;
}

const PHRASES = [
  '48 hours to doors. Deep breaths.',
  'The pass is hot. Keep moving.',
  'Two days out. Every ticket counts.',
  'Yes, the banners are printed. Probably.',
];

export default function Header({ onParseChat, eventTarget }: Props) {
  const [now, setNow] = useState(Date.now());
  const [phrase] = useState(() => PHRASES[Math.floor(Math.random() * PHRASES.length)]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-steel-700/60 bg-steel-900 shadow-rail">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-steel-800 ring-1 ring-steel-700">
            <ChefHat className="h-5 w-5 text-amber-400" />
          </span>
          <div className="leading-tight">
            <h1 className="text-base font-extrabold tracking-tight text-steel-50">
              Order Up
            </h1>
            <p className="hidden text-[11px] text-steel-400 sm:block">{phrase}</p>
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2.5">
          <WeatherStrip />

          <span className="flex items-center gap-2 rounded-full bg-steel-800 px-3 py-1.5 ring-1 ring-steel-700">
            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse-dot" />
            <span className="text-[11px] font-bold tracking-widest text-green-400">
              SERVICE LIVE
            </span>
          </span>

          <div className="rounded-lg bg-steel-800 px-3 py-1.5 text-center ring-1 ring-steel-700" title="Time until the fest opens">
            <p className="text-[9px] font-bold uppercase tracking-widest text-steel-400">Doors in</p>
            <p className="font-mono text-lg font-bold leading-none tabular-nums text-amber-400">
              {countdown(eventTarget, now)}
            </p>
          </div>

          <button
            onClick={onParseChat}
            className="press flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-steel-900 hover:bg-amber-300"
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Parse Group Chat</span>
            <span className="sm:hidden">Parse</span>
          </button>
        </div>
      </div>
    </header>
  );
}
