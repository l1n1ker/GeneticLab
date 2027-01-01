# code.md — TASK-011-undo-events

- `src/workspace/session.ts` — `sessionReducer` (`commit`/`undo`), `UNDO_LIMIT = 20`, `LabEvent`, `EventKind`.
- `src/workspace/EventLogModal.tsx` — модалка «Лента событий».
- `src/i18n/ru.ts` — `log.*`, `toolbar.undo`, `toolbar.log`, функция `eventText`.
- `src/App.tsx` — `useReducer(sessionReducer)`, `commit(next, event)` для всех действий, кнопка «Отменить», Ctrl+Z/⌘Z (игнор в полях ввода).
- `src/workspace/session.test.ts` — 5 тестов; `src/App.m3.test.tsx` — 9 UI-тестов (включая undo, ленту, визуал, миникарту, легенду, Esc).
