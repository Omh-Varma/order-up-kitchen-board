# Order Up

A production-grade kitchen-ticket project manager for a college club sprinting toward its biggest event in 48 hours. Tasks are **orders**, members are **chefs**, and done means **served**.

## Features

- **Service board** with three rails — To Do, In Progress, Served. Drag tickets between rails on desktop; use the tactile move buttons on mobile (`Start →`, `Serve ✓`, `← Move Back`, `↩ Send Back`).
- **Newsprint tickets** with monospace IDs (`#TKT-104`), rubber-stamp priority badges (URGENT / HIGH / NORMAL / LOW), relative deadlines ("in 19h", "2h overdue"), a tilted red OVERDUE stamp, chef badge, and notes.
- **Slide-over order form** with inline validation, quick deadline chips, and chef quick-pick.
- **Summary bar** — total, on the fire, served, progress bar, and clickable Chef Lineup chips that filter the board.
- **Controls** — search (title / chef / ID / notes), priority pills, sort (deadline / priority / newest), and Reset Demo Data.
- **Live header** — pulsing SERVICE LIVE dot, 48-hour doors countdown, and a Vellore weather strip.
- **Parse Group Chat** — paste messy club-chat lines, hit "Load sample chat" to try it, review editable drafts, then approve them onto the To Do rail.
- **Polish** — undo toasts, keyboard shortcuts (`N` = new ticket, `/` = search), witty empty states.

## Setup

```bash
npm install
npm run dev
```

No backend and no accounts. All tickets live in your browser's `localStorage` under the key `orderup.tickets.v1`. If storage is unavailable (private mode, blocked cookies), the app transparently falls back to in-memory storage — everything works, but tickets reset on reload.

**Reset Demo Data** wipes your changes and reloads the 8 seeded festival tickets (including two deliberately overdue ones so the red OVERDUE stamp shows immediately).

## Weather API — the problem and the offline fallback

The weather strip calls the free [Open-Meteo](https://open-meteo.com) forecast API for Vellore (12.9165, 79.1325), 3-day daily max temperature and precipitation probability, in the Asia/Kolkata timezone.

Problems handled:

- **No network / offline** — the fetch fails and the strip shows a "Sky report offline" pill with a Retry button. The rest of the board is unaffected (no backend dependency).
- **Slow response** — the request times out after 8 seconds and degrades to the error state.
- **Malformed or empty payload** — the response shape is validated before rendering; unexpected data shows "No forecast available" instead of crashing.
- **Rain alert** — any day with precipitation probability ≥ 40% gets a highlighted "Rain alert" tag so the club can plan cover for the gear.

## Stack

React 18 + Vite + TypeScript + Tailwind CSS + Lucide icons. No other runtime dependencies.
