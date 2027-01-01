// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Стандартная генетическая таблица — NCBI Genetic Code, table 1 (public domain).
// https://www.ncbi.nlm.nih.gov/Taxonomy/Utils/wprintgc.cgi

import { AMINO_ACIDS, type AminoAcid, STOP_AMINO_ACID } from './aminoAcids';

export const START_CODON = 'AUG';
export const STOP_CODONS: readonly string[] = ['UAA', 'UAG', 'UGA'];

/** 64 RNA-кодона → однобуквенный код аминокислоты или '*' (стоп). */
export const CODON_TABLE: Readonly<Record<string, string>> = {
  UUU: 'F',
  UUC: 'F',
  UUA: 'L',
  UUG: 'L',
  CUU: 'L',
  CUC: 'L',
  CUA: 'L',
  CUG: 'L',
  AUU: 'I',
  AUC: 'I',
  AUA: 'I',
  AUG: 'M',
  GUU: 'V',
  GUC: 'V',
  GUA: 'V',
  GUG: 'V',
  UCU: 'S',
  UCC: 'S',
  UCA: 'S',
  UCG: 'S',
  CCU: 'P',
  CCC: 'P',
  CCA: 'P',
  CCG: 'P',
  ACU: 'T',
  ACC: 'T',
  ACA: 'T',
  ACG: 'T',
  GCU: 'A',
  GCC: 'A',
  GCA: 'A',
  GCG: 'A',
  UAU: 'Y',
  UAC: 'Y',
  UAA: '*',
  UAG: '*',
  CAU: 'H',
  CAC: 'H',
  CAA: 'Q',
  CAG: 'Q',
  AAU: 'N',
  AAC: 'N',
  AAA: 'K',
  AAG: 'K',
  GAU: 'D',
  GAC: 'D',
  GAA: 'E',
  GAG: 'E',
  UGU: 'C',
  UGC: 'C',
  UGA: '*',
  UGG: 'W',
  CGU: 'R',
  CGC: 'R',
  CGA: 'R',
  CGG: 'R',
  AGU: 'S',
  AGC: 'S',
  AGA: 'R',
  AGG: 'R',
  GGU: 'G',
  GGC: 'G',
  GGA: 'G',
  GGG: 'G',
};

const DEGENERACY: Readonly<Record<string, number>> = (() => {
  const counts: Record<string, number> = {};
  for (const code1 of Object.values(CODON_TABLE)) {
    counts[code1] = (counts[code1] ?? 0) + 1;
  }
  return counts;
})();

export function codonToAminoAcid(codon: string): string | null {
  return CODON_TABLE[codon.toUpperCase()] ?? null;
}

export function getAminoAcid(code1: string): AminoAcid {
  if (code1 === '*') return STOP_AMINO_ACID;
  const aa = AMINO_ACIDS[code1];
  if (!aa) throw new Error(`Unknown amino acid code: ${code1}`);
  return aa;
}

/** Сколько кодонов кодируют эту аминокислоту (вырожденность, FR-13). */
export function degeneracyOf(code1: string): number {
  return DEGENERACY[code1] ?? 0;
}

export const CODON_COUNT = Object.keys(CODON_TABLE).length;
