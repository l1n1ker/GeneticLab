// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Чистая геометрия спирали ДНК (без three, без DOM) — FR-36, R2.
// B-форма ДНК: 10.5 пар на виток, шаг 34.3°, подъём 3.4 Å на пару,
// радиус остова ~10 Å. Подпись в UI — «схематичная геометрия».

import type { BaseSymbol } from '../domain/data/nucleotides';
import { complementBase } from '../domain/sequence';

export const HELIX_PARAMS = {
  rise: 3.4,
  twistDeg: 34.3,
  radius: 10,
} as const;

export interface HelixNode {
  strand: 'sense' | 'antisense';
  index: number;
  symbol: BaseSymbol;
  pos: [number, number, number];
}

export interface HelixGeometry {
  params: typeof HELIX_PARAMS;
  nodes: HelixNode[];
  /** 3D-координаты пары оснований (для стержней между цепями). */
  rungs: Array<{ sense: [number, number, number]; antisense: [number, number, number] }>;
}

function strandPosition(
  index: number,
  strand: 'sense' | 'antisense',
  params: { rise: number; twistDeg: number; radius: number },
): [number, number, number] {
  const angle = (index * params.twistDeg * Math.PI) / 180;
  const offset = strand === 'sense' ? 0 : Math.PI;
  const y = index * params.rise;
  return [Math.cos(angle + offset) * params.radius, y, Math.sin(angle + offset) * params.radius];
}

/**
 * Построить геометрию спирали для последовательности (ДНК, 5'→3').
 * Комплементарная цепь — антипараллельна (индексы зеркальны: 5'→3' снизу вверх).
 */
export function helixGeometry(sequence: string, dna: Alphabet = 'dna'): HelixGeometry {
  const seq = sequence.toUpperCase().split('');
  const nodes: HelixNode[] = [];
  const rungs: HelixGeometry['rungs'] = [];
  for (let i = 0; i < seq.length; i += 1) {
    const sense = strandPosition(i, 'sense', HELIX_PARAMS);
    const antisense = strandPosition(i, 'antisense', HELIX_PARAMS);
    const complement = complementBase(seq[i] as BaseSymbol, dna);
    nodes.push({
      strand: 'sense',
      index: i,
      symbol: seq[i] as BaseSymbol,
      pos: sense,
    });
    nodes.push({
      strand: 'antisense',
      index: i,
      symbol: complement,
      pos: antisense,
    });
    rungs.push({ sense, antisense });
  }
  return { params: HELIX_PARAMS, nodes, rungs };
}

export type Alphabet = 'dna' | 'rna';
