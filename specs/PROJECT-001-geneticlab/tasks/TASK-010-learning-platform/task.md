# TASK-010 — Обучение, тема, файл рабочего пространства (M2)

> FEAT-008-learning / FEAT-009-platform · Требования: SPEC.md FR-39, FR-41, FR-42, FR-43, FR-45.

## Цель
База знаний и задания (content-as-code), модальные окна, тема оформления, пример-стол, сохранение/загрузка файла рабочего пространства.

## План
1. `content/knowledge/card-01.json`…`card-12.json` — 12 карточек БЗ (CC BY 4.0, id/title/text) (FR-42).
2. `content/missions/index.json` — 12 заданий (id, title, condition, hint) (FR-41).
3. `content/examples/demo-workspace.json` — пример-стол: цепи `ATGTTATAA`, `AUGUUUUAA` (FR-45).
4. `src/learning/knowledge.ts`, `missions.ts`, `KnowledgeBaseModal.tsx`, `MissionsModal.tsx`; общий `src/components/Modal.tsx` (role=dialog, Esc).
5. `src/theme.ts` — `useTheme` (light/dark, localStorage, prefers-color-scheme) (FR-43).
6. `src/domain/workspaceFile.ts` — `serializeWorkspace(Json)`, `parseWorkspaceFile` (строгая валидация), `applyWorkspace` (FR-39).
7. `src/App.tsx` — кнопки верхней панели: «База знаний», «Задания», «Пример», «Сохранить стол», «Загрузить стол», переключатель темы.

## Стратегия тестов (`src/domain/research.test.ts`, `src/App.m2.test.tsx`, `tools/validateKb.mjs`)
- FR-42: модалка «База знаний» показывает 12 карточек, закрывается; `validateKb` — 12 карточек, ошибок нет.
- FR-41: модалка «Задания» показывает 12 заданий с подсказками.
- FR-43: переключатель меняет класс `dark` на `<html>`.
- FR-45: «Пример» загружает 18 нуклеотидов (9 + 9), свойства показывают `5′-ATGTTATAA-3′`.
- FR-39: roundtrip serialize→parse; `applyWorkspace`; невалидный файл → `INVALID_WORKSPACE_FILE`; UI-загрузка файла восстанавливает цепь; невалидный файл → alert, стол не меняется.

## DoD
Тесты и `validateKb` зелёные, модалки доступны с клавиатуры (Esc), tsc/biome/build чистые.
