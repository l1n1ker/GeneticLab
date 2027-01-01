// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: центральная догма — транскрипция и трансляция (FR-11…13, DR-4…5).

import { CODON_TABLE, degeneracyOf, getAminoAcid, START_CODON } from './data/codons';
import type { DomainError } from './errors';
import { normalizeSequence } from './sequence';

export interface CodonView {
  /** Позиция первого нуклеотида кодона в мРНК (0-based). */
  index: number;
  bases: string;
  code1: string;
  code3: string;
  name: string;
  isStop: boolean;
  degeneracy: number;
}

/** FR-11: ДНК (смысловая цепь) → мРНК: замена T→U. РНК на входе возвращается как есть. */
export function transcribe(input: string): { ok: true; mrna: string } | DomainError {
  const norm = normalizeSequence(input);
  if (!norm.ok) return norm;
  if (norm.value.alphabet === 'rna') {
    return { ok: true, mrna: norm.value.sequence };
  }
  return { ok: true, mrna: norm.value.sequence.replace(/T/g, 'U') };
}

export interface TranslationResult {
  ok: true;
  mrna: string;
  /** Кодоны от старт-кодона AUG до стоп-кодона включительно. */
  codons: CodonView[];
  /** Аминокислоты без стоп-кодона. */
  aminoAcids: CodonView[];
  startFound: boolean;
  stopFound: boolean;
  /** Позиция старт-кодона в нуклеотидах (0-based); null — старт не найден. */
  startIndex: number | null;
  /** Число нуклеотидов неполного кодона в конце (0…2), если стоп не найден. */
  incompleteTail: number;
}

/**
 * FR-12 / DR-4…5: трансляция мРНК по стандартной таблице NCBI 1.
 * Начинается с ближайшего AUG; стоп-кодоны UAA/UAG/UGA завершают белок.
 * Если на входе ДНК-последовательность (T), она сначала транскрибируется.
 */
export function translate(input: string): TranslationResult | DomainError {
  const norm = normalizeSequence(input);
  if (!norm.ok) return norm;
  const mrna =
    norm.value.alphabet === 'rna' ? norm.value.sequence : norm.value.sequence.replace(/T/g, 'U');
  const startIndex = mrna.indexOf(START_CODON);
  if (startIndex === -1) {
    return {
      ok: true,
      mrna,
      codons: [],
      aminoAcids: [],
      startFound: false,
      stopFound: false,
      startIndex: null,
      incompleteTail: 0,
    };
  }
  const codons: CodonView[] = [];
  let stopFound = false;
  let i = startIndex;
  for (; i + 3 <= mrna.length; i += 3) {
    const bases = mrna.slice(i, i + 3);
    const code1 = CODON_TABLE[bases];
    if (!code1) {
      return { ok: false, code: 'INVALID_SYMBOL', params: { symbol: bases, position: i + 1 } };
    }
    const aa = getAminoAcid(code1);
    const isStop = code1 === '*';
    codons.push({
      index: i,
      bases,
      code1,
      code3: aa.code3,
      name: aa.name,
      isStop,
      degeneracy: degeneracyOf(code1),
    });
    if (isStop) {
      stopFound = true;
      i += 3;
      break;
    }
  }
  const incompleteTail = stopFound ? 0 : mrna.length - i;
  return {
    ok: true,
    mrna,
    codons,
    aminoAcids: codons.filter((c) => !c.isStop),
    startFound: true,
    stopFound,
    startIndex,
    incompleteTail,
  };
}
