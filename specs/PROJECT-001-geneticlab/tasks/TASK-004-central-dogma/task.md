# TASK-004 — Центральная догма M0 (транскрипция, трансляция)

> FEAT-003-central-dogma · Требования: FR-9, FR-11, FR-12, FR-13, FR-15, DR-4, DR-5, US-2.

## Цель
Ввод последовательности, транскрипция ДНК → мРНК, трансляция мРНК → полипептид со стоп-кодоном, карточка аминокислоты.

## План
1. `src/domain/centralDogma.ts`:
   - `transcribe(dna)` → `{ mrna, codons? }` (T→U, валидация алфавита).
   - `translate(mrna)` → `{ aminoAcids: {code3, code1, name}[], codons: CodonView[], startFound: boolean, stopFound: boolean }`.
     Правила: поиск первого AUG (DR-4); чтение до стоп-кодона (DR-5); неполный кодон в конце не транслируется (пометка).
   - `codonView(code3)` — аминокислота, вырожденность, позиции.
2. `src/domain/data/aminoAcids.ts`: 20 аминокислот (code3, code1, name RU), свойства (полярность/заряд — справочно).
3. `src/workspace/DogmaPanel.tsx`: поле ввода последовательности (DNA/RNA, толерантный ввод), кнопка «Транскрибировать» → mRNA, кнопка «Транслировать» → цепочка аминокислот, стоп-кодон подсвечен; сообщение «нет старт-кодона», «стоп-кодон не найден».
4. Карточка аминокислоты по клику (FR-15).

## Стратегия тестов (`centralDogma.test.ts`, `App.test.tsx`)
- Given `AUGUUUUAA`, Then `Met-Phe-STOP` (FR-12).
- Given DNA `ATGTTTTAA`, Then mRNA `AUGUUUUAA` (FR-11).
- Нет AUG → `startFound:false`; нет стоп-кодона → `stopFound:false` (DR-4/5).
- Вырожденность: `Leu` — 6 кодонов, `Met` — 1 (FR-13).
- UI: ввод `ATGTTTTAA` → «Транскрибировать» → `AUGUUUUAA` → «Транслировать» → Met-Phe-STOP (US-2).

## DoD
US-2 проходит end-to-end; доменные тесты и UI-тесты зелёные.
