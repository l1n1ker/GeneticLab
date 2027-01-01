// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тесты сессии: история отмены (FR-46) и лента событий (FR-44).

import { createInitialState, placeChain } from '../domain/store';
import { createSession, sessionReducer, UNDO_LIMIT } from './session';

function placed(seq: string) {
  const r = placeChain(createInitialState(), seq);
  if (!r.ok) throw new Error('placeChain failed');
  return r.state;
}

describe('FR-46: история отмены (sessionReducer)', () => {
  it('commit сохраняет предыдущее состояние в историю и возвращает новое', () => {
    const s0 = createSession(createInitialState());
    const s1 = sessionReducer(s0, {
      type: 'commit',
      next: placed('ATG'),
      event: { kind: 'place-chain', data: { sequence: 'ATG' } },
    });
    expect(s1.lab.nucleotides).toHaveLength(3);
    expect(s1.history).toHaveLength(1);
    expect(s1.history[0].nucleotides).toHaveLength(0);
    expect(s1.events).toHaveLength(1);
    expect(s1.events[0]).toMatchObject({ seq: 1, kind: 'place-chain' });
  });

  it('undo восстанавливает предыдущее состояние и добавляет событие отмены', () => {
    const s1 = sessionReducer(createSession(createInitialState()), {
      type: 'commit',
      next: placed('ATG'),
      event: { kind: 'place-chain' },
    });
    const s2 = sessionReducer(s1, { type: 'undo' });
    expect(s2.lab.nucleotides).toHaveLength(0);
    expect(s2.history).toHaveLength(0);
    expect(s2.events[s2.events.length - 1]).toMatchObject({ kind: 'undo' });
  });

  it('undo при пустой истории ничего не меняет', () => {
    const s0 = createSession(createInitialState());
    expect(sessionReducer(s0, { type: 'undo' })).toBe(s0);
  });

  it('commit без события не добавляет запись в ленту', () => {
    const s1 = sessionReducer(createSession(createInitialState()), {
      type: 'commit',
      next: placed('A'),
    });
    expect(s1.events).toHaveLength(0);
    expect(s1.history).toHaveLength(1);
  });

  it(`история ограничена ${UNDO_LIMIT} шагами`, () => {
    let s = createSession(createInitialState());
    for (let i = 0; i < UNDO_LIMIT + 3; i += 1) {
      s = sessionReducer(s, { type: 'commit', next: placed(`AT${'A'.repeat(i % 3)}`) });
    }
    expect(s.history.length).toBe(UNDO_LIMIT);
  });
});
