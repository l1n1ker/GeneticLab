// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тесты научного режима: FASTA, ORF, GC-профиль, кодоны, выравнивание, обратный перевод.

import { globalAlignment } from './alignment';
import { codonUsage } from './codonUsage';
import { formatFasta, parseFasta } from './fasta';
import { gcProfile } from './gcProfile';
import { findLongestOrf, findOrfs } from './orf';
import { reverseTranslate } from './reverseTranslate';
import { createInitialState, deriveChains, placeChain } from './store';
import {
  applyWorkspace,
  parseWorkspaceFile,
  serializeWorkspace,
  serializeWorkspaceJson,
} from './workspaceFile';

describe('FR-29 / FR-35: FASTA', () => {
  it('разбирает одну запись с заголовком и описанием', () => {
    const r = parseFasta('>seq1 demo\nATGC\nTT\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.records).toEqual([
      { id: 'seq1', description: 'demo', sequence: 'ATGCTT', alphabet: 'dna' },
    ]);
  });

  it('разбирает несколько записей и РНК', () => {
    const r = parseFasta('>a\nATGC\n>b\nAUGUUU\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.records).toHaveLength(2);
    expect(r.records[1].alphabet).toBe('rna');
  });

  it('текст без заголовка — одна запись input', () => {
    const r = parseFasta('ATGC');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.records[0]).toMatchObject({ id: 'input', sequence: 'ATGC' });
  });

  it('недопустимый символ → INVALID_SYMBOL с позицией', () => {
    const r = parseFasta('>s\nATXG');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('INVALID_SYMBOL');
  });

  it('пустой ввод → INVALID_FASTA', () => {
    const r = parseFasta('   ');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('INVALID_FASTA');
  });

  it('formatFasta выводит заголовок и последовательность', () => {
    expect(formatFasta('seq1', 'atgc', 'demo')).toBe('>seq1 demo\nATGC\n');
    expect(formatFasta('seq1', 'ATGC')).toBe('>seq1\nATGC\n');
  });
});

describe('FR-30: ORF по 6 рамкам', () => {
  it('находит ORF на смысловой цепи: ATG…TAA', () => {
    const r = findOrfs('CCCATGAAATAAGGG');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.orfs).toHaveLength(1);
    expect(r.orfs[0]).toMatchObject({
      strand: 'sense',
      frame: 0,
      start: 3,
      end: 12,
      dna: 'ATGAAATAA',
      protein: 'Met-Lys',
      lengthAa: 2,
    });
  });

  it('находит ORF на антисмысловой цепи с корректными координатами', () => {
    const r = findOrfs('TTATTTCAT');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const anti = r.orfs.find((o) => o.strand === 'antisense');
    expect(anti).toMatchObject({
      strand: 'antisense',
      start: 0,
      end: 9,
      dna: 'ATGAAATAA',
      protein: 'Met-Lys',
    });
  });

  it('незавершённая рамка без стоп-кодона не считается ORF (P1)', () => {
    const r = findOrfs('ATGAAACCC');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.orfs).toHaveLength(0);
    expect(findLongestOrf(r.orfs)).toBeNull();
  });

  it('findLongestOrf выбирает самый длинный белок', () => {
    const longOrf = `ATG${'CCC'.repeat(5)}TAA`;
    const r = findOrfs(`CCC${longOrf}`);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const longest = findLongestOrf(r.orfs);
    expect(longest).not.toBeNull();
    expect(longest?.protein).toContain('Pro');
    expect(longest?.lengthAa).toBe(6);
  });
});

describe('FR-31: GC-профиль скользящим окном', () => {
  it('окна и сводка min/max/avg', () => {
    const r = gcProfile('ATATGGCC', 4, 2);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.windows).toEqual([
      { start: 0, end: 4, gc: 0 },
      { start: 2, end: 6, gc: 50 },
      { start: 4, end: 8, gc: 100 },
    ]);
    expect(r.min).toBe(0);
    expect(r.max).toBe(100);
    expect(r.average).toBe(50);
  });

  it('окно больше последовательности сжимается до её длины', () => {
    const r = gcProfile('ATG', 10, 1);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.windows).toEqual([{ start: 0, end: 3, gc: 33.3 }]);
  });

  it('некорректные параметры → INVALID_POSITION', () => {
    const r = gcProfile('ATGC', 0, 1);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('INVALID_POSITION');
  });
});

