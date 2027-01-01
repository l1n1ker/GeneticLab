# TASK-006 — Мутации (M1)

> FEAT-004-mutations · Требования: SPEC.md FR-17…20, DR-7.

## Цель
Точечные замены, инсерции и делеции с классификацией эффекта и списком возможных замен позиции.

## План
1. `src/domain/mutations.ts`: `applyMutation`, `possibleSubstitutions`; коды ошибок `NO_START_CODON`, `INVALID_POSITION`, `INVALID_BASE`.
2. `src/workspace/MutationPanel.tsx`: ввод ДНК, тип мутации (замена/вставка/делеция), позиция 1-based, основание, длина удаления; результат (эффект, кодон, аминокислота, белок до/после); кнопка «Положить мутированную цепь на стол» (FR-20).
3. i18n-строки и тексты ошибок — `src/i18n/ru.ts`.

## Стратегия тестов (`src/domain/mutations.test.ts`, `src/App.m1.test.tsx`)
- FR-17: `ATGTTATAA`, позиция 6 (0-based 5), A→C → `ATGTTCTAA`, missense `UUA`→`UUC`, Leu→Phe.
- FR-17: silent TTA→TTG; nonsense TTA→TAA; позиция после стопа → `outside-orf`.
- FR-18: вставка/делеция 1 основания → `frameshift`; делеция 3 (стоп) → silent; делеция 3 (кодон) → nonsense.
- FR-19: три возможные замены позиции 4, эффекты A/C/G.
- FR-20: кнопка «Положить мутированную цепь на стол» добавляет 9 нуклеотидов.
- DR-7: нет ATG → `NO_START_CODON`; U в ДНК → `INVALID_BASE`; позиция 99 → `INVALID_POSITION`.

## DoD
Тесты домена и UI зелёные, i18n без сырых строк, тsc/biome чистые.
