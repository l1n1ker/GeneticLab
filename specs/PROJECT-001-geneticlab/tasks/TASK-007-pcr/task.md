# TASK-007 — ПЦР (M1)

> FEAT-005-pcr · Требования: SPEC.md FR-22…24.

## Цель
ПЦР по матрице и паре праймеров: поиск сайтов отжига, проверка направления, длина ампликона, число копий 2^N, Tm праймеров.

## План
1. `src/domain/pcr.ts`: `runPcr(matrix, forward, reverse, cycles)`, `pcrCopies`; ошибки `NO_PRIMER_SITE`, `PRIMER_DIRECTION`, `INVALID_CYCLES`.
2. `src/workspace/PcrPanel.tsx`: поля матрицы/праймеров/циклов, результат, Tm с указанием метода.
3. i18n-строки — `src/i18n/ru.ts`.

## Стратегия тестов (`src/domain/pcr.test.ts`, `src/App.m1.test.tsx`)
- FR-22: матрица `AAAATGCCCGGGTTT`, прямой `AAAATG`, обратный `AAACCCG` → ампликон 15 нт, позиции 0…15.
- FR-23: 10 циклов → 1024; 0 циклов → 1; 12 → 4096.
- FR-24: Tm прямого `AAAATG` (6 нт) = 14 °C, метод Уоллеса.
- Отказы: прямой не найден, обратный не найден → `NO_PRIMER_SITE`; перевёрнутая матрица → `PRIMER_DIRECTION`; циклы −1 → `INVALID_CYCLES`.
- UI: ввод → «Запустить ПЦР» → «1024», «15 нт», Tm; ошибка праймера — alert.

## DoD
Тесты зелёные, UI-панель подключена в App, i18n без сырых строк.
