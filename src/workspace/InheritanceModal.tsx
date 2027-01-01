// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Модальное окно «Решётка Пеннета» (FR-26, FR-27): отдельная сущность,
// открывается кнопкой в верхней панели (как «Реактивы»).

import { useEffect, useState } from 'react';
import { PrimaryButton } from '../components/ui';
import type { DomainError } from '../domain/errors';
import { type DominanceMode, type PunnettResult, punnettSquare } from '../domain/inheritance';
import { errorMessage, ru } from '../i18n/ru';

export interface InheritanceModalProps {
  open: boolean;
  onClose: () => void;
}

export function InheritanceModal({ open, onClose }: InheritanceModalProps) {
  const [mother, setMother] = useState('Aa');
  const [father, setFather] = useState('Aa');
  const [mode, setMode] = useState<DominanceMode>('complete');
  const [error, setError] = useState<DomainError | null>(null);
  const [result, setResult] = useState<PunnettResult | null>(null);

  // FR-55: закрытие модалки по Esc.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  function handleCompute() {
    setError(null);
    const r = punnettSquare(mother, father, mode);
    if (!r.ok) {
      setError(r);
      setResult(null);
      return;
    }
    setResult(r);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ru.inheritance.title}
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-xl bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {ru.inheritance.title}
          </h2>
          <button
            type="button"
            className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={ru.inheritance.close}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto p-4 text-sm">
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-0.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">{ru.inheritance.mother}</span>
              <input
                aria-label={ru.inheritance.mother}
                value={mother}
                onChange={(e) => setMother(e.target.value)}
                className="w-20 rounded border border-slate-300 px-2 py-1 font-mono text-sm dark:border-slate-600 dark:bg-slate-800"
              />
            </label>
            <label className="flex flex-col gap-0.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">{ru.inheritance.father}</span>
              <input
                aria-label={ru.inheritance.father}
                value={father}
                onChange={(e) => setFather(e.target.value)}
                className="w-20 rounded border border-slate-300 px-2 py-1 font-mono text-sm dark:border-slate-600 dark:bg-slate-800"
              />
            </label>
            <label className="flex flex-col gap-0.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">{ru.inheritance.mode}</span>
              <select
                aria-label={ru.inheritance.mode}
                value={mode}
                onChange={(e) => setMode(e.target.value as DominanceMode)}
                className="rounded border border-slate-300 bg-white px-1 py-1 text-sm dark:border-slate-600 dark:bg-slate-800"
              >
                <option value="complete">{ru.inheritance.complete}</option>
                <option value="incomplete">{ru.inheritance.incomplete}</option>
                <option value="codominant">{ru.inheritance.codominant}</option>
              </select>
            </label>
            <PrimaryButton size="sm" onClick={handleCompute}>
              {ru.inheritance.compute}
            </PrimaryButton>
          </div>

          {error && (
            <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
              {errorMessage(error)}
            </p>
          )}

          {!error && result && (
            <div className="mt-3 space-y-2 text-xs">
              <table className="border-collapse text-center">
                <caption className="caption-top text-left text-[11px] text-slate-500">
                  {ru.inheritance.gridLabel}
                </caption>
                <thead>
                  <tr>
                    <th className="border border-slate-300 px-2 py-1 dark:border-slate-600" />
                    <th className="border border-slate-300 px-2 py-1 font-mono dark:border-slate-600">
                      {result.father[0]}
                    </th>
                    <th className="border border-slate-300 px-2 py-1 font-mono dark:border-slate-600">
                      {result.father[1]}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.grid.map((row, r) => (
                    <tr key={`row-${result.mother[r]}`}>
                      <th className="border border-slate-300 px-2 py-1 font-mono dark:border-slate-600">
                        {result.mother[r]}
                      </th>
                      {row.map((cell, c) => (
                        <td
                          key={`cell-${result.mother[r]}-${result.father[c]}`}
                          className="border border-slate-300 px-2 py-1 font-mono dark:border-slate-600"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              <div>
                <span className="text-slate-500 dark:text-slate-400">
                  {ru.inheritance.genotypes}:{' '}
                </span>
                {result.genotypes.map((g) => `${g.genotype} — ${g.probability} %`).join(' · ')}
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">
                  {ru.inheritance.phenotypes}:{' '}
                </span>
                {result.phenotypes
                  .map((p) => `${phenotypeText(p.phenotype)} — ${p.probability} %`)
                  .join(' · ')}
              </div>
            </div>
          )}

          {!error && !result && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {ru.inheritance.empty}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function phenotypeText(key: string): string {
  if (key === 'dominant') return ru.inheritance.dominant;
  if (key === 'recessive') return ru.inheritance.recessive;
  return key;
}
