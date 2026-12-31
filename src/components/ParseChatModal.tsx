import { useState } from 'react';
import { CheckCircle2, MessageSquareText, Sparkles, Trash2, X } from 'lucide-react';
import type { TicketDraft } from './TicketForm';
import { parseLine } from '../lib/chatParse';
import type { Priority } from '../lib/types';

const SAMPLE = `hey everyone!! reminder fest is in 2 days 🎪
Aisha: I still need to book the photo booth, vendor said by friday?? urgent
can someone PLEASE pick up the trophy order from the shop
Marco: sound system rental - I'll call them tmrw, high priority
@priya you're on bake sale table setup right? sunday 10am
Jordan: need to return the projector remote to the AV office lol
also we need more string lights for the stage!!
Priya: dont forget printing the quiz rounds sheets, normal priority`;

interface Draft extends TicketDraft {
  key: number;
  skip?: boolean;
}

const SKIP = /(hey everyone|reminder fest|@everyone|group chat|good luck)/i;

function parseLines(text: string, chefs: string[]): Draft[] {
  const now = new Date();
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 6 && !SKIP.test(l))
    .map((l, i) => ({
      key: i,
      ...parseLine(l, chefs, now),
      notes: 'Parsed from group chat',
    }));
}

interface Props {
  open: boolean;
  chefs: string[];
  onClose: () => void;
  onApprove: (drafts: TicketDraft[]) => void;
}

export default function ParseChatModal({ open, chefs, onClose, onApprove }: Props) {
  const [raw, setRaw] = useState('');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [parsed, setParsed] = useState(false);

  if (!open) return null;

  const doParse = (text: string) => {
    setDrafts(parseLines(text, chefs));
    setParsed(true);
  };

  const toggle = (key: number) => {
    setDrafts((ds) => ds.map((d) => (d.key === key ? { ...d, skip: !d.skip } : d)));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-steel-950/60 animate-fade-in" onClick={onClose} />
      <div className="relative flex max-h-[85vh] w-full max-w-2xl animate-toast-in flex-col overflow-hidden rounded-xl bg-steel-50 shadow-2xl">
        <header className="flex items-center justify-between bg-steel-900 px-5 py-4">
          <div className="flex items-center gap-2">
            <MessageSquareText className="h-5 w-5 text-steel-300" />
            <div>
              <h2 className="text-base font-bold text-steel-50">Parse Group Chat</h2>
              <p className="text-xs text-steel-400">Paste the chaos, get tidy tickets.</p>
            </div>
          </div>
          <button onClick={onClose} className="press rounded-md p-1.5 text-steel-300 hover:bg-steel-800 hover:text-white" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="chat-raw" className="text-xs font-semibold text-steel-700">
                Raw chat lines
              </label>
              <button
                onClick={() => {
                  setRaw(SAMPLE);
                  doParse(SAMPLE);
                }}
                className="press flex items-center gap-1 rounded-full bg-high-light px-2.5 py-1 text-[11px] font-bold text-high hover:bg-high/20"
              >
                <Sparkles className="h-3 w-3" /> Load sample chat
              </button>
            </div>
            <textarea
              id="chat-raw"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              rows={5}
              placeholder="Paste your club group chat here — one task per line, names and all…"
              className="w-full resize-none rounded-lg border border-steel-200 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-steel-500 focus:ring-2 focus:ring-steel-300"
            />
            <button
              onClick={() => doParse(raw)}
              disabled={raw.trim().length < 6}
              className="press mt-2 w-full rounded-lg bg-steel-900 py-2 text-sm font-bold text-white hover:bg-steel-800 disabled:opacity-40"
            >
              Parse into drafts
            </button>
          </div>

          {parsed && drafts.length === 0 && (
            <p className="rounded-lg bg-steel-100 p-3 text-xs text-steel-500">
              Couldn't find any task-looking lines. Try lines with a name, a verb, or a deadline hint.
            </p>
          )}

          {drafts.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold text-steel-700">
                {drafts.length} draft{drafts.length === 1 ? '' : 's'} — edit, then approve to send to To Do
              </p>
              {drafts.map((d) => {
                const skipped = d.skip;
                return (
                  <div
                    key={d.key}
                    className={`rounded-lg border bg-white p-3 transition-opacity ${skipped ? 'opacity-40' : 'border-steel-200'}`}
                  >
                    <div className="flex gap-2">
                      <input
                        value={d.title}
                        onChange={(e) => setDrafts((ds) => ds.map((x) => (x.key === d.key ? { ...x, title: e.target.value } : x)))}
                        className="min-w-0 flex-1 rounded border border-transparent px-1 py-0.5 text-sm font-medium outline-none hover:border-steel-200 focus:border-steel-400"
                      />
                      <button
                        onClick={() => toggle(d.key)}
                        className="press rounded p-1 text-steel-400 hover:bg-urgent-light hover:text-urgent"
                        aria-label={skipped ? 'Include draft' : 'Skip draft'}
                      >
                        {skipped ? <CheckCircle2 className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <select
                        value={d.priority}
                        onChange={(e) => setDrafts((ds) => ds.map((x) => (x.key === d.key ? { ...x, priority: e.target.value as Priority } : x)))}
                        className="rounded border border-steel-200 bg-steel-50 px-1.5 py-0.5 font-semibold"
                      >
                        {(['URGENT', 'HIGH', 'NORMAL', 'LOW'] as Priority[]).map((p) => (
                          <option key={p}>{p}</option>
                        ))}
                      </select>
                      <select
                        value={d.chef}
                        onChange={(e) => setDrafts((ds) => ds.map((x) => (x.key === d.key ? { ...x, chef: e.target.value } : x)))}
                        className="rounded border border-steel-200 bg-steel-50 px-1.5 py-0.5"
                      >
                        {chefs.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                      <input
                        type="datetime-local"
                        value={d.deadline}
                        onChange={(e) => setDrafts((ds) => ds.map((x) => (x.key === d.key ? { ...x, deadline: e.target.value } : x)))}
                        className="rounded border border-steel-200 bg-steel-50 px-1.5 py-0.5"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {drafts.length > 0 && (
          <footer className="border-t border-steel-200 bg-white p-4">
            <button
              onClick={() => {
                const live = drafts.filter((d) => !d.skip);
                onApprove(
                  live.map(({ key, skip, ...rest }) => {
                    void key;
                    void skip;
                    return rest;
                  })
                );
              }}
              disabled={drafts.every((d) => d.skip)}
              className="press w-full rounded-lg bg-normal py-2.5 text-sm font-bold text-white hover:bg-normal/90 disabled:opacity-40"
            >
              Approve {drafts.filter((d) => !d.skip).length} ticket(s) → To Do
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}
