# code.md — TASK-013-interactive-board

- `src/domain/store.ts` — `moveNucleotide`, `placeNucleotideAt`, `BOARD_WIDTH/BOARD_HEIGHT`, клямпинг.
- `src/workspace/session.ts` — действие `move` (транзиентное).
- `src/workspace/SequenceBoard.tsx` — клик-проп, backdrop, pointer-drag, drop, `data-testid="board"`.
- `src/workspace/ReagentsModal.tsx` — плавающая панель, `draggable` кнопки, dragHint.
- `src/App.tsx` — `handleNucleotideClick`, `handleMove`, `handleDropSymbol`.
- `src/App.board.test.tsx` — 7 тестов; `src/workspace/session.test.ts` — +2 теста; `src/App.test.tsx` обновлён под клик-клик.
- `src/test/setup.ts` — полифиллы `PointerEvent`/`DragEvent` для jsdom.
