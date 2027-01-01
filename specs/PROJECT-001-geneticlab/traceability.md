# Трассируемость требований — GeneticLab (v0.1)

| FR | Этап | FEAT | TASK | Тесты |
|---|---|---|---|---|
| FR-1 | M0 | FEAT-002-dna-studio | TASK-003-workspace-2d, TASK-013-interactive-board, TASK-014-board-pan-minimap | `src/Workspace/*.test.tsx`, `src/App.test.tsx`, `src/App.board.test.tsx` |
| FR-2 | M0 | FEAT-002-dna-studio | TASK-003-workspace-2d, TASK-013-interactive-board | `src/domain/sequence.test.ts`, `src/App.test.tsx`, `src/App.board.test.tsx` |
| FR-3 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| FR-4 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| FR-5 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| FR-6 | M0 | FEAT-002-dna-studio | TASK-003-workspace-2d | `src/App.test.tsx` |
| FR-7 | M0/M1 | FEAT-002-dna-studio, FEAT-003-central-dogma | TASK-013-interactive-board, TASK-014-board-pan-minimap | `src/App.board.test.tsx`, `src/workspace/session.test.ts`, `src/App.test.tsx` |
| FR-8 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| FR-9 | M0 | FEAT-003-central-dogma | TASK-004-central-dogma | `src/domain/centralDogma.test.ts` |
| FR-10 | M1 | FEAT-002-dna-studio | — | — |
| FR-11 | M0 | FEAT-003-central-dogma | TASK-004-central-dogma | `src/domain/centralDogma.test.ts` |
| FR-12 | M0 | FEAT-003-central-dogma | TASK-004-central-dogma | `src/domain/centralDogma.test.ts` |
| FR-13 | M1 | FEAT-003-central-dogma | — | — |
| FR-14 | M1 | FEAT-003-central-dogma | — | — |
| FR-15 | M1 | FEAT-003-central-dogma | — | — |
| FR-16 | M1 | FEAT-003-central-dogma | — | — |
| FR-17 | M1 | FEAT-004-mutations | TASK-006-mutations | `src/domain/mutations.test.ts`, `src/App.m1.test.tsx` |
| FR-18 | M1 | FEAT-004-mutations | TASK-006-mutations | `src/domain/mutations.test.ts` |
| FR-19 | M1 | FEAT-004-mutations | TASK-006-mutations | `src/domain/mutations.test.ts`, `src/App.m1.test.tsx` |
| FR-20 | M1 | FEAT-004-mutations | TASK-006-mutations | `src/App.m1.test.tsx` |
| FR-21 | v2+ | FEAT-004-mutations | — | — |
| FR-22 | M1 | FEAT-005-pcr | TASK-007-pcr | `src/domain/pcr.test.ts`, `src/App.m1.test.tsx` |
| FR-23 | M1 | FEAT-005-pcr | TASK-007-pcr | `src/domain/pcr.test.ts`, `src/App.m1.test.tsx` |
| FR-24 | M1 | FEAT-005-pcr | TASK-007-pcr | `src/domain/pcr.test.ts`, `src/App.m1.test.tsx` |
| FR-25 | v2+ | FEAT-005-pcr | — | — |
| FR-26 | M1 | FEAT-006-inheritance | TASK-008-inheritance | `src/domain/inheritance.test.ts`, `src/App.m1.test.tsx`, `src/domain/sequence.test.ts` (placeChain/replaceChain) |
| FR-27 | M1 | FEAT-006-inheritance | TASK-008-inheritance | `src/domain/inheritance.test.ts`, `src/App.m1.test.tsx` |
| FR-28 | v2+ | FEAT-006-inheritance | — | — |
| FR-29 | M2 | FEAT-007-research-mode | TASK-009-research-mode | `src/domain/research.test.ts`, `src/App.m2.test.tsx` |
| FR-30 | M2 | FEAT-007-research-mode | TASK-009-research-mode | `src/domain/research.test.ts`, `src/App.m2.test.tsx` |
| FR-31 | M2 | FEAT-007-research-mode | TASK-009-research-mode | `src/domain/research.test.ts`, `src/App.m2.test.tsx` |
| FR-32 | M2 | FEAT-007-research-mode | TASK-009-research-mode | `src/domain/research.test.ts`, `src/App.m2.test.tsx` |
| FR-33 | M2 | FEAT-007-research-mode | TASK-009-research-mode | `src/domain/research.test.ts`, `src/App.m2.test.tsx` |
| FR-34 | M2 | FEAT-007-research-mode | TASK-009-research-mode | `src/domain/research.test.ts`, `src/App.m2.test.tsx` |
| FR-35 | M2 | FEAT-007-research-mode | TASK-009-research-mode | `src/domain/research.test.ts`, `src/App.m2.test.tsx` |
| FR-36 | M0 | FEAT-001-sequence-core | TASK-005-inspector3d | `src/inspector3d/helix.test.ts`, `src/App.test.tsx` |
| FR-37 | v2+ | FEAT-001-sequence-core | — | — |
| FR-38 | M3 | FEAT-001-sequence-core | TASK-012-polish | `src/App.m3.test.tsx` |
| FR-39 | M2 | FEAT-009-platform | TASK-010-learning-platform | `src/domain/research.test.ts`, `src/App.m2.test.tsx` |
| FR-40 | v2+ | FEAT-008-learning | — | — |
| FR-41 | M2 | FEAT-008-learning | TASK-010-learning-platform | `content/missions/index.json`, `src/App.m2.test.tsx` |
| FR-42 | M2 | FEAT-008-learning | TASK-010-learning-platform | `content/knowledge/*.json`, `tools/validateKb.mjs`, `src/App.m2.test.tsx` |
| FR-43 | M2 | FEAT-009-platform | TASK-010-learning-platform | `src/theme.ts`, `src/App.m2.test.tsx` |
| FR-44 | M3 | FEAT-009-platform | TASK-011-undo-events | `src/workspace/session.test.ts`, `src/App.m3.test.tsx` |
| FR-45 | M2 | FEAT-008-learning | TASK-010-learning-platform | `content/examples/demo-workspace.json`, `src/App.m2.test.tsx` |
| FR-46 | M3 | FEAT-009-platform | TASK-011-undo-events, TASK-014-board-pan-minimap | `src/workspace/session.test.ts`, `src/App.m3.test.tsx`, `src/App.board.test.tsx`, `src/domain/sequence.test.ts` (placeChain) |
| FR-47…49 | v2+ | FEAT-009-platform | — | — |
| FR-50…52 | M0/M2 | FEAT-009-platform | TASK-001-scaffold, TASK-009-research-mode | `src/test/*.test.ts`, `src/domain/research.test.ts`, `src/App.m2.test.tsx` |
| FR-53 | M3 | FEAT-009-platform | TASK-012-polish, TASK-014-board-pan-minimap | `src/App.m3.test.tsx`, `src/App.board.test.tsx` |
| FR-54 | M3 | FEAT-009-platform | TASK-012-polish, TASK-014-board-pan-minimap | `src/App.m3.test.tsx`, `src/App.board.test.tsx` |
| FR-55 | M3 | FEAT-009-platform | TASK-011-undo-events, TASK-012-polish | `src/App.m3.test.tsx` |
| DR-1…3 | M0 | FEAT-002-dna-studio | TASK-002-domain-core | `src/domain/sequence.test.ts` |
| DR-4…5 | M0/M1 | FEAT-003-central-dogma | TASK-004-central-dogma | `src/domain/centralDogma.test.ts` |
| DR-7 | M1 | FEAT-004-mutations | TASK-006-mutations | `src/domain/mutations.test.ts`, `src/App.m1.test.tsx` |
| NFR-1…6 | M0/M3 | FEAT-009-platform | TASK-001-scaffold, TASK-012-polish | `src/test/*.test.ts`, CI, `npm run build:offline` |

**Правило:** пустая колонка TASK/тестов допустима только для требований будущих этапов (не текущего); на stage-gate не должно быть «сирот» среди требований этапа.
