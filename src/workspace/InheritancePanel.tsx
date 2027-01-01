// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Панель наследования (FR-26, FR-27): решётка Пеннета с вероятностями.

import { useState } from 'react';
import { PrimaryButton } from '../components/ui';
import type { DomainError } from '../domain/errors';
import { type DominanceMode, type PunnettResult, punnettSquare } from '../domain/inheritance';
import { errorMessage, ru } from '../i18n/ru';

export function InheritancePanel() {
  const [mother, setMother] = useState('Aa');
  const [father, setFather] = useState('Aa');
  const [mode, setMode] = useState<DominanceMode>('complete');
  const [error, setError] = useState<DomainError | null>(null);
  const [result, setResult] = useState<PunnettResult | null>(null);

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
    <section
      aria-label={ru.inheritance.title}
      className="rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <h3 className="mb-2 text-sm font-semibold">{ru.inheritance.title}</h3>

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
        <div className="mt-2 space-y-2 text-xs">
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
            <span className="text-slate-500 dark:text-slate-400">{ru.inheritance.genotypes}: </span>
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
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{ru.inheritance.empty}</p>
      )}
    </section>
  );
}

function phenotypeText(key: string): string {
  if (key === 'dominant') return ru.inheritance.dominant;
  if (key === 'recessive') return ru.inheritance.recessive;
  return key;
}
