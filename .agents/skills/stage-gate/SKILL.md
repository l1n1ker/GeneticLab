---
name: stage-gate
description: Проверить критерии выхода этапа GeneticLab и вынести решение «готов / не готов».
---

# stage-gate

1. Возьми критерий выхода этапа из `SPEC.md` раздела 10.
2. Прогони: `npm run lint`, `npm test`, `npm run coverage`, `npm run build`.
3. Проверь, что каждое FR/DR/NFR этапа имеет тест (навык `fr-trace`).
4. Проверь DoD всех TASK этапа в `specs/PROJECT-001-geneticlab/tasks/`.
5. Отчёт: «M0 готов» / «M0 не готов: <дефекты>». Только после отчёта — переход к следующему этапу.
