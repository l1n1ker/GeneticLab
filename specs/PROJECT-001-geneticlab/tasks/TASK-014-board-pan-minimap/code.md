# code.md — TASK-014-board-pan-minimap

- `src/domain/store.ts` — `BOARD_WIDTH/BOARD_HEIGHT = 1200×900`, `CLAMP_MARGIN = 80` (экспорт
  для тестов), `placeChain` — сетка 72×140 px, `placeNucleotides`/`placeNucleotideAt`/
  `moveNucleotide` — кламп в границы мира.
- `src/workspace/session.ts` — `moveEnd`: история получает состояние ДО drag (лимит 20),
  лента получает событие `move`; повторный `moveEnd` с тем же `lab` — no-op.
- `src/workspace/SequenceBoard.tsx` — прокручиваемый контейнер `board-scroll` (`overflow-auto`,
  `h-[72vh] min-h-[480px]`, `canvas-pan`/`canvas-panning`); drag по пустому месту меняет
  `scrollLeft/scrollTop` (порог 4 px, подавление клика); Ctrl+колесо → `onZoomStep`;
  `clientToWorld` учитывает прокрутку; миникарта `board-minimap` 180×135 (кнопка,
  `aria-label`, `title`) + `jumpTo` + `minimap-viewport` по `scroll`/`resize`.
- `src/App.tsx` — `moveStartRef` (состояние до drag), `handleMoveEnd`, `handleZoomStep`
  (cycle sm/md/lg); состояние pan в App не хранится (нативный скролл).
- `src/index.css` — `--cursor-grab`, `.canvas-pan`/`.canvas-panning`/`.cursor-grab`.
- `src/i18n/ru.ts` — `log.move`, `board.minimapAria`, `board.selectHint`.
- Тесты: `src/workspace/session.test.ts` (+3), `src/App.board.test.tsx` (12 тестов).
- `SPEC.md` — v0.7 (FR-1/7/53/54 + Changelog); `traceability.md`, `README.md`, TASK-014.
