// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: ПЦР и количественный анализ (FR-22…24).

import type { DomainError } from './errors';
import { type MeltingTemp, meltingTemp, normalizeSequence, reverseComplement } from './sequence';

export interface PcrResult {
  ok: true;
  amplicon: string;
  ampliconLength: number;
  copies: number;
  cycles: number;
  forwardPos: number;
  reverseEndPos: number;
  forwardTm: MeltingTemp;
  reverseTm: MeltingTemp;
}

export const MAX_PCR_CYCLES = 60;

/**
 * FR-22: ПЦР по матрице (смысловая цепь 5'→3') и паре праймеров.
 * Прямой праймер совпадает с участком смысловой цепи; обратный праймер
 * комплементарен участку ниже по цепи (на матрице ищется его обратный комплемент).
 * FR-23: число копий ампликона = 2^cycles.
 */
export function runPcr(
  matrixInput: string,
  forwardInput: string,
  reverseInput: string,
  cycles: number,
): PcrResult | DomainError {
  const matrixNorm = normalizeSequence(matrixInput);
  if (!matrixNorm.ok) return matrixNorm;
  const matrix =
    matrixNorm.value.alphabet === 'rna'
      ? matrixNorm.value.sequence.replace(/U/g, 'T')
      : matrixNorm.value.sequence;

  const fwdNorm = normalizeSequence(forwardInput);
  if (!fwdNorm.ok) return fwdNorm;
  const forward =
    fwdNorm.value.alphabet === 'rna'
      ? fwdNorm.value.sequence.replace(/U/g, 'T')
      : fwdNorm.value.sequence;

  const revNorm = normalizeSequence(reverseInput);
  if (!revNorm.ok) return revNorm;
  const reverse =
    revNorm.value.alphabet === 'rna'
      ? revNorm.value.sequence.replace(/U/g, 'T')
      : revNorm.value.sequence;

  if (!Number.isInteger(cycles) || cycles < 0 || cycles > MAX_PCR_CYCLES) {
    return { ok: false, code: 'INVALID_CYCLES', params: { cycles } };
  }

  const forwardPos = matrix.indexOf(forward);
  if (forwardPos === -1) {
    return { ok: false, code: 'NO_PRIMER_SITE', params: { primer: forward } };
  }

  const rcReverse = reverseComplement(reverse, 'dna');
  const reversePos = matrix.indexOf(rcReverse);
  if (reversePos === -1) {
    return { ok: false, code: 'NO_PRIMER_SITE', params: { primer: reverse } };
  }

  const reverseEndPos = reversePos + rcReverse.length;
  if (forwardPos + forward.length > reversePos + rcReverse.length - reverse.length) {
    // Праймеры не образуют корректный ампликон: перекрываются или указывают не в ту сторону.
    return { ok: false, code: 'PRIMER_DIRECTION' };
  }
  if (reverseEndPos <= forwardPos + forward.length) {
    return { ok: false, code: 'PRIMER_DIRECTION' };
  }

  const amplicon = matrix.slice(forwardPos, reverseEndPos);
  return {
    ok: true,
    amplicon,
    ampliconLength: amplicon.length,
    copies: 2 ** cycles,
    cycles,
    forwardPos,
    reverseEndPos,
    forwardTm: meltingTemp(forward),
    reverseTm: meltingTemp(reverse),
  };
}

/** FR-23: число копий ампликона после N циклов. */
export function pcrCopies(cycles: number): number {
  return 2 ** cycles;
}
