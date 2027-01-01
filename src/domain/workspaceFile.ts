// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: файл рабочего пространства — сохранение и строгая валидация (FR-39).

import type { DomainError } from './errors';
import { normalizeSequence } from './sequence';
import { createInitialState, deriveChains, type LabState, placeChain } from './store';

export const WORKSPACE_FORMAT = 'geneticlab-workspace';
export const WORKSPACE_VERSION = 1;

export interface WorkspaceFile {
  format: string;
  version: number;
  chains: string[];
}

export function serializeWorkspace(state: LabState): WorkspaceFile {
  return {
    format: WORKSPACE_FORMAT,
    version: WORKSPACE_VERSION,
    chains: deriveChains(state).map((c) => c.sequence),
  };
}

export function serializeWorkspaceJson(state: LabState): string {
  return JSON.stringify(serializeWorkspace(state), null, 2);
}

function invalid(reason: string): DomainError {
  return { ok: false, code: 'INVALID_WORKSPACE_FILE', params: { reason } };
}

/** FR-39: строгая проверка файла рабочего пространства до загрузки. */
export function parseWorkspaceFile(text: string): { ok: true; chains: string[] } | DomainError {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return invalid('некорректный JSON');
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return invalid('ожидается JSON-объект');
  }
  const obj = data as Record<string, unknown>;
  if (obj.format !== WORKSPACE_FORMAT) {
    return invalid('неизвестный формат файла');
  }
  if (obj.version !== WORKSPACE_VERSION) {
    return invalid('неподдерживаемая версия файла');
  }
  if (!Array.isArray(obj.chains)) {
    return invalid('поле chains отсутствует или не массив');
  }
  const chains: string[] = [];
  for (const item of obj.chains) {
    let seq: string | null = null;
    if (typeof item === 'string') seq = item;
    else if (item && typeof item === 'object') {
      const s = (item as Record<string, unknown>).sequence;
      if (typeof s === 'string') seq = s;
    }
    if (seq === null) {
      return invalid('элемент chains должен быть строкой последовательности');
    }
    const norm = normalizeSequence(seq);
    if (!norm.ok) return norm;
    chains.push(norm.value.sequence);
  }
  return { ok: true, chains };
}

/** FR-39: восстановление стола из проверенного списка цепей. */
export function applyWorkspace(chains: string[]): { ok: true; state: LabState } | DomainError {
  let state = createInitialState();
  for (const seq of chains) {
    const r = placeChain(state, seq);
    if (!r.ok) return r;
    state = r.state;
  }
  return { ok: true, state };
}
