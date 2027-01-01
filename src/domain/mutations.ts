// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: мутации и их последствия (FR-17…20, DR-7).

import { transcribe, translate } from './centralDogma';
import { codonToAminoAcid, getAminoAcid } from './data/codons';
import { type BaseSymbol, DNA_ALPHABET, NUCLEOTIDES } from './data/nucleotides';
import type { DomainError } from './errors';
import { normalizeSequence } from './sequence';

export type MutationKind = 'substitution' | 'insertion' | 'deletion';
export type MutationEffect = 'silent' | 'missense' | 'nonsense' | 'frameshift' | 'outside-orf';

export interface MutationInput {
  kind: MutationKind;
  /** 0-based позиция: заменяемый/удаляемый нуклеотид или место вставки перед позицией. */
  position: number;
  /** Новое основание для substitution / вставляемое основание для insertion. */
  base?: BaseSymbol;
  /** Длина удаления для deletion (по умолчанию 1). */
  length?: number;
}

export interface MutationResult {
  ok: true;
  kind: MutationKind;
  position: number;
  before: string;
  after: string;
  mutated: string;
  effect: MutationEffect;
  codonBefore: string | null;
  codonAfter: string | null;
  aaBefore: string | null;
  aaAfter: string | null;
  proteinBefore: string[];
  proteinAfter: string[];
}

function toDna(sequence: string): { ok: true; dna: string } | DomainError {
  const norm = normalizeSequence(sequence);
  if (!norm.ok) return norm;
  return {
    ok: true,
    dna:
      norm.value.alphabet === 'rna' ? norm.value.sequence.replace(/U/g, 'T') : norm.value.sequence,
  };
}

interface ProteinInfo {
  aa: string[];
  codons: Array<{ index: number; bases: string; code3: string; isStop: boolean }>;
  startIndex: number | null;
  stopFound: boolean;
}

function proteinInfo(dna: string): ProteinInfo | null {
  const t = transcribe(dna);
  if (!t.ok) return null;
  const tr = translate(t.mrna);
  if (!tr.ok) return null;
  return {
    aa: tr.aminoAcids.map((c) => c.code3),
    codons: tr.codons.map((c) => ({
      index: c.index,
      bases: c.bases,
      code3: c.code3,
      isStop: c.isStop,
    })),
    startIndex: tr.startIndex,
    stopFound: tr.stopFound,
  };
}

function isDnaBase(value: string): value is BaseSymbol {
  return (DNA_ALPHABET as readonly string[]).includes(value);
}

function codonAfterMutation(
  dna: string,
  originIndex: number,
): { codon: string; code3: string; isStop: boolean } | null {
  const t = transcribe(dna);
  if (!t.ok) return null;
  const bases = t.mrna.slice(originIndex, originIndex + 3);
  if (bases.length !== 3) return null;
  const code1 = codonToAminoAcid(bases);
  if (!code1) return null;
  const aa = getAminoAcid(code1);
  return { codon: bases, code3: aa.code3, isStop: code1 === '*' };
}

/**
 * FR-17 / FR-18: применить мутацию к ДНК-последовательности и классифицировать эффект.
 * substitution: silent / missense / nonsense (или outside-orf вне кодирующей рамки).
 * insertion/deletion: frameshift при длине не кратной 3, иначе silent / nonsense / missense.
 */
