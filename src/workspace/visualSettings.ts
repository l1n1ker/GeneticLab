// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Настройки визуала (FR-53): размер нуклеотида на 2D-столе, localStorage.

export type NucSize = 'sm' | 'md' | 'lg';

export const NUC_SIZES: Record<NucSize, { px: number; font: number }> = {
  sm: { px: 32, font: 14 },
  md: { px: 48, font: 18 },
  lg: { px: 64, font: 24 },
};

const STORAGE_KEY = 'geneticlab.visual';

export function readStoredNucSize(): NucSize {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === 'sm' || value === 'md' || value === 'lg') return value;
  } catch {
    // localStorage недоступен — работаем с дефолтом.
  }
  return 'md';
}

export function storeNucSize(size: NucSize): void {
  try {
    localStorage.setItem(STORAGE_KEY, size);
  } catch {
    // настройка просто не сохранится между сессиями
  }
}
