# TASK-013 — Интерактивный рабочий стол (v0.6)

> FEAT-002-dna-studio · Требования: SPEC.md FR-1, FR-2, FR-7; v0.6.

## Цель
Сделать рабочий стол живым и прямым: перетаскивание нуклеотидов из «Реактивов» (drag&drop),
перемещение нуклеотидов по столу (pointer drag), соединение кликом «выбор → клик по другому»
(последовательная сборка цепи), снятие выделения кликом по фону.

## План
1. `src/domain/store.ts` — `moveNucleotide` (клямпинг в границы 900×420, запас 64 px), `placeNucleotideAt` (точка сброса), экспорт `BOARD_WIDTH/BOARD_HEIGHT`.
2. `src/workspace/session.ts` — транзиентное действие `{ type: 'move' }` (без истории и ленты).
3. `src/workspace/SequenceBoard.tsx` — пропсы `onNucleotideClick`, `onMove`, `onDropSymbol`; backdrop-кнопка (`board-backdrop`) для снятия выделения; pointer-drag (порог 4 px, `setPointerCapture`); `onDragOver/onDrop` с пересчётом координат в точку стола; `data-testid="board"`.
4. `src/workspace/ReagentsModal.tsx` — панель «Реактивы» стала плавающей (`fixed top-16 right-4`, не блокирует стол), кнопки нуклеотидов `draggable` (`dataTransfer.setData('text/plain', symbol)`), строка-подсказка `reagents.dragHint`.
5. `src/App.tsx` — `handleNucleotideClick` (клик-клик соединение, выделение переходит на целевой), `handleMove`, `handleDropSymbol`; новые пропсы `SequenceBoard`.
6. `src/i18n/ru.ts` — `reagents.dragHint`; тесты: `src/App.board.test.tsx`, `src/workspace/session.test.ts`, обновлены `src/App.test.tsx`, `src/test/setup.ts` (полифиллы PointerEvent/DragEvent).

## Стратегия тестов
- FR-2 (v0.6): клики A → T → G собирают `5′-ATG-3′`, выделение следует за цепью; повторный клик снимает выделение; кнопка «Соединить с …» сохранена.
- FR-7 (v0.6): клик по фону (`board-backdrop`) снимает выделение; pointer-drag смещает нуклеотид на (dx, dy); микродвижение < 4 px не двигает.
- FR-1 (v0.6): drag&drop A из «Реактивов» на стол ставит нуклеотид в точку сброса (300, 200).
- session: `move` меняет координаты без истории/событий; клямпинг в границы.

## DoD
Тесты (147), tsc, biome, coverage, build, validateKb — зелёные; SPEC v0.6 и Changelog обновлены.