export function applyMutation(
  sequence: string,
  input: MutationInput,
): MutationResult | DomainError {
  const dnaResult = toDna(sequence);
  if (!dnaResult.ok) return dnaResult;
  const dna = dnaResult.dna;

  if (!Number.isInteger(input.position)) {
    return { ok: false, code: 'INVALID_POSITION', params: { position: input.position } };
  }

  let mutated: string;
  let before: string;
  let after: string;
  let unitLength = 1;

  if (input.kind === 'substitution') {
    if (input.position < 0 || input.position >= dna.length) {
      return { ok: false, code: 'INVALID_POSITION', params: { position: input.position } };
    }
    const base = input.base ?? '';
    if (!isDnaBase(base)) {
      return { ok: false, code: 'INVALID_BASE', params: { base } };
    }
    before = dna[input.position];
    after = base;
    mutated = dna.slice(0, input.position) + base + dna.slice(input.position + 1);
  } else if (input.kind === 'insertion') {
    if (input.position < 0 || input.position > dna.length) {
      return { ok: false, code: 'INVALID_POSITION', params: { position: input.position } };
    }
    const base = input.base ?? '';
    if (!isDnaBase(base)) {
      return { ok: false, code: 'INVALID_BASE', params: { base } };
    }
    before = '';
    after = base;
    mutated = dna.slice(0, input.position) + base + dna.slice(input.position);
  } else {
    const len = input.length ?? 1;
    if (!Number.isInteger(len) || len < 1) {
      return { ok: false, code: 'INVALID_POSITION', params: { position: input.position } };
    }
    if (input.position < 0 || input.position + len > dna.length) {
      return { ok: false, code: 'INVALID_POSITION', params: { position: input.position } };
    }
    unitLength = len;
    before = dna.slice(input.position, input.position + len);
    after = '';
    mutated = dna.slice(0, input.position) + dna.slice(input.position + len);
  }

  const original = proteinInfo(dna);
  const changed = proteinInfo(mutated);
  if (!original || !changed) {
    return { ok: false, code: 'INVALID_ALPHABET' };
  }
  if (original.startIndex === null) {
    return { ok: false, code: 'NO_START_CODON' };
  }

  let effect: MutationEffect;
  let codonBefore: string | null = null;
  let codonAfter: string | null = null;
  let aaBefore: string | null = null;
  let aaAfter: string | null = null;

  if (input.kind === 'substitution') {
    const codon = original.codons.find(
      (c) => c.index <= input.position && input.position < c.index + 3,
    );
    if (!codon) {
      effect = 'outside-orf';
    } else {
      const next = codonAfterMutation(mutated, codon.index);
      codonBefore = codon.bases;
      codonAfter = next ? next.codon : null;
      aaBefore = codon.code3;
      aaAfter = next ? next.code3 : null;
      if (!next) {
        effect = 'outside-orf';
      } else if (next.isStop && !codon.isStop) {
        effect = 'nonsense';
      } else if (next.code3 === codon.code3) {
        effect = 'silent';
      } else {
        effect = 'missense';
      }
    }
  } else if (unitLength % 3 !== 0) {
    effect = 'frameshift';
  } else if (original.aa.join('|') === changed.aa.join('|')) {
    effect = 'silent';
  } else if (changed.stopFound && changed.aa.length < original.aa.length) {
    effect = 'nonsense';
  } else {
    effect = 'missense';
  }

  return {
    ok: true,
    kind: input.kind,
    position: input.position,
    before,
    after,
    mutated,
    effect,
    codonBefore,
    codonAfter,
    aaBefore,
    aaAfter,
    proteinBefore: original.aa,
    proteinAfter: changed.aa,
  };
}

export interface SubstitutionOption {
  base: BaseSymbol;
  effect: MutationEffect;
  aaBefore: string | null;
  aaAfter: string | null;
}

/** FR-19: все возможные однонуклеотидные замены в позиции с их эффектами. */
export function possibleSubstitutions(
  sequence: string,
  position: number,
): { ok: true; options: SubstitutionOption[] } | DomainError {
  const dnaResult = toDna(sequence);
  if (!dnaResult.ok) return dnaResult;
  const dna = dnaResult.dna;
  if (position < 0 || position >= dna.length) {
    return { ok: false, code: 'INVALID_POSITION', params: { position } };
  }
  const original = dna[position];
  const options: SubstitutionOption[] = [];
  for (const base of DNA_ALPHABET) {
    if (base === original) continue;
    const r = applyMutation(dna, { kind: 'substitution', position, base });
    if (!r.ok) continue;
    options.push({
      base,
      effect: r.effect,
      aaBefore: r.aaBefore,
      aaAfter: r.aaAfter,
    });
  }
  return { ok: true, options };
}

export function nucleotideDisplay(base: string): string {
  return isDnaBase(base) ? NUCLEOTIDES[base].name : base;
}
