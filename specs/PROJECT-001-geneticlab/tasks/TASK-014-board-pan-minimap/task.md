# TASK-014 — Панорама стола и рабочая миникарта (v0.7)

> FEAT-002-dna-studio · Требования: SPEC.md FR-1, FR-3, FR-7, FR-46, FR-53, FR-54; v0.7.

## Цель
Сделать рабочий стол большим и панорамируемым (как в химлаборатории): прокручиваемый
контейнер 72vh с миром 1200×900, панорама перетаскиванием «за руку» (нативная прокрутка
`scrollLeft/scrollTop`, без инверсии), контрастные курсоры-руки в обеих темах, рабочая
миникарта 180×135 в левом нижнем углу, зум нуклеотидов Ctrl+колесо, перемещение с
отменой (`moveEnd`) и координаты drop/перетаскивания с учётом прокрутки.

## План
1. `src/domain/store.ts` — мир стола 1200×900, `CLAMP_MARGIN = 80` (экспорт); `placeChain` —
   сетка 72×140 px; `moveNucleotide`/`placeNucleotideAt`/`placeNucleotides` — кламп в границы мира.
2. `src/workspace/session.ts` — действие `moveEnd` (в историю кладётся состояние ДО drag;
   событие `move`; undo восстанавливает позицию). `move` остаётся транзиентным.
3. `src/workspace/SequenceBoard.tsx` — контейнер `board-scroll` (`overflow-auto`,
   `h-[72vh] min-h-[480px]`, `.canvas-pan`/`.canvas-panning`); drag по пустому месту:
   `scrollLeft = pan.left − dx`, `scrollTop = pan.top − dy`, порог 4 px, подавление клика
   после drag; Ctrl+колесо → `onZoomStep` (обычное колесо — нативная прокрутка);
   `clientToWorld = клиент − rect + scrollLeft/Top`; миникарта `board-minimap` (кнопка,
   `aria-label`, `title`, вне скролл-контейнера): клик/перетаскивание → `jumpTo`
   (`scrollLeft = x − clientWidth/2`), рамка `minimap-viewport` по `scroll`/`resize`;
   `data-testid="board-scroll"`, `data-testid="board-world"`, `data-nucleotide` у нуклеотидов.
4. `src/App.tsx` — `moveStartRef` + `handleMoveEnd` (один шаг undo на drag), `handleZoomStep`
   (циклический зум sm/md/lg); панорама живёт в скролл-контейнере (состояние в App не нужно).
5. `src/index.css` — `--cursor-grab` (SVG-рука с белой подложкой и чёрным контуром),
   `.canvas-pan`/`.canvas-panning`/`.cursor-grab` (как в химлаборатории).
6. `src/i18n/ru.ts` — `log.move`, `board.minimapAria`, уточнённый `board.selectHint`
   (рука для панорамы, Ctrl+колесо для размера).
7. Тесты: `src/workspace/session.test.ts` (`moveEnd`: история/лента/undo, no-op, лимит);
   `src/App.board.test.tsx` (панорама drag → scrollLeft/Top, классы руки, клик после панорамы,
   Ctrl+колесо зум, клик по миникарте центрирует вид + рамка вьюпорта, drop с учётом
   прокрутки, undo после drag).

## Стратегия тестов
- Панорама: pointer-drag по пустому месту (в тесте — сам контейнер `board-scroll`) влево/вверх
  увеличивает `scrollLeft/scrollTop` (порог 4 px, класс `canvas-panning` на время drag);
  обычный клик по пустому месту снимает выделение, клик после панорамы — нет.
- Миникарта: мок `getBoundingClientRect` 180×135 → клик в центр даёт `scrollLeft=600`,
  `scrollTop=450`; после `scroll` рамка `minimap-viewport` имеет `x=90`, `y=67.5`.
- Drop после панорамы: мир = клиент + scroll (450, 230).
- undo после drag возвращает нуклеотид на (80, 80).
- session: `move` транзиентен (0 событий); `moveEnd` → 1 событие `move` + 1 шаг истории;
  повторный `moveEnd` с неизменённым состоянием — no-op; лимит 20.

## DoD
Тесты (155), tsc, biome, coverage, build, validateKb — зелёные; SPEC v0.7 + Changelog,
traceability и README обновлены.
