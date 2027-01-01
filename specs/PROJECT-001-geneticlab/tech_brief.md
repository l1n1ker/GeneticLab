# Tech Brief — GeneticLab

> Ссылки на требования — [SPEC.md](../../SPEC.md). Архитектурные правила — раздел 9.

## 1. Архитектура

```
src/
├── domain/        Domain Core: вся биология и вычисления, без DOM
│   ├── data/      справочники: nucleotides, codons, aminoAcids
│   ├── sequence.ts      Sequence, комплемент, GC, масса, валидация DR-1..3
│   ├── centralDogma.ts  транскрипция, трансляция, стоп-кодоны (DR-4..5)
│   ├── mutations.ts     замена/инсерция/делеция, классификация эффекта (M1)
│   ├── pcr.ts           праймеры, 2^N, Tm (M1)
│   └── inheritance.ts   решётка Пеннета (M1)
├── workspace/     2D-стол: «Реактивы», сборка цепи, свойства, жесты
├── inspector3d/   3D-инспектор (three.js): спираль ДНК, read-only
├── graph/         граф «ДНК→белок→признак» (v2+)
├── research/      FASTA/ORF/GC/сравнение (M2)
├── learning/      задания, БЗ (M2)
├── i18n/          строки RU (NFR-5)
├── components/    UI-примитивы
└── test/          setup
```

Правило: **биология — только в `domain/`**; UI вызывает команды и подписывается на производные данные. Domain не импортирует React/DOM.

## 2. Ключевые контракты

- `Nucleotide` (справочник): `symbol, name, complement, kind, color`
- `Sequence`: `id, strand5to3, alphabet: 'dna'|'rna'`
- Валидация соединения: `canAppend(left, right) -> { ok } | { ok:false, reason }` — DR-2
- `complement(seq)`, `reverseComplement(seq)`, `gcContent(seq)`, `molecularMass(seq)`, `meltingTemp(seq)` — FR-4
- `transcribe(dna)`, `translate(mrna)` → кодоны с `aminoAcid`, `degeneracy` — FR-11…13
- Формат ошибок: `{ ok: false, code, message }` — message на русском через i18n

## 3. Стек и зависимости (LR-1)

| Слой | Технология | Лицензия |
|---|---|---|
| UI | React 19, React DOM | MIT |
| Язык/сборка | TypeScript, Vite, @vitejs/plugin-react | Apache-2.0 / MIT |
| Стили | Tailwind CSS 4, @tailwindcss/vite | MIT |
| 3D | three.js | MIT |
| Тесты | Vitest, Testing Library, jsdom, coverage-v8 | MIT |
| Линт | Biome | MIT OR Apache-2.0 |

Каждая зависимость — в NOTICE. Проприетарные и GPLv2-only запрещены.

## 4. Ограничения

- NFR-3: только клиент; никаких сетевых запросов; сборка статическая (GitHub Pages + офлайн `--base=./`).
- NFR-4: справочники версионируются в репозитории; источник и дата снимка фиксируются.
- NFR-5: все строки — через словарь `src/i18n/ru.ts`.
- NFR-6: контраст AA, клавиатурная навигация в модалках и меню.

## 5. Данные (NFR-4)

| Источник | Данные | Лицензия | Статус |
|---|---|---|---|
| NCBI Genetic Code table 1 | 64 кодона → аминокислота | public domain / CC0 | M0: мини-таблица, M1: полная |
| IUPAC / учебные факты | названия нуклеотидов, состав | факты | собственный справочник |
| PDB / UniProt | структуры белков | CC0 | M2+ |

## 6. CI / качество

`npm run lint` (biome), `npm test` (vitest: domain + ui), `npm run coverage` (порог 70 %), `npm run build` (tsc -b && vite build). Деплой — `.github/workflows/pages.yml` (base=/GeneticLab/), офлайн-артефакт `--base=./`.
