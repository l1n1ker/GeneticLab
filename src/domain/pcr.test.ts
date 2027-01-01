// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тесты ПЦР (FR-22…24).

import { pcrCopies, runPcr } from './pcr';
import { reverseComplement } from './sequence';

// Матрица: прямой праймер AAAATG (0..5), сайт обратного праймера CGGGTTT (8..14)
const MATRIX = 'AAAATGCCCGGGTTT';
const FORWARD = 'AAAATG';
const REVERSE = reverseComplement('CGGGTTT', 'dna'); // AAACCCG

describe('FR-22 / FR-23: ПЦР', () => {
  it('находит сайты отжига и считает ампликон и копии 2^N', () => {
    const r = runPcr(MATRIX, FORWARD, REVERSE, 10);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.amplicon).toBe(MATRIX);
    expect(r.ampliconLength).toBe(15);
    expect(r.copies).toBe(1024);
    expect(r.forwardPos).toBe(0);
    expect(r.reverseEndPos).toBe(15);
  });

  it('0 циклов → 1 копия', () => {
    const r = runPcr(MATRIX, FORWARD, REVERSE, 0);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.copies).toBe(1);
  });

  it('FR-24: Tm праймеров указан с методом', () => {
    const r = runPcr(MATRIX, FORWARD, REVERSE, 5);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    // AAAATG: 5 A + 1 G → 2·5 + 4·1 = 14 °C (Уоллес, 6 нт ≤ 14)
    expect(r.forwardTm).toEqual({ value: 14, method: 'wallace' });
    expect(r.reverseTm.method).toBe('wallace');
  });

  it('прямой праймер не найден → NO_PRIMER_SITE', () => {
    const r = runPcr(MATRIX, 'TTTTTT', REVERSE, 10);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe('NO_PRIMER_SITE');
      expect(r.params).toMatchObject({ primer: 'TTTTTT' });
    }
  });

  it('обратный праймер не найден → NO_PRIMER_SITE', () => {
    const r = runPcr(MATRIX, FORWARD, 'GGGGGG', 10);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('NO_PRIMER_SITE');
  });

  it('праймеры указывают не в ту сторону → PRIMER_DIRECTION', () => {
    // Обратный сайт до прямого
    const swappedMatrix = 'CGGGTTTAAAATG';
    const r = runPcr(swappedMatrix, FORWARD, REVERSE, 10);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('PRIMER_DIRECTION');
  });

  it('недопустимое число циклов → INVALID_CYCLES', () => {
    const r = runPcr(MATRIX, FORWARD, REVERSE, -1);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('INVALID_CYCLES');
  });

  it('pcrCopies(12) = 4096', () => {
    expect(pcrCopies(12)).toBe(4096);
  });
});
