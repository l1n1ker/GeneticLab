// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: обратный перевод белка в кодонные варианты мРНК (FR-34).

import { AMINO_ACIDS, STOP_AMINO_ACID } from './data/aminoAcids';
import { CODON_TABLE } from './data/codons';
import type { DomainError } from './errors';

export interface ReverseTranslationResult {
  ok: true;
  variants: string[];
  /** Полное число возможных вариантов (может превышать длину variants). */
  total: number;
  truncated: boolean;
}

const CODONS_BY_CODE1: Record<string, string[]> = (() => {
  const map: Record<string, string[]> = {};
  for (const [codon, code1] of Object.entries(CODON_TABLE)) {
    if (!map[code1]) map[code1] = [];
    map[code1].push(codon);
  }
  return map;
})();

const CODE3_TO_CODE1: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const aa of Object.values(AMINO_ACIDS)) map[aa.code3.toLowerCase()] = aa.code1;
  map.stop = '*';
  map['*'] = '*';
  return map;
})();

/** Разбор белка: однобуквенная запись (MF) или трёхбуквенные коды (Met-Phe). */
export function parseProtein(input: string): string[] | DomainError {
  const text = input.trim();
  if (text.length === 0) {
    return { ok: false, code: 'INVALID_AMINO_ACID', params: { code: '—' } };
  }
  // Однобуквенная запись
  if (
    /^[A-Za-z*]+$/.test(text) &&
    text.length > 1 &&
    [...text.toUpperCase()].every((c) => c in AMINO_ACIDS || c === '*')
  ) {
    return [...text.toUpperCase()];
  }
  const tokens = text.split(/[\s,;•-]+/).filter(Boolean);
  const codes: string[] = [];
  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (lower === '*') {
      codes.push('*');
      continue;
    }
    const code1 = CODE3_TO_CODE1[lower];
    if (!code1) {
      return { ok: false, code: 'INVALID_AMINO_ACID', params: { code: token } };
    }
    codes.push(code1);
  }
  return codes;
}

/** FR-34: все варианты мРНК для белковой последовательности (до limit вариантов). */
export function reverseTranslate(
  proteinInput: string,
  limit = 64,
): ReverseTranslationResult | DomainError {
  const parsed = parseProtein(proteinInput);
  if (!Array.isArray(parsed)) return parsed;

  let total = 1;
  const lists: string[][] = [];
  for (const code1 of parsed) {
    const codons = CODONS_BY_CODE1[code1];
    if (!codons || codons.length === 0) {
      return {
        ok: false,
        code: 'INVALID_AMINO_ACID',
        params: { code: code1 === '*' ? STOP_AMINO_ACID.code3 : code1 },
      };
    }
    lists.push(codons);
    total = Math.min(total * codons.length, 1_000_000_000);
  }

  const variants: string[] = [];
  const build = (idx: number, acc: string) => {
    if (variants.length >= limit) return;
    if (idx === lists.length) {
      variants.push(acc);
      return;
    }
    for (const codon of lists[idx]) {
      build(idx + 1, acc + codon);
      if (variants.length >= limit) return;
    }
  };
  build(0, '');

  return { ok: true, variants, total, truncated: total > variants.length };
}
