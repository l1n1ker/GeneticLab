// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Панель ПЦР (FR-22…24): матрица, праймеры, циклы → ампликон, копии 2^N, Tm.

import { useState } from 'react';
import { PrimaryButton } from '../components/ui';
import type { DomainError } from '../domain/errors';
import { type PcrResult, runPcr } from '../domain/pcr';
import { errorMessage, ru } from '../i18n/ru';

export function PcrPanel() {
  const [matrix, setMatrix] = useState('');
  const [forward, setForward] = useState('');
  const [reverse, setReverse] = useState('');
  const [cycles, setCycles] = useState('10');
  const [error, setError] = useState<DomainError | null>(null);
  const [result, setResult] = useState<PcrResult | null>(null);

  function handleRun() {
    setError(null);
    const r = runPcr(matrix, forward, reverse, Number(cycles));
    if (!r.ok) {
      setError(r);
      setResult(null);
      return;
    }
    setResult(r);
  }

  return (
    <section
      aria-label={ru.pcr.title}
      className="rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <h3 className="mb-2 text-sm font-semibold">{ru.pcr.title}</h3>

      <div className="flex flex-col gap-1.5">
        <label className="flex flex-col gap-0.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400">{ru.pcr.matrix}</span>
          <input
            aria-label={ru.pcr.matrix}
            value={matrix}
            onChange={(e) => setMatrix(e.target.value)}
            className="rounded border border-slate-300 px-2 py-1 font-mono text-sm dark:border-slate-600 dark:bg-slate-800"
          />
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          <label className="flex flex-col gap-0.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{ru.pcr.forward}</span>
            <input
              aria-label={ru.pcr.forward}
              value={forward}
              onChange={(e) => setForward(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1 font-mono text-sm dark:border-slate-600 dark:bg-slate-800"
            />
          </label>
          <label className="flex flex-col gap-0.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{ru.pcr.reverse}</span>
            <input
              aria-label={ru.pcr.reverse}
              value={reverse}
              onChange={(e) => setReverse(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1 font-mono text-sm dark:border-slate-600 dark:bg-slate-800"
            />
          </label>
        </div>
        <div className="flex items-end gap-2">
          <label className="flex flex-col gap-0.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{ru.pcr.cycles}</span>
            <input
              aria-label={ru.pcr.cycles}
              type="number"
              min={0}
              max={60}
              value={cycles}
              onChange={(e) => setCycles(e.target.value)}
              className="w-20 rounded border border-slate-300 px-1 py-1 dark:border-slate-600 dark:bg-slate-800"
            />
          </label>
          <PrimaryButton size="sm" onClick={handleRun}>
            {ru.pcr.run}
          </PrimaryButton>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
          {errorMessage(error)}
        </p>
      )}

      {!error && result && (
        <div className="mt-2 space-y-1 text-xs">
          <div>
            {ru.pcr.amplicon}: <span className="font-mono break-all">{result.amplicon}</span>
          </div>
          <div>
            {ru.pcr.length}: {result.ampliconLength} нт
          </div>
          <div>
            {ru.pcr.copies}: <span className="font-semibold">{result.copies}</span>
          </div>
          <div>
            {ru.pcr.tmForward}: {result.forwardTm.value} °C (
            {result.forwardTm.method === 'wallace' ? ru.pcr.methodWallace : ru.pcr.methodChester})
          </div>
          <div>
            {ru.pcr.tmReverse}: {result.reverseTm.value} °C (
            {result.reverseTm.method === 'wallace' ? ru.pcr.methodWallace : ru.pcr.methodChester})
          </div>
        </div>
      )}

      {!error && !result && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{ru.pcr.empty}</p>
      )}
    </section>
  );
}
