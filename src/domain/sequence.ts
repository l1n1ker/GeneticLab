// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: последовательность, комплементарность, расчёты (FR-2…5, FR-8, DR-1…3).

import {
  type Alphabet,
  type BaseSymbol,
  DNA_ALPHABET,
  DNA_RESIDUE_MASS,
  NUCLEOTIDES,
  PALETTE_ORDER,
  RNA_ALPHABET,
  RNA_RESIDUE_MASS,
} from './data/nucleotides';
import type { DomainError, DomainResult } from './errors';

const DNA_SET = new Set<string>(DNA_ALPHABET);
const RNA_SET = new Set<string>(RNA_ALPHABET);

export interface NormalizedSequence {
  sequence: string;
  alphabet: Alphabet;
}

export function isBaseSymbol(value: string): value is BaseSymbol {
  return (PALETTE_ORDER as readonly string[]).includes(value);
}

/**
 * FR-5 / DR-1: нормализация строки последовательности.
 * Пробелы и переводы строк удаляются, регистр приводится к верхнему;
 * смешение T (ДНК) и U (РНК) — ошибка MIXED_ALPHABET, посторонний символ —
 * INVALID_SYMBOL с позицией (1-based).
 */
export function normalizeSequence(
  input: string,
): { ok: true; value: NormalizedSequence } | DomainError {
  const cleaned = input.replace(/\s+/g, '').toUpperCase();
  if (cleaned.length === 0) {
    return { ok: false, code: 'EMPTY_SEQUENCE' };
  }
  let hasT = false;
  let hasU = false;
  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (!DNA_SET.has(ch) && !RNA_SET.has(ch)) {
      return { ok: false, code: 'INVALID_SYMBOL', params: { symbol: ch, position: i + 1 } };
    }
    if (ch === 'T') hasT = true;
    if (ch === 'U') hasU = true;
  }
  if (hasT && hasU) {
    return { ok: false, code: 'MIXED_ALPHABET' };
  }
  return { ok: true, value: { sequence: cleaned, alphabet: hasU ? 'rna' : 'dna' } };
}

/** Комплементарное основание пары (DR-2: A-T/A-U, G-C). */
export function complementBase(base: BaseSymbol, alphabet: Alphabet): BaseSymbol {
  if (base === 'A') return alphabet === 'rna' ? 'U' : 'T';
  if (base === 'T' || base === 'U') return 'A';
  if (base === 'G') return 'C';
  return 'G';
}

/** Комплементарная цепь, выровненная под исходную (антипараллельно: 3'-…-5'). */
export function complement(sequence: string, alphabet: Alphabet): string {
  let out = '';
  for (const ch of sequence.toUpperCase()) {
    out += complementBase(ch as BaseSymbol, alphabet);
  }
  return out;
}

export function reverseComplement(sequence: string, alphabet: Alphabet): string {
  return complement(sequence, alphabet).split('').reverse().join('');
}

/** FR-4: GC-состав в процентах с одним знаком. */
export function gcContent(sequence: string): number {
  const seq = sequence.toUpperCase();
  if (seq.length === 0) return 0;
  let gc = 0;
  for (const ch of seq) {
    if (ch === 'G' || ch === 'C') gc += 1;
  }
  return Math.round((gc / seq.length) * 1000) / 10;
}

/** FR-4: оценка молекулярной массы (сумма средних масс нуклеотидных остатков), Да. */
export function molecularMass(sequence: string, alphabet: Alphabet): number {
  const table = alphabet === 'rna' ? RNA_RESIDUE_MASS : DNA_RESIDUE_MASS;
  let mass = 0;
  for (const ch of sequence.toUpperCase()) {
    mass += table[ch as BaseSymbol] ?? 0;
  }
  return Math.round(mass * 10) / 10;
}

export interface MeltingTemp {
  value: number;
  method: 'wallace' | 'chester-marshak';
}

/**
 * FR-4: оценка Tm.
 * ≤ 14 нт — правило Уоллеса: 2·(A+T/U) + 4·(G+C).
 * > 14 нт — оценка Честера–Маршака: 64,9 + 41·(GC − 16,4)/N.
 */
export function meltingTemp(sequence: string): MeltingTemp {
  const seq = sequence.toUpperCase();
  if (seq.length === 0) return { value: 0, method: 'wallace' };
  let at = 0;
  let gc = 0;
  for (const ch of seq) {
    if (ch === 'G' || ch === 'C') gc += 1;
    else if (ch === 'A' || ch === 'T' || ch === 'U') at += 1;
  }
  if (seq.length <= 14) {
    return { value: 2 * at + 4 * gc, method: 'wallace' };
  }
  const value = 64.9 + (41 * (gc - 16.4)) / seq.length;
  return { value: Math.round(value * 10) / 10, method: 'chester-marshak' };
}

/**
 * DR-1…3: допустимо ли соседство двух оснований в одной цепи.
 * Комплементарность — свойство пар между цепями (DR-2), а не соседей одной цепи:
 * в одной цепи допустимо любое соседство, кроме смешения T и U.
 */
export function canJoin(left: BaseSymbol, right: BaseSymbol): DomainResult {
  if ((left === 'T' && right === 'U') || (left === 'U' && right === 'T')) {
    return { ok: false, code: 'MIXED_ALPHABET' };
  }
  return { ok: true };
}

/**
 * DR-2: проверка комплементарности при подборе пары «шаблон — кандидат».
 * Возвращает отказ с ожидаемым основанием, если пара неверна.
 */
export function checkComplement(
  template: BaseSymbol,
  candidate: BaseSymbol,
  alphabet: Alphabet,
): DomainResult {
  const expected = complementBase(template, alphabet);
  if (candidate !== expected) {
    return {
      ok: false,
      code: 'COMPLEMENT_MISMATCH',
      params: { template, expected, actual: candidate },
    };
  }
  return { ok: true };
}

export function nucleotideName(symbol: BaseSymbol): string {
  return NUCLEOTIDES[symbol].name;
}
