// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Панель мутаций (FR-17…20, DR-7): замена/вставка/делеция, эффект, список замен позиции.

import { useState } from 'react';
import { PrimaryButton, SecondaryButton } from '../components/ui';
import { type BaseSymbol, DNA_ALPHABET } from '../domain/data/nucleotides';
import type { DomainError } from '../domain/errors';
import { applyMutation, type MutationKind, possibleSubstitutions } from '../domain/mutations';
import { errorMessage, ru } from '../i18n/ru';

export interface MutationPanelProps {
  boardSequence: string;
  /** FR-20: новая мутированная цепь на столе. */
  onPlaceMutated: (sequence: string) => void;
  /** FR-18/FR-20: применить мутацию к выбранной цепи на столе (заменить её). */
  onApplyToBoard: (sequence: string) => void;
}

function effectLabel(effect: string): string {
  switch (effect) {
    case 'silent':
      return ru.mutation.silent;
    case 'missense':
      return ru.mutation.missense;
    case 'nonsense':
      return ru.mutation.nonsense;
    case 'frameshift':
      return ru.mutation.frameshift;
    default:
      return ru.mutation.outsideOrf;
  }
}

export function MutationPanel({
  boardSequence,
  onPlaceMutated,
  onApplyToBoard,
}: MutationPanelProps) {
  const [seq, setSeq] = useState('');
  const [kind, setKind] = useState<MutationKind>('substitution');
  const [position, setPosition] = useState('5');
  const [base, setBase] = useState<BaseSymbol>('C');
  const [length, setLength] = useState('1');
  const [error, setError] = useState<DomainError | null>(null);
  const [result, setResult] = useState<ReturnType<typeof applyMutation> | null>(null);
  const [options, setOptions] = useState<ReturnType<typeof possibleSubstitutions> | null>(null);

  function handleApply() {
    setError(null);
    const pos = Number(position) - 1;
    const r = applyMutation(seq, {
      kind,
      position: pos,
      base: kind === 'deletion' ? undefined : base,
      length: kind === 'deletion' ? Number(length) : undefined,
    });
    setResult(r);
    if (!r.ok) {
      setError(r);
      setOptions(null);
      return;
    }
    // Список возможных замен в позиции — только для замены (FR-19).
    if (kind === 'substitution') {
      const list = possibleSubstitutions(seq, pos);
      setOptions(list);
    } else {
      setOptions(null);
    }
  }

  return (
    <section
      aria-label={ru.mutation.title}
      className="rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <h3 className="mb-2 text-sm font-semibold">{ru.mutation.title}</h3>

      <div className="flex flex-wrap gap-2">
        <input
          aria-label={ru.mutation.seq}
          placeholder={ru.mutation.seqPlaceholder}
          value={seq}
          onChange={(e) => setSeq(e.target.value)}
          className="min-w-[200px] flex-1 rounded-md border border-slate-300 px-2 py-1.5 font-mono text-sm dark:border-slate-600 dark:bg-slate-800"
        />
        {boardSequence.length > 0 && (
          <SecondaryButton size="sm" onClick={() => setSeq(boardSequence)}>
            {ru.mutation.useBoardChain}
          </SecondaryButton>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-0.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400">{ru.mutation.kind}</span>
          <select
            aria-label={ru.mutation.kind}
            value={kind}
            onChange={(e) => setKind(e.target.value as MutationKind)}
            className="rounded border border-slate-300 bg-white px-1 py-1 dark:border-slate-600 dark:bg-slate-800"
          >
            <option value="substitution">{ru.mutation.kindSubstitution}</option>
            <option value="insertion">{ru.mutation.kindInsertion}</option>
            <option value="deletion">{ru.mutation.kindDeletion}</option>
          </select>
        </label>
        <label className="flex flex-col gap-0.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400">{ru.mutation.position}</span>
          <input
            aria-label={ru.mutation.position}
            type="number"
            min={1}
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="w-16 rounded border border-slate-300 px-1 py-1 dark:border-slate-600 dark:bg-slate-800"
          />
        </label>
        {kind !== 'deletion' && (
          <label className="flex flex-col gap-0.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{ru.mutation.base}</span>
            <select
              aria-label={ru.mutation.base}
              value={base}
              onChange={(e) => setBase(e.target.value as BaseSymbol)}
              className="rounded border border-slate-300 bg-white px-1 py-1 dark:border-slate-600 dark:bg-slate-800"
            >
              {DNA_ALPHABET.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
        )}
        {kind === 'deletion' && (
          <label className="flex flex-col gap-0.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{ru.mutation.length}</span>
            <input
              aria-label={ru.mutation.length}
              type="number"
              min={1}
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="w-16 rounded border border-slate-300 px-1 py-1 dark:border-slate-600 dark:bg-slate-800"
            />
          </label>
        )}
        <PrimaryButton size="sm" onClick={handleApply}>
          {ru.mutation.apply}
        </PrimaryButton>
      </div>

      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{ru.mutation.hint}</p>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
          {errorMessage(error)}
        </p>
      )}

      {result?.ok && (
        <div className="mt-2 space-y-1 text-xs">
          <div className="flex flex-wrap gap-2">
            <span className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
              {ru.mutation.effect}: {effectLabel(result.effect)}
            </span>
            {result.codonBefore && result.codonAfter && (
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono dark:bg-slate-800">
                {ru.mutation.codonChange}: {result.codonBefore} → {result.codonAfter}
              </span>
            )}
          </div>
          {result.aaBefore && result.aaAfter && (
            <div>
              {ru.mutation.aminoChange}:{' '}
              <span className="font-mono">
                {result.aaBefore} → {result.aaAfter}
              </span>
            </div>
          )}
          <div>
            {ru.mutation.mutated}: <span className="font-mono">{result.mutated}</span>
          </div>
          <div>
            {ru.mutation.proteinBefore}:{' '}
            <span className="font-mono">
              {result.proteinBefore.length ? result.proteinBefore.join('-') : '—'}
            </span>
          </div>
          <div>
            {ru.mutation.proteinAfter}:{' '}
            <span className="font-mono">
              {result.proteinAfter.length ? result.proteinAfter.join('-') : '—'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {boardSequence.length > 0 && (
              <button
                type="button"
                className="rounded-md bg-sky-600 px-2 py-1 text-xs font-medium text-white hover:bg-sky-500"
                onClick={() => onApplyToBoard(result.mutated)}
              >
                {ru.mutation.applyToBoard}
              </button>
            )}
            <button
              type="button"
              className="rounded-md bg-slate-200 px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
              onClick={() => onPlaceMutated(result.mutated)}
            >
              {ru.mutation.placeOnBoard}
            </button>
          </div>
        </div>
      )}

      {options?.ok && options.options.length > 0 && (
        <div className="mt-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {ru.mutation.listTitle}
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {options.options.map((o) => (
              <span
                key={o.base}
                className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800"
              >
                {o.base}: {effectLabel(o.effect)}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
