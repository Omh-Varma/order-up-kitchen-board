# Project memory

## Product intent & audience

- "Order Up": kitchen-ticket-styled project manager for a college club prepping a fest ~48h away; tasks=tickets/orders, members=chefs, done=served.
- Audience: club members coordinating sprint-to-event; single-user, browser-local tool (no backend).
- Docs shipped: README (setup, weather API + offline fallback) and AI_USE.md template.

## Brand personality & voice

- Playful kitchen/line-cook metaphor throughout (rails, chef badges, "Serve ✓", witty empty states).
- Energetic, deadline-urgent tone; rubber-stamp aesthetic reinforces it.

## Visual design & UX direction

- Header: brushed dark stainless steel (#1C1F22), pulsing green "SERVICE LIVE" dot, live ticking 48h countdown.
- Tickets: warm newsprint (#FFFDF7), perforated bottom edge, faint receipt lines, monospace `TKT-###` IDs.
- Stamp badges: URGENT=crimson, HIGH=amber, NORMAL=teal, LOW=olive; tilted red OVERDUE stamp when past due and not Served.
- Interactions: paper-lift hover, tactile press states, smooth move transitions between rails.
- Responsive: 3-column rail layout on desktop; tabbed columns on mobile with per-ticket move buttons (no horizontal overflow).
- Patterns: slide-over modal for create/edit; skeleton loaders for async; toast feedback (incl. Undo on delete); compact "+ Chef" pill reuses existing chip styling.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind + lucide-react; `@/` path alias; JSX default.
- No backend — localStorage persistence with safe in-memory fallback if storage is blocked.
- Seeds 8 club-fest demo tickets only when storage is empty; 1–2 intentionally overdue so the OVERDUE stamp shows immediately; Reset Demo Data restores them.
- Weather: Open-Meteo forecast for Vellore (lat 12.9165, lon 79.1325), 3-day temp max + precipitation probability; rain alert at ≥40%; loading skeleton + Retry button; full offline resilience (app works without it).
- Drag-and-drop is desktop HTML5 only; mobile relies on explicit move buttons.
- Keyboard shortcuts: `N` = new ticket, `/` = focus search.
- Search covers title/chef/ID/notes; filters: priority pills, chef chips; sort by deadline/priority/newest.
- "Parse Group Chat" modal: parsing logic extracted into a dedicated testable module (separate from the modal). Parser handles explicit dates/times ("3rd jan 5pm", "jan 3 5pm", "tomorrow 5pm", "friday 11am", "today/tonight", "day after tomorrow", "noon/midnight", "14:30"); past dates roll to next year, today-weekday with passed time moves to next week; no date → default tomorrow 6pm. Titles are cleaned of chef name, priority phrases (incl. "high priority"), the date/time phrase, connectors ("by"/"on"/"at"), and stray punctuation — e.g. `"Omh: complete sponsors by 3rd jan 5pm"` → "Complete sponsors" / chef "Omh" / Jan 3 5:00 PM. Chef detection supports "Name: task", "@name task", and matching against the Chef Lineup roster. Modal still has "Load sample chat", editable drafts, and approve-into-To-Do flow.
- Custom chefs: chef roster lives in its own localStorage key (separate from tickets). "+ Chef" inline popover validates empty/duplicate names; typing a new chef in Create/Edit form auto-registers them on save; new chefs appear with 0/0 counts, work as filters, persist across refreshes.
- Chef roster is consumed by App, TicketForm, and ParseChatModal (passed as props from App).

## Open questions & assumptions

- Assumed single-user local usage; no auth, sync, or multi-device needs yet.
- Countdown anchor (48h event time) is currently hardcoded/seed-based — may need a real event-date config.
- Weather location fixed to Vellore; may want configurable location.
- Ticket ID generation scheme (`TKT-###`) — collision behavior after resets/deletes unconfirmed.
- "+ Chef" popover positioning not visually verified in preview — only build/typecheck/lint confirmed.
- No UI yet for renaming or deleting a custom chef; roster only grows.
- Parser edge cases (unusual date formats, non-English input) not exhaustively tested — verified against the request's example cases only.