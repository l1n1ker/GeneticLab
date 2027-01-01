// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// 3D-инспектор спирали ДНК на three.js (FR-36). Read-only потребитель модели.
// Офлайн: без внешних текстур и шрифтов (NFR-3).

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Alphabet } from '../domain/data/nucleotides';
import { type BaseSymbol, NUCLEOTIDES } from '../domain/data/nucleotides';
import { helixGeometry } from './helix';

export interface DnaHelixProps {
  sequence: string;
  alphabet?: Alphabet;
  /** Высота канваса в px (по умолчанию 260). */
  height?: number;
}

function webglAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}

export function DnaHelix({ sequence, alphabet = 'dna', height = 260 }: DnaHelixProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk] = useState<boolean>(() => webglAvailable());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!webglOk || !container) return;

    const geom = helixGeometry(sequence, alphabet);
    const scene = new THREE.Scene();

    // Центрируем спираль по вертикали относительно середины цепи.
    const topY = Math.max(0, (sequence.length - 1) * geom.params.rise);
    const midY = topY / 2;

    const radius = 0.8;
    const nodeGeo = new THREE.SphereGeometry(radius, 16, 12);
    const materials = new Map<string, THREE.MeshStandardMaterial>();

    function materialFor(symbol: BaseSymbol): THREE.MeshStandardMaterial {
      let mat = materials.get(symbol);
      if (!mat) {
        mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(NUCLEOTIDES[symbol].color),
          roughness: 0.45,
          metalness: 0.1,
        });
        materials.set(symbol, mat);
      }
      return mat;
    }

    for (const node of geom.nodes) {
      const mesh = new THREE.Mesh(nodeGeo, materialFor(node.symbol));
      mesh.position.set(node.pos[0], node.pos[1] - midY, node.pos[2]);
      scene.add(mesh);
    }

    // Перекладины между комплементарными основаниями.
    const rungMaterial = new THREE.LineBasicMaterial({ color: 0x94a3b8 });
    for (const rung of geom.rungs) {
      const points = [
        new THREE.Vector3(rung.sense[0], rung.sense[1] - midY, rung.sense[2]),
        new THREE.Vector3(rung.antisense[0], rung.antisense[1] - midY, rung.antisense[2]),
      ];
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), rungMaterial));
    }

    // Непрерывный остов: линии вдоль цепей между соседними узлами.
    const strandMaterial = new THREE.LineBasicMaterial({ color: 0x64748b });
    for (const strand of ['sense', 'antisense'] as const) {
      const chain = geom.nodes
        .filter((n) => n.strand === strand)
        .sort((a, b) => a.index - b.index)
        .map((n) => new THREE.Vector3(n.pos[0], n.pos[1] - midY, n.pos[2]));
      if (chain.length >= 2) {
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(chain), strandMaterial));
      }
    }

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 1000);
    const spanY = Math.max(12, topY + 10);
    const distance = (spanY / (2 * Math.tan((40 * Math.PI) / 360))) * 1.15;
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(10, 20, 30);
    scene.add(keyLight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      setError((e as Error).message);
      return;
    }
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.setSize(container.clientWidth || 480, height);
    container.appendChild(renderer.domElement);

    // Вращение и зум без OrbitControls: собственные обработчики (офлайн, минимум зависимостей).
    let rotX = 0.25;
    let rotY = 0.6;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let dist = distance;

    function applyCamera() {
      const sinX = Math.sin(rotX);
      const cosX = Math.cos(rotX);
      const sinY = Math.sin(rotY);
      const cosY = Math.cos(rotY);
      camera.position.set(dist * cosX * sinY, dist * sinX, dist * cosX * cosY);
      camera.lookAt(0, 0, 0);
    }

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotY += dx * 0.01;
      rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.01));
      applyCamera();
      renderFrame();
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      dist = Math.max(distance * 0.4, Math.min(distance * 2.5, dist * (1 + e.deltaY * 0.001)));
      applyCamera();
      renderFrame();
    };

    const canvas = renderer.domElement;
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    function renderFrame() {
      renderer.render(scene, camera);
    }

    applyCamera();
    renderFrame();

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      renderer.dispose();
      nodeGeo.dispose();
      for (const mat of materials.values()) mat.dispose();
      container.removeChild(canvas);
    };
  }, [sequence, alphabet, height, webglOk]);

  if (!webglOk || error) {
    return (
      <div
        data-testid="dna-helix-fallback"
        className="flex h-[200px] items-center justify-center rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
      >
        3D-модель недоступна: WebGL не поддерживается в этом браузере.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="dna-helix"
      className="rounded-lg border border-slate-200 dark:border-slate-700"
    />
  );
}
