// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Сессия рабочего стола: история отмены (FR-46) и лента событий (FR-44).
// Чистая логика без DOM — тестируется отдельно от UI.

import { type LabState, moveNucleotide } from '../domain/store';

export type EventKind =
  | 'place'
  | 'connect'
  | 'remove'
  | 'clear'
  | 'place-chain'
  | 'replace-chain'
  | 'load'
  | 'example'
  | 'undo'
  | 'move';

export interface LabEvent {
  id: string;
  seq: number;
  kind: EventKind;
  data?: Record<string, string | number>;
}

export interface SessionEventInput {
  kind: EventKind;
  data?: Record<string, string | number>;
}

export interface SessionState {
  lab: LabState;
  history: LabState[];
  events: LabEvent[];
  seq: number;
}

export const UNDO_LIMIT = 20;

export type SessionAction =
  | { type: 'commit'; next: LabState; event?: SessionEventInput }
  | { type: 'undo' }
  | { type: 'move'; id: string; x: number; y: number }
  | { type: 'moveEnd'; previous: LabState };

export function createSession(lab: LabState): SessionState {
  return { lab, history: [], events: [], seq: 0 };
}

export function sessionReducer(s: SessionState, a: SessionAction): SessionState {
  if (a.type === 'move') {
    // FR-7: перетаскивание — транзиентно (лента/история обновляются в moveEnd).
    return { ...s, lab: moveNucleotide(s.lab, a.id, a.x, a.y) };
  }
  if (a.type === 'moveEnd') {
    // Конец перетаскивания: в историю кладём состояние ДО перетаскивания.
    if (a.previous === s.lab) return s;
    const seq = s.seq + 1;
    return {
      lab: s.lab,
      history: [...s.history, a.previous].slice(-UNDO_LIMIT),
      events: [...s.events, { id: `ev-${seq}`, seq, kind: 'move' }],
      seq,
    };
  }
  if (a.type === 'undo') {
    if (s.history.length === 0) return s;
    const lab = s.history[s.history.length - 1];
    const history = s.history.slice(0, -1);
    const seq = s.seq + 1;
    return {
      lab,
      history,
      events: [...s.events, { id: `ev-${seq}`, seq, kind: 'undo' }],
      seq,
    };
  }
  const seq = a.event ? s.seq + 1 : s.seq;
  const events = a.event
    ? [...s.events, { id: `ev-${seq}`, seq, kind: a.event.kind, data: a.event.data } as LabEvent]
    : s.events;
  return {
    lab: a.next,
    history: [...s.history, s.lab].slice(-UNDO_LIMIT),
    events,
    seq,
  };
}
