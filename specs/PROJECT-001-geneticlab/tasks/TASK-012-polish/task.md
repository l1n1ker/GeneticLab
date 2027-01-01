# TASK-012 — Визуал, миникарта, легенда 3D, Esc, офлайн-сборка (M3)

> FEAT-009-platform / FEAT-001-sequence-core · Требования: SPEC.md FR-38, FR-53, FR-54, FR-55, NFR-1.

## Цель
Настройки визуала (размер нуклеотида), миникарта и прокрутка стола, легенда оснований в 3D-секции, закрытие модалок по Esc, офлайн-сборка `dist-offline`.

## План
1. `src/workspace/visualSettings.ts` — `NucSize` (sm 32 px / md 48 px / lg 64 px), `readStoredNucSize`, `storeNucSize` (localStorage `geneticlab.visual`).
2. `src/workspace/SequenceBoard.tsx` — проп `nucSize` (размер кнопки и половинки для линий связей); прокручиваемый вьюпорт `max-h-[560px] overflow-auto`; миникарта (`data-testid="board-minimap"`, `aria-hidden`).
3. `src/App.tsx` — селект «Размер нуклеотидов» в правой панели; легенда оснований A/T/G/C/U в 3D-секции; тексты кнопки темы через i18n.
4. `ReagentsModal.tsx`, `InheritanceModal.tsx` — закрытие по Esc (как в общем `Modal`).
5. `src/i18n/ru.ts` — блоки `visual.*`, `theme.*Short`, `research.aaUnit`; убраны сырые «нт»/«а.к.» из PcrPanel/ResearchPanel.
6. `package.json` — скрипт `build:offline` (`tsc -b && vite build --base=./ --outDir dist-offline`); README — офлайн-раздел дополнен.

## Стратегия тестов (`src/App.m3.test.tsx`)
- FR-53: выбор «Крупный» сохраняется в localStorage `geneticlab.visual` и даёт кнопке нуклеотида ширину 64 px.
- FR-54: миникарта отображается при наличии нуклеотидов.
- FR-38: легенда показывает «A — Аденин», «T — Тимин», «U — Урацил».
- FR-55: Esc закрывает «Реактивы», «Решётку Пеннета», «Базу знаний».
- NFR-1: `npm run build:offline` собирает `dist-offline/index.html` с `src="./assets/…"`.

## DoD
Тесты зелёные, офлайн-артефакт собран с относительными путями, tsc/biome/build чистые.
