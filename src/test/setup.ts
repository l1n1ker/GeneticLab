// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

import '@testing-library/jest-dom/vitest';

// jsdom не реализует PointerEvent/DragEvent — используем MouseEvent с теми же полями
// (clientX/clientY/button), чтобы тестировать перетаскивание и drag&drop.
if (typeof window !== 'undefined') {
  if (typeof window.PointerEvent === 'undefined') {
    Object.defineProperty(window, 'PointerEvent', {
      value: window.MouseEvent,
      configurable: true,
      writable: true,
    });
  }
  if (typeof window.DragEvent === 'undefined') {
    Object.defineProperty(window, 'DragEvent', {
      value: window.MouseEvent,
      configurable: true,
      writable: true,
    });
  }
}

if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
