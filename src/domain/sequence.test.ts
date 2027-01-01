// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тесты Domain Core: DR-1…3, FR-2…5, FR-8 (SPEC.md 5.1, 6.3).

import {
  canJoin,
  checkComplement,
  complement,
  gcContent,
  meltingTemp,
  molecularMass,
  normalizeSequence,
  reverseComplement,
} from './sequence';
import {
  canConnect,
  chainContaining,
  connectNucleotides,
  createInitialState,
  deriveChains,
  placeChain,
  placeNucleotides,
  removeNucleotide,
  replaceChain,
} from './store';

describe('DR-1 / FR-5: алфавит последовательности', () => {
  it('нормализует регистр и пробелы', () => {
    const r = normalizeSequence(' atg c\n');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual({ sequence: 'ATGC', alphabet: 'dna' });
  });

  it('отклоняет неизвестный символ с позицией', () => {
    const r = normalizeSequence('ATXG');
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r).toMatchObject({ code: 'INVALID_SYMBOL', params: { symbol: 'X', position: 3 } });
  });

  it('отклоняет смешение T и U в одной цепи', () => {
    const r = normalizeSequence('ATUG');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('MIXED_ALPHABET');
  });

  it('пустая строка — ошибка', () => {
    const r = normalizeSequence('   ');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('EMPTY_SEQUENCE');
  });
});

describe('DR-2: комплементарность между цепями (FR-3)', () => {
  it('комплемент ATGC = TACG', () => {
    expect(complement('ATGC', 'dna')).toBe('TACG');
  });

  it('обратный комплемент ATGC = GCAT', () => {
    expect(reverseComplement('ATGC', 'dna')).toBe('GCAT');
  });

  it('РНК: A→U', () => {
    expect(complement('AUGC', 'rna')).toBe('UACG');
  });

  it('в одной цепи допустимо любое соседство (DR-2 — только между цепями)', () => {
    expect(canJoin('A', 'A').ok).toBe(true);
    expect(canJoin('A', 'T').ok).toBe(true);
    expect(canJoin('G', 'C').ok).toBe(true);
    // смешение T и U запрещено
    expect(canJoin('T', 'U').ok).toBe(false);
  });

  it('неверный комплемент отклоняется с ожидаемым основанием', () => {
    expect(checkComplement('A', 'T', 'dna').ok).toBe(true);
    const bad = checkComplement('A', 'G', 'dna');
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.code).toBe('COMPLEMENT_MISMATCH');
      expect(bad.params).toMatchObject({ template: 'A', expected: 'T', actual: 'G' });
    }
    expect(checkComplement('A', 'U', 'rna').ok).toBe(true);
    expect(checkComplement('G', 'C', 'dna').ok).toBe(true);
  });
});

describe('FR-4: расчётные свойства цепи', () => {
  it('GC-состав', () => {
    expect(gcContent('ATGC')).toBe(50);
    expect(gcContent('GGCC')).toBe(100);
    expect(gcContent('ATAT')).toBe(0);
    expect(gcContent('')).toBe(0);
  });

  it('молекулярная масса > 0 и растёт с длиной', () => {
    const one = molecularMass('A', 'dna');
    const two = molecularMass('AA', 'dna');
    expect(one).toBeGreaterThan(0);
    expect(two).toBeGreaterThan(one);
    expect(molecularMass('A', 'rna')).toBeGreaterThan(0);
  });

  it('Tm: Уоллес для коротких олиго (2·(A+T)+4·(G+C))', () => {
    expect(meltingTemp('ATGC')).toEqual({ value: 12, method: 'wallace' });
    expect(meltingTemp('AAAA')).toEqual({ value: 8, method: 'wallace' });
  });

  it('Tm: для длинных — Честер–Маршак (метод помечен)', () => {
    const r = meltingTemp('ATGCATGCATGCATGC');
    expect(r.method).toBe('chester-marshak');
    expect(typeof r.value).toBe('number');
  });
});

