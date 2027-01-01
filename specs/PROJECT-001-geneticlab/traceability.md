# Трассируемость требований — GeneticLab (v0.1)

| FR | Этап | FEAT | TASK | Тесты |
|---|---|---|---|---|
| FR-1 | M0 | FEAT-002-dna-studio | TASK-003-workspace-2d | `src/workspace/*.test.tsx`, `src/App.test.tsx` |
| FR-2 | M0 | FEAT-002-dna-studio | TASK-003-workspace-2d | `src/domain/sequence.test.ts`, `src/App.test.tsx` |
| FR-3 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| FR-4 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| FR-5 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| FR-6 | M0 | FEAT-002-dna-studio | TASK-003-workspace-2d | `src/App.test.tsx` |
| FR-7 | M1 | FEAT-003-central-dogma | — | — |
| FR-8 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| FR-9 | M0 | FEAT-003-central-dogma | TASK-004-central-dogma | `src/domain/centralDogma.test.ts` |
| FR-10 | M1 | FEAT-002-dna-studio | — | — |
| FR-11 | M0 | FEAT-003-central-dogma | TASK-004-central-dogma | `src/domain/centralDogma.test.ts` |
| FR-12 | M0 | FEAT-003-central-dogma | TASK-004-central-dogma | `src/domain/centralDogma.test.ts` |
| FR-13 | M1 | FEAT-003-central-dogma | — | — |
| FR-14 | M1 | FEAT-003-central-dogma | — | — |
| FR-15 | M1 | FEAT-003-central-dogma | — | — |
| FR-16 | M1 | FEAT-003-central-dogma | — | — |
| FR-17…20 | M1 | FEAT-004-mutations | — | — |
| FR-21 | M2 | FEAT-004-mutations | — | — |
| FR-22…25 | M1 | FEAT-005-pcr | — | — |
| FR-26…28 | M1 | FEAT-006-inheritance | — | — |
| FR-29…35 | M2 | FEAT-007-research-mode | — | — |
| FR-36 | M0 | FEAT-001-sequence-core | TASK-005-inspector3d | `src/inspector3d/helix.test.ts`, `src/App.test.tsx` |
| FR-37…38 | M2 | FEAT-001-sequence-core | — | — |
| FR-39…46 | M2 | FEAT-008-learning / FEAT-009-platform | — | — |
| FR-47…49 | v2+ | FEAT-009-platform | — | — |
| FR-50…52 | M0/M2 | FEAT-009-platform | TASK-001-scaffold | `src/i18n/*.test.ts`, `src/test/*.test.ts` |
| DR-1…3 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| DR-4…5 | M0/M1 | FEAT-003-central-dogma | TASK-004-central-dogma | `src/domain/centralDogma.test.ts` |
| NFR-1…6 | M0/M3 | FEAT-009-platform | TASK-001-scaffold | `src/test/*.test.ts`, CI |

**Правило:** пустая колонка TASK/тестов допустима только для требований будущих этапов (не текущего); на stage-gate не должно быть «сирот» среди требований этапа.
