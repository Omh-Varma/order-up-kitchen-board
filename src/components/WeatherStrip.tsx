import { useCallback, useEffect, useState } from 'react';
import { CloudRain, CloudSun, RefreshCw, Sun, Umbrella, WifiOff } from 'lucide-react';

interface Daily {
  time: string[];
  temperature_2m_max: number[];
  precipitation_probability_max: (number | null)[];
}

type WeatherState =
  | { kind: 'loading' }
  | { kind: 'ok'; data: Daily }
  | { kind: 'empty' }
  | { kind: 'error' };

const URL =
  'https://api.open-meteo.com/v1/forecast?latitude=12.9165&longitude=79.1325' +
  '&daily=temperature_2m_max,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=3';

function dayLabel(iso: string, i: number): string {
  if (i === 0) return 'Today';
  return new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' });
}

function Skeleton() {
  return (
    <div className="flex items-center gap-6" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-full bg-steel-700 animate-pulse" />
          <div className="h-3 w-20 rounded bg-steel-700 animate-pulse" />
        </div>
      ))}
      <span className="ml-1 text-xs text-steel-400 font-mono">fetching sky report…</span>
    </div>
  );
}

export default function WeatherStrip() {
  const [state, setState] = useState<WeatherState>({ kind: 'loading' });

  const fetchWeather = useCallback(async () => {
    setState({ kind: 'loading' });
    try {
      const res = await fetch(URL, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { daily?: Daily };
      const daily = json.daily;
      if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) {
        setState({ kind: 'empty' });
        return;
      }
      setState({ kind: 'ok', data: daily });
    } catch {
      setState({ kind: 'error' });
    }
  }, []);

  useEffect(() => {
    void fetchWeather();
  }, [fetchWeather]);

  return (
    <div className="flex items-center gap-2 rounded-full border border-steel-700 bg-steel-800/80 px-3.5 py-1.5 text-steel-200">
      <Sun className="h-3.5 w-3.5 shrink-0 text-amber-400" />
      <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider text-steel-400">
        Vellore
      </span>
      {state.kind === 'loading' && <Skeleton />}
      {state.kind === 'error' && (
        <div className="flex items-center gap-2">
          <WifiOff className="h-3.5 w-3.5 text-steel-400" />
          <span className="text-xs text-steel-400">Sky report offline</span>
          <button
            onClick={() => void fetchWeather()}
            className="press flex items-center gap-1 rounded-full bg-steel-700 px-2 py-0.5 text-[11px] font-semibold text-steel-100 hover:bg-steel-600"
          >
            <RefreshCw className="h-3 w-3" /> Retry
          </button>
        </div>
      )}
      {state.kind === 'empty' && (
        <span className="text-xs text-steel-400">No forecast available</span>
      )}
      {state.kind === 'ok' && (
        <div className="flex items-center gap-4">
          {state.data.time.map((t, i) => {
            const temp = Math.round(state.data.temperature_2m_max[i]);
            const rain = state.data.precipitation_probability_max[i] ?? 0;
            const rainy = rain >= 40;
            return (
              <div key={t} className="flex items-center gap-1.5">
                {rainy ? (
                  <CloudRain className="h-3.5 w-3.5 text-sky-300" />
                ) : (
                  <CloudSun className="h-3.5 w-3.5 text-amber-300" />
                )}
                <span className="text-xs font-semibold tabular-nums">{temp}°C</span>
                <span
                  className={`flex items-center gap-0.5 text-xs tabular-nums ${
                    rainy ? 'text-sky-300 font-semibold' : 'text-steel-400'
                  }`}
                  title={rainy ? 'Rain likely — plan cover for the gear' : undefined}
                >
                  <Umbrella className={`h-3 w-3 ${rainy ? 'text-sky-300' : 'text-steel-500'}`} />
                  {rain}%
                </span>
                {rainy && (
                  <span className="hidden md:inline rounded bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-300">
                    Rain alert
                  </span>
                )}
                <span className="text-[10px] uppercase tracking-wider text-steel-500">
                  {dayLabel(t, i)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
