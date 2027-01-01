// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: сравнение последовательностей — глобальное выравнивание
// (Нидлман–Вунш, линейный штраф за гэп) (FR-33).

import type { DomainError } from './errors';
import { normalizeSequence } from './sequence';

export interface AlignmentResult {
  ok: true;
  alignedA: string;
  alignedB: string;
  matches: number;
  mismatches: number;
  gaps: number;
  /** % идентичности = совпадения / длина выравнивания × 100. */
  identityPercent: number;
  score: number;
}

export const ALIGNMENT_MATCH = 2;
export const ALIGNMENT_MISMATCH = -1;
export const ALIGNMENT_GAP = -2;
export const ALIGNMENT_MAX_LEN = 1200;

/**
 * FR-33: глобальное выравнивание двух нуклеотидных последовательностей.
 * Ограничение длины — 1200 нт (защита от O(n·m) переполнения памяти).
 */
export function globalAlignment(aInput: string, bInput: string): AlignmentResult | DomainError {
  const na = normalizeSequence(aInput);
  if (!na.ok) return na;
  const nb = normalizeSequence(bInput);
  if (!nb.ok) return nb;
  const toDna = (s: string, alphabet: string) => (alphabet === 'rna' ? s.replace(/U/g, 'T') : s);
  const a = toDna(na.value.sequence, na.value.alphabet);
  const b = toDna(nb.value.sequence, nb.value.alphabet);

  if (a.length > ALIGNMENT_MAX_LEN || b.length > ALIGNMENT_MAX_LEN) {
    return { ok: false, code: 'TOO_LONG', params: { max: ALIGNMENT_MAX_LEN } };
  }

  const n = a.length;
  const m = b.length;
  const score: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  const trace: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  // trace: 1 — диагональ (a[i-1] к b[j-1]), 2 — вверх (гэп в b), 3 — влево (гэп в a)

  for (let i = 0; i <= n; i += 1) {
    score[i][0] = i * ALIGNMENT_GAP;
    trace[i][0] = 2;
  }
  for (let j = 0; j <= m; j += 1) {
    score[0][j] = j * ALIGNMENT_GAP;
    trace[0][j] = 3;
  }

  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      const diag =
        score[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? ALIGNMENT_MATCH : ALIGNMENT_MISMATCH);
      const up = score[i - 1][j] + ALIGNMENT_GAP;
      const left = score[i][j - 1] + ALIGNMENT_GAP;
      let best = diag;
      let dir = 1;
      if (up > best) {
        best = up;
        dir = 2;
      }
      if (left > best) {
        best = left;
        dir = 3;
      }
      score[i][j] = best;
      trace[i][j] = dir;
    }
  }

  let i = n;
  let j = m;
  const outA: string[] = [];
  const outB: string[] = [];
  let matches = 0;
  let mismatches = 0;
  let gaps = 0;
  while (i > 0 || j > 0) {
    const dir = trace[i][j];
    if (dir === 1) {
      const ca = a[i - 1];
      const cb = b[j - 1];
      outA.push(ca);
      outB.push(cb);
      if (ca === cb) matches += 1;
      else mismatches += 1;
      i -= 1;
      j -= 1;
    } else if (dir === 2) {
      outA.push(a[i - 1]);
      outB.push('-');
      gaps += 1;
      i -= 1;
    } else {
      outA.push('-');
      outB.push(b[j - 1]);
      gaps += 1;
      j -= 1;
    }
  }
  const alignedA = outA.reverse().join('');
  const alignedB = outB.reverse().join('');
  const alignmentLength = alignedA.length;
  const identityPercent =
    alignmentLength === 0 ? 0 : Math.round((matches / alignmentLength) * 1000) / 10;

  return {
    ok: true,
    alignedA,
    alignedB,
    matches,
    mismatches,
    gaps,
    identityPercent,
    score: score[n][m],
  };
}
