# TASK-001 — Скаффолд проекта (M0)

> FEAT-009-platform · Требования: NFR-1, NFR-5, FR-50, SPEC.md §9, §14.

## Цель
Создать каркас приложения GeneticLab: React + TypeScript + Vite + Tailwind, структура модулей Domain Core, тестов и линтера, лицензионные заголовки.

## План
1. `package.json`: name `geneticlab`, license `AGPL-3.0-only`, скрипты `dev / build / preview / test / coverage / lint / format`.
2. `tsconfig.json` (references), `tsconfig.app.json`, `tsconfig.node.json`.
3. `vite.config.ts`: react + tailwindcss + vitest projects `domain` (node) / `ui` (jsdom), coverage ≥ 70 %.
4. `biome.json` (линтер/форматтер, single quotes, 2 пробела).
5. `index.html`, `src/main.tsx`, `src/index.css`, `src/vite-env.d.ts`.
6. `.gitignore` (`node_modules`, `dist`, `coverage`, `.vite`, `.key`, `*.key`, `dist-offline`).
7. SPDX-заголовок `GeneticLab … AGPL-3.0-only` в каждом `.ts/.tsx` (hook license-header).
8. `src/i18n/ru.ts` — словарь строк; `src/test/setup.ts` — jest-dom + matchMedia stub.
9. `.github/workflows/pages.yml`: typecheck → biome → coverage → build `/GeneticLab/` + офлайн-артефакт `--base=./`.

## Стратегия тестов
- `src/test/scaffold.test.ts`: проверяет, что все `.ts/.tsx` в `src/` имеют SPDX-заголовок (hook).
- `npm run build` и `npm run lint` зелёные.

## DoD
- `npm install && npm test && npm run lint && npm run build` проходят.
- В корне LICENSE, NOTICE, README, SPEC, AGENTS, PROMPT.
