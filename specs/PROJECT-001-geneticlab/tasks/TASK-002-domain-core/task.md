# TASK-002 — Domain Core M0 (нуклеотиды, последовательности, DR-1…3)

> FEAT-001-sequence-core · Требования: FR-2, FR-3, FR-4, FR-5, FR-8, DR-1…3, NFR-4.

## Цель
Чистый доменный слой: справочник нуклеотидов, `Sequence`, комплементарность, вычисления, валидация соединения.

## План
1. `src/domain/data/nucleotides.ts`: A/T/G/C/U — `symbol, name, complement, kind, color`; `NUCLEOTIDES`, `DNA_ALPHABET`, `RNA_ALPHABET`.
2. `src/domain/data/codons.ts`: стандартная таблица NCBI 1 (64 кодона) — `codonToAminoAcid(code3)`; стоп-кодоны; вырожденность.
3. `src/domain/sequence.ts`:
   - `normalizeSequence(input, alphabet)` — верхний регистр, пробелы/переводы строк удаляются; ошибка `INVALID_SYMBOL` с позицией.
   - `complement(seq, alphabet)` — A↔T, G↔C, U↔A.
   - `reverseComplement(seq, alphabet)`.
   - `gcContent(seq)` — % (0…100, округление до 1 знака).
   - `molecularMass(seq, alphabet)` — Да (справочные массы остатков).
   - `meltingTemp(seq)` — Уоллес: `2·(A+T) + 4·(G+C)` при длине ≤ 14; иначе помеченный метод.
   - `canAppend(left, right)` → `{ok:true} | {ok:false, code, message}`: DR-1 (алфавит), DR-2 (комплементарность: A-T, G-C; для RNA A-U), DR-3 (направление 5'→3').
   - `complementarity(seq)` — строка вторых цепей (антипараллельно).
4. Валидация: конфликт символов сообщает позицию (1-based) и символ.

## Стратегия тестов (`sequence.test.ts`, `codons.test.ts`)
- DR-1: `normalizeSequence('ATXG')` → ошибка с позицией 3; смешение T и U в одной цепи → ошибка.
- DR-2: в одной цепи допустимо любое соседство (`canJoin('A','A')` ok, `canJoin('A','T')` ok); комплемент проверяется между цепями: `checkComplement('A','T')` ok, `checkComplement('A','G')` → отказ «напротив A должен быть T»; RNA: `checkComplement('A','U')` ok.
- DR-3: связь только 3'→5'; без ветвлений и циклов (`canConnect(state, from, to)`).
- FR-3: `complement('ATGC') === 'TACG'`.
- FR-4: `gcContent('ATGC') === 50`; `gcContent('GGCC') === 100`; масса > 0; Tm Уоллеса `ATGC` = 2·2 + 4·2 = 12.
- FR-8: буквы A,U в DNA → ошибка; T в RNA → ошибка.
- Таблица кодонов: `AUG → Met`, `UAA/UAG/UGA → STOP`, 64 кодона, вырожденность Leu = 6.

## DoD
Все тесты зелёные, Domain Core не импортирует React/DOM, покрытие domain ≥ 70 %.
