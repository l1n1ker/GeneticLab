// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Панель центральной догмы (FR-9, FR-11, FR-12, FR-13, FR-15, US-2):
// ввод последовательности → транскрипция → трансляция → карточка аминокислоты.

import { useMemo, useState } from 'react';
import { PrimaryButton, SecondaryButton } from '../components/ui';
import { type TranslationResult, transcribe, translate } from '../domain/centralDogma';
import { getAminoAcid } from '../domain/data/codons';
import type { DomainError } from '../domain/errors';
import { errorMessage, ru } from '../i18n/ru';

export interface DogmaPanelProps {
  /** Цепь со стола (для кнопки «Взять цепь со стола»). */
  boardSequence: string;
  /** FR-3: вывести последовательность (мРНК) на рабочий стол как новую цепь. */
  onPlaceSequence: (sequence: string) => void;
}

export function DogmaPanel({ boardSequence, onPlaceSequence }: DogmaPanelProps) {
  const [input, setInput] = useState('');
  const [mrna, setMrna] = useState<string | null>(null);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [error, setError] = useState<DomainError | null>(null);
  const [selectedAa, setSelectedAa] = useState<string | null>(null);

  const aaCard = useMemo(() => {
    if (!selectedAa) return null;
    try {
      return getAminoAcid(selectedAa);
    } catch {
      return null;
    }
  }, [selectedAa]);

  function reset() {
    setError(null);
    setResult(null);
    setSelectedAa(null);
  }

  function handleTranscribe() {
    reset();
    setInput((current) => current);
    const t = transcribe(input);
    if (!t.ok) {
      setError(t);
      setMrna(null);
      return;
    }
    setMrna(t.mrna);
  }

  function handleTranslate() {
    reset();
    const base = mrna ?? input;
    const r = translate(base);
    if (!r.ok) {
      setError(r);
      setResult(null);
      return;
    }
    setResult(r);
    setMrna(r.mrna);
  }

  return (
    <section
      aria-label={ru.dogma.title}
      className="rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {ru.dogma.title}
      </h3>

      <div className="flex flex-wrap gap-2">
        <input
          aria-label={ru.dogma.placeholder}
          placeholder={ru.dogma.placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="min-w-[220px] flex-1 rounded-md border border-slate-300 px-2 py-1.5 font-mono text-sm dark:border-slate-600 dark:bg-slate-800"
        />
        {boardSequence.length > 0 && (
          <SecondaryButton
            size="sm"
            onClick={() => {
              reset();
              setInput(boardSequence);
            }}
          >
            {ru.dogma.useBoardChain}
          </SecondaryButton>
        )}
        <PrimaryButton size="sm" onClick={handleTranscribe}>
          {ru.dogma.transcribe}
        </PrimaryButton>
        <PrimaryButton size="sm" tone="emerald" onClick={handleTranslate}>
          {ru.dogma.translate}
        </PrimaryButton>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
          {errorMessage(error)}
        </p>
      )}

      {!error && !mrna && !result && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{ru.dogma.empty}</p>
      )}

      {mrna && (
        <div className="mt-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">{ru.dogma.mrna}</div>
          <div className="font-mono text-base">5′-{mrna}-3′</div>
          <button
            type="button"
            onClick={() => onPlaceSequence(mrna)}
            className="mt-1 rounded-md bg-slate-200 px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
          >
            {ru.dogma.placeMrna}
          </button>
        </div>
      )}

      {result && (
        <div className="mt-2 space-y-2">
          {!result.startFound && (
            <p className="text-sm text-amber-700 dark:text-amber-300">{ru.dogma.startNotFound}</p>
          )}
          {result.startFound && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`rounded px-2 py-0.5 font-medium ${
                  result.stopFound
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
                }`}
              >
                {result.stopFound ? ru.dogma.stopFound : ru.dogma.stopNotFound}
              </span>
              <span className="text-slate-500">
                {ru.dogma.startFound}: {result.startIndex}
              </span>
            </div>
          )}

          {result.codons.length > 0 && (
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{ru.dogma.protein}</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {result.codons.map((codon) => (
                  <button
                    key={`${codon.index}-${codon.bases}`}
                    type="button"
                    title={`${codon.bases} → ${codon.code3} (${codon.name})`}
                    onClick={() => setSelectedAa(codon.code1)}
                    className={`rounded-md px-2 py-1 font-mono text-xs ${
                      codon.isStop
                        ? 'bg-red-100 font-semibold text-red-800 dark:bg-red-900/40 dark:text-red-200'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {codon.code3}
                    <span className="ml-1 text-[10px] text-slate-500">{codon.bases}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {aaCard && (
        <div className="mt-2 rounded-md bg-slate-50 p-2 text-xs dark:bg-slate-800">
          <div className="font-semibold">
            {ru.aa.title}: {aaCard.name}
          </div>
          <div>
            {ru.aa.code3}: {aaCard.code3} · {ru.aa.code1}: {aaCard.code1}
          </div>
          <div>
            {ru.aa.polarity}: {aaCard.polarity === 'polar' ? ru.aa.polar : ru.aa.nonpolar} ·{' '}
            {ru.aa.charge}:{' '}
            {aaCard.charge === 'negative'
              ? ru.aa.negative
              : aaCard.charge === 'positive'
                ? ru.aa.positive
                : ru.aa.neutral}
          </div>
        </div>
      )}
    </section>
  );
}
