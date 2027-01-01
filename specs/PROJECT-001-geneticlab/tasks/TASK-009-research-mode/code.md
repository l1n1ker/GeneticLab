# code.md — TASK-009-research-mode

- `src/domain/fasta.ts` — `parseFasta`, `formatFasta` (FR-29, FR-35, FR-52).
- `src/domain/orf.ts` — `findOrfs`, `findLongestOrf` (FR-30); старт-кодон Met включён в белок; незавершённые ORF не учитываются (P1).
- `src/domain/gcProfile.ts` — `gcProfile` (FR-31).
- `src/domain/codonUsage.ts` — `codonUsage` (FR-32).
- `src/domain/alignment.ts` — `globalAlignment` (FR-33; match +2, mismatch −1, gap −2, лимит 1200 нт).
- `src/domain/reverseTranslate.ts` — `parseProtein`, `reverseTranslate` (FR-34; лимит 64).
- `src/workspace/ResearchPanel.tsx` — панель «Научный режим».
- `src/domain/research.test.ts` — 26 тестов; `src/App.m2.test.tsx` — 9 UI-тестов.
- `src/i18n/ru.ts` — блок `research.*`, ошибки `INVALID_FASTA`, `TOO_LONG`, `INVALID_AMINO_ACID`.