describe('DR-3 / FR-2: соединение нуклеотидов в цепь', () => {
  function setup(symbols: Array<'A' | 'T' | 'G' | 'C'>) {
    const { state, ids } = placeNucleotides(createInitialState(), symbols);
    return { state, ids };
  }

  it('соединение A→T→G→C даёт цепь ATGC', () => {
    const { state, ids } = setup(['A', 'T', 'G', 'C']);
    const r1 = connectNucleotides(state, ids[0], ids[1]);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    const r2 = connectNucleotides(r1.state, ids[1], ids[2]);
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    const r3 = connectNucleotides(r2.state, ids[2], ids[3]);
    expect(r3.ok).toBe(true);
    if (!r3.ok) return;
    const chain = chainContaining(r3.state, ids[3]);
    expect(chain.sequence).toBe('ATGC');
    expect(chain.alphabet).toBe('dna');
    expect(deriveChains(r3.state)).toHaveLength(1);
  });

  it("ветвление: занятый 3'-конец отклоняется", () => {
    const { state, ids } = setup(['A', 'T', 'G']);
    const r1 = connectNucleotides(state, ids[0], ids[1]);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    const branch = canConnect(r1.state, ids[1], ids[2]);
    // ids[1] ещё не имеет исходящей связи — разрешено продолжить цепь
    expect(branch.ok).toBe(true);
    const second = connectNucleotides(r1.state, ids[0], ids[2]);
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.code).toBe('OCCUPIED_END');
  });

  it('самосоединение и цикл отклоняются', () => {
    const { state, ids } = setup(['A', 'T']);
    expect(canConnect(state, ids[0], ids[0])).toMatchObject({ ok: false, code: 'SELF_CONNECTION' });
    const r1 = connectNucleotides(state, ids[0], ids[1]);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    const cycle = canConnect(r1.state, ids[1], ids[0]);
    expect(cycle.ok).toBe(false);
    if (!cycle.ok) expect(cycle.code).toBe('CYCLE');
  });

  it('смешение T и U в одной цепи при соединении отклоняется', () => {
    const { state, ids } = placeNucleotides(createInitialState(), ['T', 'U']);
    const r = canConnect(state, ids[0], ids[1]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('MIXED_ALPHABET');
  });

  it('placeChain: готовая цепь размещается связанной (FR-3/FR-20/FR-22)', () => {
    const r = placeChain(createInitialState(), 'ATGTTCTAA');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.ids).toHaveLength(9);
    expect(r.state.nucleotides).toHaveLength(9);
    expect(r.state.bonds).toHaveLength(8);
    expect(deriveChains(r.state)[0].sequence).toBe('ATGTTCTAA');
  });

  it('placeChain: РНК-цепь получает алфавит rna и комплемент по A-U', () => {
    const r = placeChain(createInitialState(), 'AUG');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const chain = deriveChains(r.state)[0];
    expect(chain.alphabet).toBe('rna');
    expect(chain.sequence).toBe('AUG');
  });

  it('placeChain: невалидная последовательность → ошибка', () => {
    const r = placeChain(createInitialState(), 'ATX');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('INVALID_SYMBOL');
  });

  it('replaceChain: мутация заменяет цепь на столе на месте', () => {
    const placed = placeChain(createInitialState(), 'ATGTTATAA');
    expect(placed.ok).toBe(true);
    if (!placed.ok) return;
    const first = placed.state.nucleotides[0];
    const replaced = replaceChain(placed.state, placed.ids[0], 'ATGTTCTAA');
    expect(replaced.ok).toBe(true);
    if (!replaced.ok) return;
    const chains = deriveChains(replaced.state);
    expect(chains).toHaveLength(1);
    expect(chains[0].sequence).toBe('ATGTTCTAA');
    expect(replaced.state.nucleotides).toHaveLength(9);
    expect(replaced.state.nucleotides[0]).toMatchObject({ x: first.x, y: first.y });
  });

  it('replaceChain: замена на цепь другой длины не оставляет старых нуклеотидов', () => {
    const placed = placeChain(createInitialState(), 'ATGTTATAA');
    expect(placed.ok).toBe(true);
    if (!placed.ok) return;
    const replaced = replaceChain(placed.state, placed.ids[2], 'ATGTAA');
    expect(replaced.ok).toBe(true);
    if (!replaced.ok) return;
    expect(replaced.state.nucleotides).toHaveLength(6);
    expect(deriveChains(replaced.state)[0].sequence).toBe('ATGTAA');
  });

  it('удаление нуклеотида разрывает цепь и пересчитывает фрагменты (FR-7)', () => {
    const { state, ids } = setup(['A', 'T', 'G', 'C']);
    const c1 = connectNucleotides(state, ids[0], ids[1]);
    if (!c1.ok) return;
    const c2 = connectNucleotides(c1.state, ids[1], ids[2]);
    if (!c2.ok) return;
    const c3 = connectNucleotides(c2.state, ids[2], ids[3]);
    if (!c3.ok) return;
    const after = removeNucleotide(c3.state, ids[1]);
    expect(after.nucleotides).toHaveLength(3);
    expect(after.bonds).toHaveLength(1);
    expect(
      deriveChains(after)
        .map((c) => c.sequence)
        .sort(),
    ).toEqual(['GC', 'A'].sort());
  });
});
