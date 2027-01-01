# code.md — TASK-006-mutations

- `src/domain/mutations.ts` — `applyMutation` (substitution/insertion/deletion), `possibleSubstitutions`, классификация эффекта; ссылки FR-17, FR-18, FR-19, DR-7.
- `src/domain/mutations.test.ts` — 12 тестов (FR-17…19, DR-7).
- `src/workspace/MutationPanel.tsx` — панель «Мутации» (FR-17…20).
- `src/domain/store.ts` — размещение мутированной цепи через `placeNucleotides` (FR-20, в App).
- `src/i18n/ru.ts` — строки `mutation.*`, ошибки `NO_START_CODON`, `INVALID_POSITION`, `INVALID_BASE`.
- `src/App.m1.test.tsx` — UI-тесты US-3.
