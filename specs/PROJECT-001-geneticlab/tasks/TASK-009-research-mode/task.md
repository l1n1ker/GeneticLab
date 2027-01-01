# TASK-009 — Научный режим (M2)

> FEAT-007-research-mode · Требования: SPEC.md FR-29…35, FR-52.

## Цель
Работа с реальными последовательностями: FASTA-импорт/экспорт, ORF по 6 рамкам, GC-профиль, кодонный профиль, сравнение (NW), обратный перевод, вывод на стол.

## План
1. `src/domain/fasta.ts` — `parseFasta`, `formatFasta` (FR-29, FR-35, FR-52).
2. `src/domain/orf.ts` — `findOrfs` (6 рамок), `findLongestOrf` (FR-30); старт-кодон Met входит в белок; незавершённые рамки не выдаются (P1).
3. `src/domain/gcProfile.ts` — `gcProfile(seq, window, step)` (FR-31).
4. `src/domain/codonUsage.ts` — `codonUsage(seq)` (FR-32).
5. `src/domain/alignment.ts` — `globalAlignment(a, b)` (Needleman–Wunsch, +2/−1/−2, лимит 1200 нт) (FR-33).
6. `src/domain/reverseTranslate.ts` — `parseProtein`, `reverseTranslate(protein, limit=64)` (FR-34).
7. `src/workspace/ResearchPanel.tsx` — панель «Научный режим»; навигация по записям, экспорт FASTA, вывод на стол.
8. Коды ошибок: `INVALID_FASTA`, `TOO_LONG`, `INVALID_AMINO_ACID`; i18n-строки `research.*`.

## Стратегия тестов (`src/domain/research.test.ts`, `src/App.m2.test.tsx`)
- FR-29: одна/несколько записей FASTA, текст без заголовка → `input`, `ATX` → `INVALID_SYMBOL` (позиция 3), пустой ввод → `INVALID_FASTA`.
- FR-30: `CCCATGAAATAAGGG` → 1 ORF `ATGAAATAA`, Met-Lys, 3…12; антисмысловая цепь `TTATTTCAT` → ORF 0…9; `ATGAAACCC` → 0 ORF; длиннейший ORF.
- FR-31: окна и min/max/avg; сжатие окна; неверные параметры → `INVALID_POSITION`.
- FR-32: `ATGTTTTTTAA` → UUU × 2 (Phe); РНК и ДНК дают одинаковый профиль.
- FR-33: 100 % / 75 %; гэп `ACGT` vs `AGT` → `ACGT`/`A-GT`; 1300 нт → `TOO_LONG`.
- FR-34: Met-Phe → `AUGUUU`, `AUGUUC`; MF; Leu-Leu → total 36, лимит 5; неизвестный код → `INVALID_AMINO_ACID`.
- UI: загрузка FASTA → ORF → GC → кодоны → сравнение → обратный перевод; экспорт; вывод на стол; ошибка FASTA — alert.

## DoD
Тесты домена и UI зелёные, панель подключена в App, покрытие domain ≥ 70 %, tsc/biome/build чистые.
