// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тест хука license-header (SPEC.md 14.2): каждый .ts/.tsx в src/ несёт SPDX-заголовок.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(name)) out.push(full);
  }
  return out;
}

describe('license-header hook (SPEC.md 14.2)', () => {
  it('каждый исходный файл имеет SPDX-заголовок AGPL-3.0-only', () => {
    const root = join(process.cwd(), 'src');
    const files = walk(root);
    expect(files.length).toBeGreaterThan(0);
    const bad: string[] = [];
    for (const file of files) {
      const head = readFileSync(file, 'utf8').slice(0, 400);
      if (!head.includes('SPDX-License-Identifier: AGPL-3.0-only')) {
        bad.push(file);
      }
    }
    expect(bad).toEqual([]);
  });
});
