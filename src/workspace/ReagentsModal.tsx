// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Модалка «Реактивы» (FR-1, FR-28 в объёме M0): вкладки «Нуклеотиды» и «Гены»,
// липкая информационная область и «поднос» со счётчиками.

import { useEffect, useMemo, useState } from 'react';
import { ChipButton, PrimaryButton, SecondaryButton } from '../components/ui';
import { type BaseSymbol, NUCLEOTIDES, PALETTE_ORDER } from '../domain/data/nucleotides';
import { ru } from '../i18n/ru';

export interface ReagentsModalProps {
  open: boolean;
  onClose: () => void;
  /** «Готово»: размещение набранных нуклеотидов на столе. */
  onPlace: (symbols: BaseSymbol[]) => void;
}

export function ReagentsModal({ open, onClose, onPlace }: ReagentsModalProps) {
  const [selected, setSelected] = useState<BaseSymbol>('A');
  const [tray, setTray] = useState<BaseSymbol[]>([]);

  // FR-55: закрытие модалки по Esc.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const counts = useMemo(() => {
    const map = new Map<BaseSymbol, number>();
    for (const s of tray) map.set(s, (map.get(s) ?? 0) + 1);
    return map;
  }, [tray]);

  if (!open) return null;

  const info = NUCLEOTIDES[selected];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ru.reagents.title}
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-xl bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {ru.reagents.title}
          </h2>
          <button
            type="button"
            className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={ru.reagents.close}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 overflow-hidden p-4 sm:grid-cols-[1fr_240px]">
          <div className="overflow-y-auto">
            <div className="mb-3 flex gap-2">
              <span className="rounded-md bg-sky-600 px-3 py-1 text-sm font-medium text-white">
                {ru.reagents.tabNucleotides}
              </span>
              <span className="rounded-md px-3 py-1 text-sm text-slate-400">
                {ru.reagents.tabGenes}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {PALETTE_ORDER.map((symbol) => {
                const nuc = NUCLEOTIDES[symbol];
                const active = selected === symbol;
                return (
                  <button
                    key={symbol}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${nuc.name} (${nuc.symbol})`}
                    onClick={() => setSelected(symbol)}
                    onDoubleClick={() => setTray((t) => [...t, symbol])}
                    className={`flex flex-col items-center gap-1 rounded-lg border p-2 text-sm transition ${
                      active
                        ? 'border-sky-500 ring-2 ring-sky-300'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold text-white"
                      style={{ backgroundColor: nuc.color }}
                    >
                      {symbol}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-300">{nuc.name}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-label={`+ ${ru.reagents.tabNucleotides}: ${selected}`}
              className="mt-3 w-full rounded-md border border-dashed border-slate-300 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              onClick={() => setTray((t) => [...t, selected])}
            >
              + {ru.reagents.tabNucleotides}: {selected}
            </button>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {ru.reagents.genesHint}
            </p>
          </div>

          <div className="flex flex-col gap-3 overflow-hidden">
            <div className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
              {info ? (
                <div className="space-y-1">
                  <div className="font-semibold">
                    {info.name} ({info.symbol})
                  </div>
                  <div>
                    {info.kind === 'purine'
                      ? ru.nucleotide.kindPurine
                      : ru.nucleotide.kindPyrimidine}
                  </div>
                  <div>
                    {ru.nucleotide.complement}: {info.symbol}
                    {info.symbol === 'A' ? ' — T' : info.symbol === 'G' ? ' — C' : ''}
                  </div>
                </div>
              ) : (
                ru.reagents.infoHint
              )}
            </div>

            <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-slate-200 p-3 dark:border-slate-700">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">{ru.reagents.tray}</span>
                <ChipButton tone="sky" onClick={() => setTray([])} disabled={tray.length === 0}>
                  {ru.reagents.clearTray}
                </ChipButton>
              </div>
              <div className="flex flex-wrap gap-1.5 overflow-y-auto">
                {counts.size === 0 && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {ru.reagents.emptyTray}
                  </span>
                )}
                {[...counts.entries()].map(([symbol, count]) => (
                  <button
                    key={symbol}
                    type="button"
                    className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                    title="Убавить"
                    onClick={() =>
                      setTray((t) => {
                        const idx = t.lastIndexOf(symbol);
                        return idx === -1 ? t : [...t.slice(0, idx), ...t.slice(idx + 1)];
                      })
                    }
                  >
                    {symbol}×{count}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-700">
          <SecondaryButton onClick={onClose}>{ru.reagents.close}</SecondaryButton>
          <PrimaryButton
            disabled={tray.length === 0}
            onClick={() => {
              onPlace(tray);
              setTray([]);
              onClose();
            }}
          >
            {ru.reagents.done}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
