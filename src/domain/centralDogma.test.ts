// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тесты центральной догмы (FR-11, FR-12, FR-13, DR-4, DR-5) и таблицы кодонов.

import { transcribe, translate } from './centralDogma';
import {
  CODON_COUNT,
  CODON_TABLE,
  codonToAminoAcid,
  degeneracyOf,
  START_CODON,
  STOP_CODONS,
} from './data/codons';

describe('таблица кодонов (NCBI table 1)', () => {
  it('содержит 64 кодона', () => {
    expect(CODON_COUNT).toBe(64);
    expect(Object.keys(CODON_TABLE)).toHaveLength(64);
  });

  it('AUG → Met, стоп-кодоны UAA/UAG/UGA', () => {
    expect(codonToAminoAcid('AUG')).toBe('M');
    for (const stop of STOP_CODONS) expect(codonToAminoAcid(stop)).toBe('*');
    expect(START_CODON).toBe('AUG');
  });

  it('вырожденность: Leu — 6 кодонов, Met — 1', () => {
    expect(degeneracyOf('L')).toBe(6);
    expect(degeneracyOf('M')).toBe(1);
    expect(degeneracyOf('*')).toBe(3);
  });
});

describe('FR-11: транскрипция', () => {
  it('ДНК ATGTTTTAA → мРНК AUGUUUUAA', () => {
    expect(transcribe('ATGTTTTAA')).toEqual({ ok: true, mrna: 'AUGUUUUAA' });
  });

  it('РНК на входе не меняется', () => {
    expect(transcribe('AUGUUU')).toEqual({ ok: true, mrna: 'AUGUUU' });
  });

  it('недопустимый символ отклоняется', () => {
    const r = transcribe('ATGX');
    expect(r.ok).toBe(false);
  });
});

describe('FR-12 / DR-4 / DR-5: трансляция', () => {
  it('AUGUUUUAA → Met-Phe-STOP', () => {
    const r = translate('AUGUUUUAA');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.ok).toBe(true);
    if (!('codons' in r)) return;
    expect(r.codons.map((c) => c.code3)).toEqual(['Met', 'Phe', 'Stop']);
    expect(r.aminoAcids.map((c) => c.code3)).toEqual(['Met', 'Phe']);
    expect(r.startFound).toBe(true);
    expect(r.stopFound).toBe(true);
  });

  it('ДНК-вход тоже транслируется (T→U)', () => {
    const r = translate('ATGTTTTAA');
    expect(r.ok).toBe(true);
    if (!r.ok || !('codons' in r)) return;
    expect(r.codons.map((c) => c.code3)).toEqual(['Met', 'Phe', 'Stop']);
  });

  it('DR-4: нет старт-кодона', () => {
    const r = translate('UUUUAA');
    expect(r.ok).toBe(true);
    if (!r.ok || !('codons' in r)) return;
    expect(r.startFound).toBe(false);
    expect(r.codons).toHaveLength(0);
    expect(r.startIndex).toBeNull();
  });

  it('DR-5: нет стоп-кодона → белок без стопа, хвост отмечен', () => {
    const r = translate('AUGUUUAAA');
    expect(r.ok).toBe(true);
    if (!r.ok || !('codons' in r)) return;
    expect(r.stopFound).toBe(false);
    expect(r.aminoAcids.map((c) => c.code3)).toEqual(['Met', 'Phe', 'Lys']);
  });

  it('вырожденность кодона Leu = 6, Met = 1 (FR-13)', () => {
    const r = translate('AUGUUA');
    expect(r.ok).toBe(true);
    if (!r.ok || !('codons' in r)) return;
    expect(r.codons[0].degeneracy).toBe(1);
    expect(r.codons[1].degeneracy).toBe(6);
  });

  it('старт-кодон ищется с первого AUG', () => {
    const r = translate('CCCAUGAAAUAG');
    expect(r.ok).toBe(true);
    if (!r.ok || !('codons' in r)) return;
    expect(r.startIndex).toBe(3);
    expect(r.codons.map((c) => c.code3)).toEqual(['Met', 'Lys', 'Stop']);
  });
});
