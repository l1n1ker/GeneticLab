// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Справочник аминокислот (NFR-4). Свойства — учебные, справочные.

export interface AminoAcid {
  code1: string;
  code3: string;
  name: string;
  polarity: 'nonpolar' | 'polar';
  charge: 'negative' | 'positive' | 'neutral';
}

export const AMINO_ACIDS: Readonly<Record<string, AminoAcid>> = {
  A: { code1: 'A', code3: 'Ala', name: 'Аланин', polarity: 'nonpolar', charge: 'neutral' },
  R: { code1: 'R', code3: 'Arg', name: 'Аргинин', polarity: 'polar', charge: 'positive' },
  N: { code1: 'N', code3: 'Asn', name: 'Аспарагин', polarity: 'polar', charge: 'neutral' },
  D: {
    code1: 'D',
    code3: 'Asp',
    name: 'Аспарагиновая кислота',
    polarity: 'polar',
    charge: 'negative',
  },
  C: { code1: 'C', code3: 'Cys', name: 'Цистеин', polarity: 'polar', charge: 'neutral' },
  Q: { code1: 'Q', code3: 'Gln', name: 'Глутамин', polarity: 'polar', charge: 'neutral' },
  E: {
    code1: 'E',
    code3: 'Glu',
    name: 'Глутаминовая кислота',
    polarity: 'polar',
    charge: 'negative',
  },
  G: { code1: 'G', code3: 'Gly', name: 'Глицин', polarity: 'nonpolar', charge: 'neutral' },
  H: { code1: 'H', code3: 'His', name: 'Гистидин', polarity: 'polar', charge: 'positive' },
  I: { code1: 'I', code3: 'Ile', name: 'Изолейцин', polarity: 'nonpolar', charge: 'neutral' },
  L: { code1: 'L', code3: 'Leu', name: 'Лейцин', polarity: 'nonpolar', charge: 'neutral' },
  K: { code1: 'K', code3: 'Lys', name: 'Лизин', polarity: 'polar', charge: 'positive' },
  M: { code1: 'M', code3: 'Met', name: 'Метионин', polarity: 'nonpolar', charge: 'neutral' },
  F: { code1: 'F', code3: 'Phe', name: 'Фенилаланин', polarity: 'nonpolar', charge: 'neutral' },
  P: { code1: 'P', code3: 'Pro', name: 'Пролин', polarity: 'nonpolar', charge: 'neutral' },
  S: { code1: 'S', code3: 'Ser', name: 'Серин', polarity: 'polar', charge: 'neutral' },
  T: { code1: 'T', code3: 'Thr', name: 'Треонин', polarity: 'polar', charge: 'neutral' },
  W: { code1: 'W', code3: 'Trp', name: 'Триптофан', polarity: 'nonpolar', charge: 'neutral' },
  Y: { code1: 'Y', code3: 'Tyr', name: 'Тирозин', polarity: 'polar', charge: 'neutral' },
  V: { code1: 'V', code3: 'Val', name: 'Валин', polarity: 'nonpolar', charge: 'neutral' },
};

export const STOP_AMINO_ACID: AminoAcid = {
  code1: '*',
  code3: 'Stop',
  name: 'Стоп-кодон',
  polarity: 'nonpolar',
  charge: 'neutral',
};
