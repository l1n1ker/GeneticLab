// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: состояние стола — нуклеотиды и связи цепи (DR-1…3), без DOM.

import type { Alphabet, BaseSymbol } from './data/nucleotides';
import type { DomainError, DomainResult } from './errors';
import { canJoin, normalizeSequence } from './sequence';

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

/** Шаг колонок сетки цепей (px): кольцо 48 px + зазор под линии связи. */
const CELL_X = 72;
const ORIGIN_X = 80;
const ORIGIN_Y = 80;
/** Зазор слева/сверху до сетки цепей (px): место под подписи 5'/3' и стрелки. */
const GRID_MARGIN = 44;
/** Вертикальный шаг строк цепей (px): нуклеотид 48 + кнопки + подпись концов. */
const GRID_ROWS_STEP = 140;

/** Размеры «мира» рабочего стола (v0.7: панорамируемое поле); координаты клампятся. */
export const BOARD_WIDTH = 1200;
export const BOARD_HEIGHT = 900;
export const CLAMP_MARGIN = 80;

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
    const x = ORIGIN_X + (index % 8) * 96;
    const y = ORIGIN_Y + Math.floor(index / 8) * 96;
    const id = makeId('nuc');
    nucleotides.push({ id, symbol, x, y });
    ids.push(id);
  }
  return { state: { ...state, nucleotides }, ids };
}

/**
 * FR-3/FR-20/FR-22/FR-30: размещение готовой цепи (результат транскрипции,
 * мутации, ПЦР и т. п.) как связанной последовательности на столе.
 * Цепь кладётся отдельным рядом в свободную область сетки — без наложений.
 */
export function placeChain(
  state: LabState,
  sequence: string,
  origin?: { x: number; y: number },
): { ok: true; state: LabState; ids: string[] } | DomainError {
  const norm = normalizeSequence(sequence);
  if (!norm.ok) return norm;
  const symbols = norm.value.sequence.split('') as BaseSymbol[];
  const nucleotides = [...state.nucleotides];
  const bonds = [...state.bonds];
  const ids: string[] = [];
  const row = countChains(state) + 1;
  /**
   * v0.7: цепь раскладывается по колонкам-сетке (шаг 72 px — кольца 48 px не
   * наезжают друг на друга, линии связей видны). Строки идут с шагом 140 px.
   */
  const left = origin ? origin.x : GRID_MARGIN;
  const top = origin ? origin.y : GRID_MARGIN + row * GRID_ROWS_STEP;
  for (let i = 0; i < symbols.length; i += 1) {
    const id = makeId('nuc');
    nucleotides.push({
      id,
      symbol: symbols[i],
      x: left + (i % 10) * CELL_X,
      y: top + Math.floor(i / 10) * GRID_ROWS_STEP,
    });
    ids.push(id);
  }
  for (let i = 1; i < ids.length; i += 1) {
    bonds.push({ id: makeId('bond'), from: ids[i - 1], to: ids[i] });
  }
  return { ok: true, state: { ...state, nucleotides, bonds }, ids };
}

/**
 * FR-18/FR-20: применить мутацию к цепи, уже лежащей на столе:
 * старая цепь удаляется, на её месте (та же точка привязки) строится новая.
 */
export function replaceChain(
  state: LabState,
  chainMemberId: string,
  newSequence: string,
): { ok: true; state: LabState; ids: string[] } | DomainError {
  const norm = normalizeSequence(newSequence);
  if (!norm.ok) return norm;
  const chain = chainContaining(state, chainMemberId);
  const first = state.nucleotides.find((n) => n.id === chain.startId);
  const origin = first ? { x: first.x, y: first.y } : { x: ORIGIN_X, y: ORIGIN_Y };
  const oldIds = new Set(chain.ids);
  const cleaned: LabState = {
    nucleotides: state.nucleotides.filter((n) => !oldIds.has(n.id)),
    bonds: state.bonds.filter((b) => !oldIds.has(b.from) && !oldIds.has(b.to)),
  };
  return placeChain(cleaned, norm.value.sequence, origin);
}

function countChains(state: LabState): number {
  const starts = state.nucleotides.filter((n) => !state.bonds.some((b) => b.to === n.id));
  return starts.length;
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

function clampX(x: number): number {
  return Math.max(0, Math.min(BOARD_WIDTH - CLAMP_MARGIN, Math.round(x)));
}

function clampY(y: number): number {
  return Math.max(0, Math.min(BOARD_HEIGHT - CLAMP_MARGIN, Math.round(y)));
}

/** FR-7: перемещение нуклеотида по столу (координаты клампятся в границы стола). */
export function moveNucleotide(state: LabState, id: string, x: number, y: number): LabState {
  return {
    ...state,
    nucleotides: state.nucleotides.map((n) =>
      n.id === id ? { ...n, x: clampX(x), y: clampY(y) } : n,
    ),
  };
}

/** FR-1: размещение нуклеотида в точке сброса (drag&drop из «Реактивов»). */
export function placeNucleotideAt(
  state: LabState,
  symbol: BaseSymbol,
  x: number,
  y: number,
): { state: LabState; id: string } {
  const id = makeId('nuc');
  return {
    state: {
      ...state,
      nucleotides: [...state.nucleotides, { id, symbol, x: clampX(x), y: clampY(y) }],
    },
    id,
  };
}
