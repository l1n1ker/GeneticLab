---
name: sdd-revision
description: Оформить изменение SDD-спецификации GeneticLab: правка SPEC.md, запись в Changelog, атомарный коммит docs(spec).
---

# sdd-revision

1. Прочитай `SPEC.md` (раздел 2, Changelog в конце).
2. Внеси минимальную правку требования; при изменении поведения добавь/обнови Given/When/Then.
3. Подними версию в шапке `Статус: Draft vX.Y`.
4. Добавь запись в `## Changelog`: номер, что изменилось, причина.
5. Обнови затронутые `specs/PROJECT-001-geneticlab/` (feature/task/traceability).
6. Коммит: `docs(spec): revision vX.Y — <суть>`.

Запрещено: менять код без записи в Changelog; «тихие» расхождения кода и спеки.
