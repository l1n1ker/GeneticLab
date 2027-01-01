// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: наследование — решётка Пеннета (FR-26, FR-27).

import type { DomainError } from './errors';

export type DominanceMode = 'complete' | 'incomplete' | 'codominant';

export interface PunnettResult {
  ok: true;
  mother: [string, string];
  father: [string, string];
  /** Сетка 2×2: потомки от гамет матери (строки) и отца (столбцы). */
  grid: [[string, string], [string, string]];
  genotypes: Array<{ genotype: string; probability: number }>;
  phenotypes: Array<{ phenotype: string; probability: number }>;
  mode: DominanceMode;
}

export interface ParsedGenotype {
  ok: true;
  allele: string;
  alleles: [string, string];
}

/** Разбор генотипа вида «Aa», «AA», «aa» (одна буква в разном регистре). */
export function parseGenotype(genotype: string): ParsedGenotype | DomainError {
  const g = genotype.trim();
  if (g.length !== 2) {
    return { ok: false, code: 'INVALID_GENOTYPE', params: { genotype } };
  }
  const [a, b] = [g[0], g[1]];
  if (a.toLowerCase() !== b.toLowerCase() || !/[a-zA-Zа-яА-Я]/.test(a)) {
    return { ok: false, code: 'INVALID_GENOTYPE', params: { genotype } };
  }
  const allele = a.toUpperCase();
  // Гаметы каноничны: доминантная аллель первой (Aa, а не aA).
  const first = a === b ? a : a.toUpperCase();
  const second = a === b ? b : b.toLowerCase();
  return { ok: true, allele, alleles: [first, second] };
}

function normalizeGenotype(x: string, y: string): string {
  const upper = x.toUpperCase();
  const lower = upper.toLowerCase();
  const chars = [x, y].map((c) => (c === upper ? upper : lower));
  return chars[0] === upper ? chars.join('') : chars.reverse().join('');
}

function phenotypeKey(genotype: string, mode: DominanceMode): string {
  if (mode === 'complete') {
    return genotype.includes(genotype[0].toUpperCase()) ? 'dominant' : 'recessive';
  }
  return genotype;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function summarize<K extends string>(
  entries: Array<{ key: K; label?: string }>,
): Array<{ key: K; percent: number }> {
  const counts = new Map<K, number>();
  for (const e of entries) counts.set(e.key, (counts.get(e.key) ?? 0) + 1);
  const total = entries.length;
  return [...counts.entries()].map(([key, count]) => ({
    key,
    percent: round1((count / total) * 100),
  }));
}

/**
 * FR-26/FR-27: решётка Пеннета для двух генотипов одной аллельной пары.
 * Режимы: полное доминирование, неполное доминирование, кодоминирование.
 */
export function punnettSquare(
  motherInput: string,
  fatherInput: string,
  mode: DominanceMode = 'complete',
): PunnettResult | DomainError {
  const mother = parseGenotype(motherInput);
  if (!mother.ok) return mother;
  const father = parseGenotype(fatherInput);
  if (!father.ok) return father;
  if (mother.allele !== father.allele) {
    return {
      ok: false,
      code: 'INVALID_GENOTYPE',
      params: { genotype: `${motherInput} × ${fatherInput}` },
    };
  }

  const [m1, m2] = mother.alleles;
  const [f1, f2] = father.alleles;

  const cell = (a: string, b: string) => normalizeGenotype(a, b);
  const grid: [[string, string], [string, string]] = [
    [cell(m1, f1), cell(m1, f2)],
    [cell(m2, f1), cell(m2, f2)],
  ];

  const flat = grid.flat();
  const genotypeSummary = summarize(flat.map((g) => ({ key: g })));

  const phenotypeSummary = summarize(flat.map((g) => ({ key: phenotypeKey(g, mode) })));

  return {
    ok: true,
    mother: mother.alleles,
    father: father.alleles,
    grid,
    genotypes: genotypeSummary.map((g) => ({ genotype: g.key, probability: g.percent })),
    phenotypes: phenotypeSummary.map((p) => ({ phenotype: p.key, probability: p.percent })),
    mode,
  };
}
