// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: GC-профиль скользящим окном (FR-31).

import type { DomainError } from './errors';
import { gcContent, normalizeSequence } from './sequence';

export interface GcWindow {
  start: number;
  end: number;
  gc: number;
}

export interface GcProfileResult {
  ok: true;
  windowSize: number;
  step: number;
  windows: GcWindow[];
  min: number;
  max: number;
  average: number;
}

/** FR-31: GC-состав скользящим окном. Окно не больше длины последовательности. */
export function gcProfile(
  sequence: string,
  windowSize = 30,
  step = 10,
): GcProfileResult | DomainError {
  const norm = normalizeSequence(sequence);
  if (!norm.ok) return norm;
  const seq = norm.value.sequence;
  if (!Number.isInteger(windowSize) || windowSize < 1) {
    return { ok: false, code: 'INVALID_POSITION', params: { position: windowSize } };
  }
  if (!Number.isInteger(step) || step < 1) {
    return { ok: false, code: 'INVALID_POSITION', params: { position: step } };
  }
  const win = Math.min(windowSize, seq.length);
  const windows: GcWindow[] = [];
  for (let start = 0; start + win <= seq.length; start += step) {
    const slice = seq.slice(start, start + win);
    windows.push({ start, end: start + win, gc: gcContent(slice) });
  }
  const values = windows.map((w) => w.gc);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const average = Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
  return { ok: true, windowSize: win, step, windows, min, max, average };
}
