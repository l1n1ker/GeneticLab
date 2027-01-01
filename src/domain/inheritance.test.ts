// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тесты наследования — решётка Пеннета (FR-26, FR-27).

import { punnettSquare } from './inheritance';

describe('FR-26: решётка Пеннета', () => {
  it('Aa × Aa при полном доминировании: 1 AA : 2 Aa : 1 aa, фенотипы 3:1', () => {
    const r = punnettSquare('Aa', 'Aa', 'complete');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.grid).toEqual([
      ['AA', 'Aa'],
      ['Aa', 'aa'],
    ]);
    expect(r.genotypes).toEqual([
      { genotype: 'AA', probability: 25 },
      { genotype: 'Aa', probability: 50 },
      { genotype: 'aa', probability: 25 },
    ]);
    expect(r.phenotypes).toEqual([
      { phenotype: 'dominant', probability: 75 },
      { phenotype: 'recessive', probability: 25 },
    ]);
  });

  it('AA × aa → все Aa', () => {
    const r = punnettSquare('AA', 'aa');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.genotypes).toEqual([{ genotype: 'Aa', probability: 100 }]);
    expect(r.phenotypes).toEqual([{ phenotype: 'dominant', probability: 100 }]);
  });

  it('нормализует регистр генотипа (aA → Aa)', () => {
    const r = punnettSquare('aA', 'aa');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.genotypes).toEqual([
      { genotype: 'Aa', probability: 50 },
      { genotype: 'aa', probability: 50 },
    ]);
  });
});

describe('FR-27: режимы доминирования', () => {
  it('неполное доминирование: три фенотипа AA/Aa/aa', () => {
    const r = punnettSquare('Aa', 'Aa', 'incomplete');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.phenotypes).toEqual([
      { phenotype: 'AA', probability: 25 },
      { phenotype: 'Aa', probability: 50 },
      { phenotype: 'aa', probability: 25 },
    ]);
  });

  it('кодоминирование: фенотипы различаются по генотипу', () => {
    const r = punnettSquare('Aa', 'Aa', 'codominant');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.phenotypes).toHaveLength(3);
  });

  it('некорректный генотип → INVALID_GENOTYPE', () => {
    expect(punnettSquare('A', 'Aa')).toMatchObject({ ok: false, code: 'INVALID_GENOTYPE' });
    expect(punnettSquare('Ab', 'Aa')).toMatchObject({ ok: false, code: 'INVALID_GENOTYPE' });
    expect(punnettSquare('Aa', 'Bb')).toMatchObject({ ok: false, code: 'INVALID_GENOTYPE' });
  });
});