describe('FR-32: кодонный профиль', () => {
  it('считает кодоны в рамке 0', () => {
    const r = codonUsage('ATGTTTTTTAA');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.total).toBe(3);
    expect(r.entries[0]).toEqual({ codon: 'UUU', count: 2, aminoAcid: 'Phe' });
    expect(r.entries.find((e) => e.codon === 'AUG')?.aminoAcid).toBe('Met');
  });

  it('РНК-запись даёт тот же профиль', () => {
    const dna = codonUsage('ATGTTATAA');
    const rna = codonUsage('AUGUUAUAA');
    expect(dna.ok && rna.ok).toBe(true);
    if (!dna.ok || !rna.ok) return;
    expect(dna.entries).toEqual(rna.entries);
  });
});

describe('FR-33: сравнение последовательностей', () => {
  it('идентичные последовательности — 100 %', () => {
    const r = globalAlignment('ACGT', 'ACGT');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.identityPercent).toBe(100);
    expect(r.matches).toBe(4);
    expect(r.score).toBe(8);
  });

  it('одна замена — 75 %', () => {
    const r = globalAlignment('ACGT', 'AGGT');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.matches).toBe(3);
    expect(r.mismatches).toBe(1);
    expect(r.identityPercent).toBe(75);
  });

  it('гэп при разной длине', () => {
    const r = globalAlignment('ACGT', 'AGT');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.alignedA).toBe('ACGT');
    expect(r.alignedB).toBe('A-GT');
    expect(r.gaps).toBe(1);
    expect(r.identityPercent).toBe(75);
  });

  it('защита от слишком длинных последовательностей → TOO_LONG', () => {
    const long = 'A'.repeat(1300);
    const r = globalAlignment(long, 'A');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('TOO_LONG');
  });
});

describe('FR-34: обратный перевод', () => {
  it('Met-Phe → два варианта: AUGUUU и AUGUUC', () => {
    const r = reverseTranslate('Met-Phe');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.variants).toEqual(['AUGUUU', 'AUGUUC']);
    expect(r.total).toBe(2);
    expect(r.truncated).toBe(false);
  });

  it('однобуквенная запись MF даёт тот же результат', () => {
    const r = reverseTranslate('MF');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.total).toBe(2);
  });

  it('лимит вариантов: Leu-Leu → total 36, variants ≤ 5', () => {
    const r = reverseTranslate('Leu-Leu', 5);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.total).toBe(36);
    expect(r.variants).toHaveLength(5);
    expect(r.truncated).toBe(true);
  });

  it('неизвестный код → INVALID_AMINO_ACID', () => {
    const r = reverseTranslate('Xyz');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('INVALID_AMINO_ACID');
  });
});

describe('FR-39: файл рабочего пространства', () => {
  it('serialize → parse roundtrip', () => {
    const placed = placeChain(createInitialState(), 'ATGTTATAA');
    expect(placed.ok).toBe(true);
    if (!placed.ok) return;
    const json = serializeWorkspaceJson(placed.state);
    const parsed = parseWorkspaceFile(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.chains).toEqual(['ATGTTATAA']);
    expect(serializeWorkspace(placed.state)).toEqual({
      format: 'geneticlab-workspace',
      version: 1,
      chains: ['ATGTTATAA'],
    });
  });

  it('applyWorkspace восстанавливает связанные цепи на столе', () => {
    const r = applyWorkspace(['ATG', 'UUU']);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const chains = deriveChains(r.state);
    expect(chains.map((c) => c.sequence)).toEqual(['ATG', 'UUU']);
    expect(r.state.bonds).toHaveLength(4);
  });

  it('невалидный JSON и чужие форматы отклоняются', () => {
    expect(parseWorkspaceFile('{')).toMatchObject({ ok: false, code: 'INVALID_WORKSPACE_FILE' });
    expect(parseWorkspaceFile('{"format":"other"}')).toMatchObject({
      ok: false,
      code: 'INVALID_WORKSPACE_FILE',
    });
    expect(
      parseWorkspaceFile('{"format":"geneticlab-workspace","version":99,"chains":[]}'),
    ).toMatchObject({ ok: false, code: 'INVALID_WORKSPACE_FILE' });
    expect(
      parseWorkspaceFile('{"format":"geneticlab-workspace","version":1,"chains":["ATX"]}'),
    ).toMatchObject({ ok: false, code: 'INVALID_SYMBOL' });
  });
});
