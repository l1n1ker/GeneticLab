// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: кодонный профиль (FR-32).

import { CODON_TABLE, getAminoAcid } from './data/codons';
import type { DomainError } from './errors';
import { normalizeSequence } from './sequence';

export interface CodonUsageEntry {
  codon: string;
  count: number;
  aminoAcid: string;
}

export interface CodonUsageResult {
  ok: true;
  total: number;
  entries: CodonUsageEntry[];
}

/**
 * FR-32: частота кодонов в последовательности.
 * Кодоны читаются в рамке 0 (с 1-го нуклеотида); РНК-последовательность
 * предварительно приводится к ДНК-записи.
 */
export function codonUsage(sequence: string): CodonUsageResult | DomainError {
  const norm = normalizeSequence(sequence);
  if (!norm.ok) return norm;
  const dna =
    norm.value.alphabet === 'rna' ? norm.value.sequence.replace(/U/g, 'T') : norm.value.sequence;
  const counts = new Map<string, number>();
  let total = 0;
  for (let i = 0; i + 3 <= dna.length; i += 3) {
    const codonRna = dna.slice(i, i + 3).replace(/T/g, 'U');
    if (!CODON_TABLE[codonRna]) continue;
    counts.set(codonRna, (counts.get(codonRna) ?? 0) + 1);
    total += 1;
  }
  const entries: CodonUsageEntry[] = [...counts.entries()].map(([codon, count]) => ({
    codon,
    count,
    aminoAcid: getAminoAcid(CODON_TABLE[codon]).code3,
  }));
  entries.sort((a, b) => b.count - a.count || a.codon.localeCompare(b.codon));
  return { ok: true, total, entries };
}
