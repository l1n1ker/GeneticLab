# code.md — TASK-010-learning-platform

- `content/knowledge/card-01.json`…`card-12.json` — 12 карточек БЗ (FR-42).
- `content/missions/index.json` — 12 заданий (FR-41).
- `content/examples/demo-workspace.json` — пример-стол (FR-45).
- `src/learning/knowledge.ts`, `missions.ts`, `KnowledgeBaseModal.tsx`, `MissionsModal.tsx`.
- `src/components/Modal.tsx` — общий dialog-контейнер (Esc, aria-modal).
- `src/theme.ts` — `useTheme` (FR-43).
- `src/domain/workspaceFile.ts` — `serializeWorkspace`, `serializeWorkspaceJson`, `parseWorkspaceFile`, `applyWorkspace` (FR-39).
- `src/App.tsx` — кнопки «База знаний», «Задания», «Пример», «Сохранить стол», «Загрузить стол», переключатель темы.
- `src/domain/sequence.test.ts` — тесты `placeChain`/`replaceChain` (FR-46).
- `src/i18n/ru.ts` — блоки `learning.*`, `workspace.*`, `theme.*`.
