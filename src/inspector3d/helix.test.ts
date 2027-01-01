// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Тесты геометрии спирали (FR-36, R2) — чистый слой без WebGL.

import { HELIX_PARAMS, helixGeometry } from './helix';

describe('helixGeometry (FR-36)', () => {
  it('пустая последовательность → пустая геометрия', () => {
    const g = helixGeometry('');
    expect(g.nodes).toHaveLength(0);
    expect(g.rungs).toHaveLength(0);
  });

  it('для ATGC — 8 узлов (2 цепи × 4) и 4 перекладины', () => {
    const g = helixGeometry('ATGC');
    expect(g.nodes).toHaveLength(8);
    expect(g.rungs).toHaveLength(4);
    expect(
      g.nodes
        .filter((n) => n.strand === 'sense')
        .map((n) => n.symbol)
        .join(''),
    ).toBe('ATGC');
  });

  it('B-форма: подъём 3.4 Å на пару и поворот 34.3°', () => {
    const g = helixGeometry('AAAA');
    const y0 = g.nodes.find((n) => n.strand === 'sense' && n.index === 0)!.pos[1];
    const y1 = g.nodes.find((n) => n.strand === 'sense' && n.index === 1)!.pos[1];
    expect(y1 - y0).toBeCloseTo(HELIX_PARAMS.rise, 6);
    const angle0 = Math.atan2(
      g.nodes.find((n) => n.strand === 'sense' && n.index === 0)!.pos[2],
      g.nodes.find((n) => n.strand === 'sense' && n.index === 0)!.pos[0],
    );
    const angle1 = Math.atan2(
      g.nodes.find((n) => n.strand === 'sense' && n.index === 1)!.pos[2],
      g.nodes.find((n) => n.strand === 'sense' && n.index === 1)!.pos[0],
    );
    const delta = Math.abs(angle1 - angle0) * (180 / Math.PI);
    expect(delta).toBeCloseTo(HELIX_PARAMS.twistDeg, 4);
  });

  it('комплементарная цепь антипараллельна (сдвиг по фазе на π)', () => {
    const g = helixGeometry('G');
    const sense = g.nodes.find((n) => n.strand === 'sense')!;
    const anti = g.nodes.find((n) => n.strand === 'antisense')!;
    expect(anti.symbol).toBe('C');
    // Противоположные точки на окружности радиуса 10 Å
    expect(sense.pos[0]).toBeCloseTo(-anti.pos[0], 6);
    expect(sense.pos[2]).toBeCloseTo(-anti.pos[2], 6);
    expect(sense.pos[1]).toBeCloseTo(anti.pos[1], 6);
  });

  it('радиус остова 10 Å', () => {
    const g = helixGeometry('T');
    const node = g.nodes[0];
    const r = Math.hypot(node.pos[0], node.pos[2]);
    expect(r).toBeCloseTo(HELIX_PARAMS.radius, 6);
  });
});
