// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Справочник нуклеотидов (NFR-4, SPEC.md раздел 6.1).
// Массы остатков — средние значения для олигонуклеотидов (оценка, Да).

export type BaseSymbol = 'A' | 'T' | 'G' | 'C' | 'U';
export type Alphabet = 'dna' | 'rna';

export interface Nucleotide {
  symbol: BaseSymbol;
  name: string;
  /** Комплементарное основание (DR-2: A-T / A-U, G-C; только между цепями). */
  complement: BaseSymbol;
  kind: 'purine' | 'pyrimidine';
  color: string;
  alphabet: Alphabet;
}

export const NUCLEOTIDES: Readonly<Record<BaseSymbol, Nucleotide>> = {
  A: {
    symbol: 'A',
    name: 'Аденин',
    complement: 'T',
    kind: 'purine',
    color: '#22c55e',
    alphabet: 'dna',
  },
  T: {
    symbol: 'T',
    name: 'Тимин',
    complement: 'A',
    kind: 'pyrimidine',
    color: '#ef4444',
    alphabet: 'dna',
  },
  G: {
    symbol: 'G',
    name: 'Гуанин',
    complement: 'C',
    kind: 'purine',
    color: '#eab308',
    alphabet: 'dna',
  },
  C: {
    symbol: 'C',
    name: 'Цитозин',
    complement: 'G',
    kind: 'pyrimidine',
    color: '#3b82f6',
    alphabet: 'dna',
  },
  U: {
    symbol: 'U',
    name: 'Урацил',
    complement: 'A',
    kind: 'pyrimidine',
    color: '#f97316',
    alphabet: 'rna',
  },
};

export const DNA_ALPHABET: readonly BaseSymbol[] = ['A', 'T', 'G', 'C'];
export const RNA_ALPHABET: readonly BaseSymbol[] = ['A', 'U', 'G', 'C'];
export const PALETTE_ORDER: readonly BaseSymbol[] = ['A', 'T', 'G', 'C', 'U'];

/** Средние массы нуклеотидных остатков, Да (оценка для ssDNA/RNA). */
export const DNA_RESIDUE_MASS: Readonly<Record<BaseSymbol, number>> = {
  A: 313.21,
  T: 304.2,
  G: 329.21,
  C: 289.18,
  U: 0,
};

export const RNA_RESIDUE_MASS: Readonly<Record<BaseSymbol, number>> = {
  A: 329.21,
  U: 306.17,
  G: 345.21,
  C: 305.18,
  T: 0,
};
