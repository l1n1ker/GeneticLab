// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тесты мутаций (FR-17…20, DR-7).

import { applyMutation, possibleSubstitutions } from './mutations';

// ATG TTA TAA → Met-Leu-STOP
const DNA = 'ATGTTATAA';

describe('FR-17: точечные замены', () => {
  it('миссенс: TTA (Leu) → TTC (Phe)', () => {
    const r = applyMutation(DNA, { kind: 'substitution', position: 5, base: 'C' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.mutated).toBe('ATGTTCTAA');
    expect(r.effect).toBe('missense');
    expect(r.codonBefore).toBe('UUA');
    expect(r.codonAfter).toBe('UUC');
    expect(r.aaBefore).toBe('Leu');
    expect(r.aaAfter).toBe('Phe');
  });

  it('синонимичная замена: TTA (Leu) → TTG (Leu)', () => {
    const r = applyMutation(DNA, { kind: 'substitution', position: 5, base: 'G' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.effect).toBe('silent');
    expect(r.aaBefore).toBe('Leu');
    expect(r.aaAfter).toBe('Leu');
  });

  it('нонсенс: TTA (Leu) → TAA (STOP)', () => {
    const r = applyMutation(DNA, { kind: 'substitution', position: 4, base: 'A' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.effect).toBe('nonsense');
    expect(r.aaAfter).toBe('Stop');
  });

  it('позиция вне кодирующей рамки (после стоп-кодона) — честный ярлык', () => {
    // Удлиним последовательность после стопа: позиция 7 (A в TAA? нет — заменим на участок после стопа)
    const r = applyMutation('ATGTTATAAGGG', { kind: 'substitution', position: 10, base: 'C' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.effect).toBe('outside-orf');
  });
});

describe('FR-18: инсерции и делеции', () => {
  it('вставка одного основания → сдвиг рамки', () => {
    const r = applyMutation(DNA, { kind: 'insertion', position: 3, base: 'A' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.effect).toBe('frameshift');
    expect(r.mutated).toBe('ATGATTATAA');
    expect(r.proteinAfter[0]).toBe('Met');
  });

  it('делеция одного основания → сдвиг рамки', () => {
    const r = applyMutation(DNA, { kind: 'deletion', position: 3, length: 1 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.effect).toBe('frameshift');
    expect(r.mutated).toBe('ATG TATAA'.replace(' ', ''));
  });

  it('делеция стоп-кодона кратно 3 не меняет белок → silent', () => {
    const r = applyMutation(DNA, { kind: 'deletion', position: 6, length: 3 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.effect).toBe('silent');
    expect(r.mutated).toBe('ATGTTA');
    expect(r.proteinBefore).toEqual(['Met', 'Leu']);
    expect(r.proteinAfter).toEqual(['Met', 'Leu']);
  });

  it('делеция кодона кратно 3 укорачивает белок → nonsense', () => {
    const r = applyMutation(DNA, { kind: 'deletion', position: 3, length: 3 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.mutated).toBe('ATGTAA');
    expect(r.effect).toBe('nonsense');
    expect(r.proteinAfter).toEqual(['Met']);
  });
});

describe('валидация мутаций (DR-7, P1)', () => {
  it('нет старт-кодона → ошибка NO_START_CODON', () => {
    const r = applyMutation('TTATTATAA', { kind: 'substitution', position: 0, base: 'C' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('NO_START_CODON');
  });

  it('позиция вне последовательности → INVALID_POSITION', () => {
    const r = applyMutation(DNA, { kind: 'substitution', position: 99, base: 'A' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('INVALID_POSITION');
  });

  it('недопустимое основание (U в ДНК) → INVALID_BASE', () => {
    const r = applyMutation(DNA, { kind: 'substitution', position: 0, base: 'U' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('INVALID_BASE');
  });
});

describe('FR-19: список возможных замен в позиции', () => {
  it('позиция 4 (второй нуклеотид кодона TTA): A → nonsense, C → missense, G → nonsense', () => {
    const r = possibleSubstitutions(DNA, 4);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.options).toHaveLength(3);
    const byBase = new Map(r.options.map((o) => [o.base, o]));
    expect(byBase.get('A')?.effect).toBe('nonsense');
    expect(byBase.get('C')?.effect).toBe('missense');
    expect(byBase.get('G')?.effect).toBe('nonsense');
  });
});
