// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Dev-time валидатор базы знаний (TR-6, FR-42). Запускается в CI.
// Если каталог content/knowledge пуст — проверка проходит (карточки БЗ — этап M2).

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.cwd(), 'content', 'knowledge');
if (!existsSync(dir)) {
  console.log('validateKb: каталог content/knowledge отсутствует — пропуск (M2)');
  process.exit(0);
}

const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
const allowedLicenses = new Set(['CC BY 4.0', 'CC BY-SA 4.0', 'CC0']);
let errors = 0;

for (const file of files) {
  try {
    const card = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    if (!card.id || !card.text) {
      console.error(`validateKb: ${file}: отсутствуют поля id/text`);
      errors += 1;
    }
    if (card.license && !allowedLicenses.has(card.license)) {
      console.error(`validateKb: ${file}: лицензия «${card.license}» недопустима (FR-42)`);
      errors += 1;
    }
  } catch (e) {
    console.error(`validateKb: ${file}: ${e.message}`);
    errors += 1;
  }
}

if (errors > 0) {
  process.exit(1);
}
console.log(`validateKb: проверено карточек — ${files.length}, ошибок нет`);
