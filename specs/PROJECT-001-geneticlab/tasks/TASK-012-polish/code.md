# code.md — TASK-012-polish

- `src/workspace/visualSettings.ts` — размеры нуклеотида sm/md/lg, localStorage `geneticlab.visual`.
- `src/workspace/SequenceBoard.tsx` — проп `nucSize`, прокрутка (`overflow-auto`), миникарта (`board-minimap`).
- `src/App.tsx` — селект размера нуклеотидов, легенда оснований в 3D-секции, тексты темы через i18n.
- `src/workspace/ReagentsModal.tsx`, `src/workspace/InheritanceModal.tsx` — закрытие по Esc.
- `src/i18n/ru.ts` — `visual.*`, `theme.*Short`, `research.aaUnit`; PcrPanel/ResearchPanel без сырых единиц.
- `package.json` — скрипт `build:offline`; README — офлайн-сборка.
- `specs/PROJECT-001-geneticlab/traceability.md` — FR-38, FR-44, FR-46, FR-53…55, NFR-1.
