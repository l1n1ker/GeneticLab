// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: поиск открытых рамок считывания по 6 рамкам (FR-14, FR-30).

import { CODON_TABLE, getAminoAcid } from './data/codons';
import type { DomainError } from './errors';
import { normalizeSequence, reverseComplement } from './sequence';

export interface Orf {
  strand: 'sense' | 'antisense';
  frame: 0 | 1 | 2;
  /** Координаты на исходной (смысловой) последовательности: [start, end). */
  start: number;
  end: number;
  /** ДНК-последовательность ORF 5'→3' в её собственной ориентации, включая стоп-кодон. */
  dna: string;
  /** Аминокислоты (трёхбуквенные коды) через дефис, без стоп-кодона. */
  protein: string;
  /** Число аминокислот без стоп-кодона. */
  lengthAa: number;
}

const STOP_CODONS = new Set(['TAA', 'TAG', 'TGA']);

function toDna(sequence: string): { ok: true; dna: string } | DomainError {
  const norm = normalizeSequence(sequence);
  if (!norm.ok) return norm;
  return {
    ok: true,
    dna:
      norm.value.alphabet === 'rna' ? norm.value.sequence.replace(/U/g, 'T') : norm.value.sequence,
  };
}

function scanStrand(dna: string, strand: 'sense' | 'antisense'): Orf[] {
  const L = dna.length;
  const orfs: Orf[] = [];
  for (let frame = 0; frame < 3; frame += 1) {
    let i = frame;
    while (i + 3 <= L) {
      const codon = dna.slice(i, i + 3);
      if (codon !== 'ATG') {
        i += 3;
        continue;
      }
      let j = i + 3;
      // Старт-кодон ATG кодирует Met и входит в белок.
      const aa: string[] = [getAminoAcid('M').code3];
      let stopIndex: number | null = null;
      while (j + 3 <= L) {
        const c = dna.slice(j, j + 3);
        if (STOP_CODONS.has(c)) {
          stopIndex = j;
          break;
        }
        aa.push(getAminoAcid(codonToCode1(c)).code3);
        j += 3;
      }
      if (stopIndex === null) {
        // Незавершённая рамка (без стоп-кодона) — не выдаём за полноценный ORF (P1).
        break;
      }
      const dnaOrf = dna.slice(i, stopIndex + 3);
      const protein = aa.join('-');
      if (strand === 'sense') {
        orfs.push({
          strand,
          frame: frame as 0 | 1 | 2,
          start: i,
          end: stopIndex + 3,
          dna: dnaOrf,
          protein,
          lengthAa: aa.length,
        });
      } else {
        const origStart = L - (stopIndex + 3);
        const origEnd = L - i;
        orfs.push({
          strand,
          frame: frame as 0 | 1 | 2,
          start: origStart,
          end: origEnd,
          dna: dnaOrf,
          protein,
          lengthAa: aa.length,
        });
      }
      i = stopIndex + 3;
    }
  }
  return orfs;
}

function codonToCode1(codon: string): string {
  const rna = codon.replace(/T/g, 'U');
  // Таблица напрямую, без лишних преобразований.
  return CODON_TABLE[rna];
}

/** FR-14/FR-30: все завершённые ORF (от ATG до стоп-кодона) в 6 рамках. */
export function findOrfs(sequence: string): { ok: true; orfs: Orf[] } | DomainError {
  const d = toDna(sequence);
  if (!d.ok) return d;
  const sense = scanStrand(d.dna, 'sense');
  const rc = reverseComplement(d.dna, 'dna');
  const antisense = scanStrand(rc, 'antisense');
  return { ok: true, orfs: [...sense, ...antisense] };
}

/** FR-30: длиннейший ORF (null — нет завершённых ORF). */
export function findLongestOrf(orfs: Orf[]): Orf | null {
  if (orfs.length === 0) return null;
  let best = orfs[0];
  for (const o of orfs) {
    if (
      o.lengthAa > best.lengthAa ||
      (o.lengthAa === best.lengthAa && o.end - o.start > best.end - best.start)
    ) {
      best = o;
    }
  }
  return best;
}
