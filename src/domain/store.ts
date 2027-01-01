// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: состояние стола — нуклеотиды и связи цепи (DR-1…3), без DOM.

import type { Alphabet, BaseSymbol } from './data/nucleotides';
import type { DomainError, DomainResult } from './errors';
import { canJoin } from './sequence';

export interface NucInstance {
  id: string;
  symbol: BaseSymbol;
  x: number;
  y: number;
}

/** Направленная связь: 3'-конец from → 5'-конец to. */
export interface Bond {
  id: string;
  from: string;
  to: string;
}

export interface LabState {
  nucleotides: NucInstance[];
  bonds: Bond[];
}

export interface Chain {
  startId: string;
  ids: string[];
  symbols: BaseSymbol[];
  sequence: string;
  alphabet: Alphabet;
}

let counter = 0;

function makeId(prefix: string): string {
  counter += 1;
  const cryptoObj = globalThis.crypto as Crypto | undefined;
  const uuid =
    cryptoObj && typeof cryptoObj.randomUUID === 'function'
      ? cryptoObj.randomUUID()
      : `${Date.now()}-${counter}`;
  return `${prefix}-${uuid}`;
}

export function createInitialState(): LabState {
  return { nucleotides: [], bonds: [] };
}

/** FR-1: размещение набора нуклеотидов рядком от левого верхнего края стола. */
export function placeNucleotides(
  state: LabState,
  symbols: BaseSymbol[],
): { state: LabState; ids: string[] } {
  const nucleotides = [...state.nucleotides];
  const ids: string[] = [];
  for (const symbol of symbols) {
    const index = nucleotides.length;
    const x = 80 + (index % 8) * 96;
    const y = 120 + Math.floor(index / 8) * 96;
    const id = makeId('nuc');
    nucleotides.push({ id, symbol, x, y });
    ids.push(id);
  }
  return { state: { ...state, nucleotides }, ids };
}

function chainFrom(state: LabState, startId: string): Chain {
  const ids: string[] = [];
  const symbols: BaseSymbol[] = [];
  let cursor: string | null = startId;
  const guard = new Set<string>();
  while (cursor !== null) {
    if (guard.has(cursor)) break;
    guard.add(cursor);
    const node = state.nucleotides.find((n) => n.id === cursor);
    if (!node) break;
    ids.push(node.id);
    symbols.push(node.symbol);
    const next = state.bonds.find((b) => b.from === cursor);
    cursor = next ? next.to : null;
  }
  const alphabet: Alphabet = symbols.includes('U') ? 'rna' : 'dna';
  return { startId, ids, symbols, sequence: symbols.join(''), alphabet };
}

/** Цепь, содержащая данный нуклеотид (startId — 5'-конец). */
export function chainContaining(state: LabState, id: string): Chain {
  let start = id;
  const guard = new Set<string>();
  for (;;) {
    if (guard.has(start)) break;
    guard.add(start);
    const incoming = state.bonds.find((b) => b.to === start);
    if (!incoming) break;
    start = incoming.from;
  }
  return chainFrom(state, start);
}

/** FR-3: все цепи стола (связные компоненты), в порядке размещения. */
export function deriveChains(state: LabState): Chain[] {
  const starts = state.nucleotides.filter((n) => !state.bonds.some((b) => b.to === n.id));
  return starts.map((n) => chainFrom(state, n.id));
}

/**
 * DR-1…3: проверка соединения from (3'-конец) → to (5'-конец).
 * Запрещены: самосоединение, ветвление (занятый конец), цикл, смешение T и U.
 */
export function canConnect(state: LabState, fromId: string, toId: string): DomainResult {
  const from = state.nucleotides.find((n) => n.id === fromId);
  const to = state.nucleotides.find((n) => n.id === toId);
  if (!from || !to) return { ok: false, code: 'NOT_FOUND' };
  if (fromId === toId) return { ok: false, code: 'SELF_CONNECTION' };
  if (state.bonds.some((b) => b.from === fromId)) {
    return { ok: false, code: 'OCCUPIED_END', params: { symbol: from.symbol, end: "3'" } };
  }
  if (state.bonds.some((b) => b.to === toId)) {
    return { ok: false, code: 'OCCUPIED_END', params: { symbol: to.symbol, end: "5'" } };
  }
  // Цикл: идём от to по исходящим связям; если встретим fromId — замыкание в кольцо.
  let cursor: string | null = toId;
  const seen = new Set<string>();
  while (cursor !== null) {
    if (cursor === fromId) return { ok: false, code: 'CYCLE' };
    if (seen.has(cursor)) break;
    seen.add(cursor);
    const nextBond: Bond | undefined = state.bonds.find((b) => b.from === cursor);
    cursor = nextBond ? nextBond.to : null;
  }
  const left = chainContaining(state, fromId);
  const right = chainContaining(state, toId);
  const merged = [...left.symbols, ...right.symbols];
  if (merged.includes('T') && merged.includes('U')) {
    return { ok: false, code: 'MIXED_ALPHABET' };
  }
  return canJoin(from.symbol, to.symbol);
}

export function connectNucleotides(
  state: LabState,
  fromId: string,
  toId: string,
): { ok: true; state: LabState; bondId: string } | DomainError {
  const check = canConnect(state, fromId, toId);
  if (!check.ok) return check;
  const bondId = makeId('bond');
  const bond: Bond = { id: bondId, from: fromId, to: toId };
  return { ok: true, state: { ...state, bonds: [...state.bonds, bond] }, bondId };
}

/** FR-7 / FR-10: удаление нуклеотида вместе с его связями; цепь распадается. */
export function removeNucleotide(state: LabState, id: string): LabState {
  return {
    nucleotides: state.nucleotides.filter((n) => n.id !== id),
    bonds: state.bonds.filter((b) => b.from !== id && b.to !== id),
  };
}
