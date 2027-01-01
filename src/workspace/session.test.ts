// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тесты сессии: история отмены (FR-46) и лента событий (FR-44).

import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  CLAMP_MARGIN,
  createInitialState,
  placeChain,
} from '../domain/store';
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

describe('FR-7 (v0.6): перемещение нуклеотида — транзиентное действие', () => {
  it('move меняет координаты без истории и событий', () => {
    const s0 = createSession(placed('A'));
    const id = s0.lab.nucleotides[0].id;
    const s1 = sessionReducer(s0, { type: 'move', id, x: 200, y: 150 });
    expect(s1.lab.nucleotides[0]).toMatchObject({ x: 200, y: 150 });
    expect(s1.history).toHaveLength(0);
    expect(s1.events).toHaveLength(0);
    // остальные поля состояния не тронуты
    expect(s1.lab.bonds).toHaveLength(0);
    expect(s1.seq).toBe(0);
  });

  it('move клампит координаты в границы стола', () => {
    const s0 = createSession(placed('A'));
    const id = s0.lab.nucleotides[0].id;
    const low = sessionReducer(s0, { type: 'move', id, x: -100, y: -50 });
    expect(low.lab.nucleotides[0]).toMatchObject({ x: 0, y: 0 });
    const high = sessionReducer(s0, { type: 'move', id, x: 5000, y: 5000 });
    // v0.7: мир стола 1200×900, кламп по краю с запасом CLAMP_MARGIN.
    expect(high.lab.nucleotides[0]).toMatchObject({
      x: BOARD_WIDTH - CLAMP_MARGIN,
      y: BOARD_HEIGHT - CLAMP_MARGIN,
    });
  });

  it('moveEnd кладёт в историю состояние ДО перетаскивания и пишет одно событие move', () => {
    const s0 = createSession(placed('A'));
    const id = s0.lab.nucleotides[0].id;
    const before = s0.lab;
    let s = sessionReducer(s0, { type: 'move', id, x: 200, y: 150 });
    s = sessionReducer(s, { type: 'move', id, x: 220, y: 170 });
    // промежуточные move не трогают историю и ленту
    expect(s.history).toHaveLength(0);
    expect(s.events).toHaveLength(0);
    s = sessionReducer(s, { type: 'moveEnd', previous: before });
    expect(s.lab.nucleotides[0]).toMatchObject({ x: 220, y: 170 });
    expect(s.history).toHaveLength(1);
    expect(s.history[0].nucleotides[0]).toMatchObject({
      x: before.nucleotides[0].x,
      y: before.nucleotides[0].y,
    });
    expect(s.events).toHaveLength(1);
    expect(s.events[0]).toMatchObject({ seq: 1, kind: 'move' });
    // undo возвращает нуклеотид на позицию до drag
    const undone = sessionReducer(s, { type: 'undo' });
    expect(undone.lab.nucleotides[0]).toMatchObject({
      x: before.nucleotides[0].x,
      y: before.nucleotides[0].y,
    });
  });

  it('moveEnd без изменения состояния — no-op (история и лента не растут)', () => {
    const s0 = createSession(placed('A'));
    const same = sessionReducer(s0, { type: 'moveEnd', previous: s0.lab });
    expect(same).toBe(s0);
    expect(same.history).toHaveLength(0);
    expect(same.events).toHaveLength(0);
  });

  it('moveEnd ограничивает историю лимитом UNDO_LIMIT', () => {
    let s = createSession(placed('A'));
    const id = s.lab.nucleotides[0].id;
    for (let i = 0; i < UNDO_LIMIT + 5; i++) {
      const before = s.lab;
      s = sessionReducer(s, { type: 'move', id, x: 10 + i, y: 10 + i });
      s = sessionReducer(s, { type: 'moveEnd', previous: before });
    }
    expect(s.history.length).toBe(UNDO_LIMIT);
  });
});
