// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// «Научный режим» (M2, FR-29…35, FR-52): FASTA-импорт/экспорт, ORF по 6 рамкам,
// GC-профиль, кодонный профиль, сравнение последовательностей, обратный перевод.
// Вся биология — в Domain Core; панель только вызывает команды.

import { useState } from 'react';
import { PrimaryButton } from '../components/ui';
import { type AlignmentResult, globalAlignment } from '../domain/alignment';
import { type CodonUsageResult, codonUsage } from '../domain/codonUsage';
import type { DomainError } from '../domain/errors';
import { type FastaRecord, formatFasta, parseFasta } from '../domain/fasta';
import { type GcProfileResult, gcProfile } from '../domain/gcProfile';
import { findLongestOrf, findOrfs, type Orf } from '../domain/orf';
import { type ReverseTranslationResult, reverseTranslate } from '../domain/reverseTranslate';
import { gcContent } from '../domain/sequence';
import { errorMessage, ru } from '../i18n/ru';

export interface ResearchPanelProps {
  /** FR-30: вывести разобранную последовательность на рабочий стол. */
  onPlaceSequence: (sequence: string) => void;
}

export function ResearchPanel({ onPlaceSequence }: ResearchPanelProps) {
  const [fastaText, setFastaText] = useState('');
  const [records, setRecords] = useState<FastaRecord[] | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [error, setError] = useState<DomainError | null>(null);

  const [orfs, setOrfs] = useState<Orf[] | null>(null);
  const [longest, setLongest] = useState<Orf | null>(null);
  const [windowSize, setWindowSize] = useState('30');
  const [step, setStep] = useState('10');
  const [gc, setGc] = useState<GcProfileResult | null>(null);
  const [codons, setCodons] = useState<CodonUsageResult | null>(null);
  const [exported, setExported] = useState<string | null>(null);

  const [second, setSecond] = useState('');
  const [alignment, setAlignment] = useState<AlignmentResult | null>(null);
  const [proteinText, setProteinText] = useState('');
  const [variants, setVariants] = useState<ReverseTranslationResult | null>(null);

  const active =
    records && records.length > 0 ? records[Math.min(activeIdx, records.length - 1)] : null;

  function clearAnalysis() {
    setOrfs(null);
    setLongest(null);
    setGc(null);
    setCodons(null);
    setExported(null);
    setAlignment(null);
  }

  function handleLoad() {
    setError(null);
    clearAnalysis();
    const r = parseFasta(fastaText);
    if (!r.ok) {
      setError(r);
      setRecords(null);
      return;
    }
    setRecords(r.records);
    setActiveIdx(0);
  }

  function handleOrfs() {
    if (!active) return;
    setError(null);
    const r = findOrfs(active.sequence);
    if (!r.ok) {
      setError(r);
      setOrfs(null);
      setLongest(null);
      return;
    }
    setOrfs(r.orfs);
    setLongest(findLongestOrf(r.orfs));
  }

  function handleGc() {
    if (!active) return;
    setError(null);
    const r = gcProfile(active.sequence, Number(windowSize), Number(step));
    if (!r.ok) {
      setError(r);
      setGc(null);
      return;
    }
    setGc(r);
  }

  function handleCodons() {
    if (!active) return;
    setError(null);
    const r = codonUsage(active.sequence);
    if (!r.ok) {
      setError(r);
      setCodons(null);
      return;
    }
    setCodons(r);
  }

  function handleExport() {
    if (!active) return;
    setError(null);
    setExported(formatFasta(active.id, active.sequence, active.description));
  }

  function handleCompare() {
    if (!active) return;
    setError(null);
    const r = globalAlignment(active.sequence, second);
    if (!r.ok) {
      setError(r);
      setAlignment(null);
      return;
    }
    setAlignment(r);
  }

  function handleReverse() {
    setError(null);
    const r = reverseTranslate(proteinText);
    if (!r.ok) {
      setError(r);
      setVariants(null);
      return;
    }
    setVariants(r);
  }

  return (
    <section
      aria-label={ru.research.title}
      className="rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <h3 className="mb-2 text-sm font-semibold">{ru.research.title}</h3>

      <textarea
        aria-label={ru.research.fastaLabel}
        placeholder={ru.research.fastaPlaceholder}
        rows={3}
        value={fastaText}
        onChange={(e) => setFastaText(e.target.value)}
        className="w-full rounded border border-slate-300 px-2 py-1 font-mono text-xs dark:border-slate-600 dark:bg-slate-800"
      />

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <PrimaryButton size="sm" onClick={handleLoad}>
          {ru.research.load}
        </PrimaryButton>
        {records && records.length > 1 && (
          <div className="flex flex-wrap gap-1">
            {records.map((rec, idx) => (
              <button
                key={rec.id}
                type="button"
                aria-pressed={idx === activeIdx}
                aria-label={ru.research.recordItem.replace('{id}', rec.id)}
                className={`rounded px-2 py-0.5 font-mono text-xs ${
                  idx === activeIdx
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
                onClick={() => setActiveIdx(idx)}
              >
                {rec.id}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
          {errorMessage(error)}
        </p>
      )}

      {!records && !error && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{ru.research.empty}</p>
      )}

      {active && (
        <div className="mt-2 space-y-2 text-xs">
          <div className="rounded bg-slate-50 px-2 py-1 dark:bg-slate-800">
            <span className="font-semibold">{active.id}</span>
            {active.description ? ` — ${active.description}` : ''} · {active.sequence.length}{' '}
            {ru.properties.lengthUnit} · GC {gcContent(active.sequence)} %
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-md bg-slate-200 px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
              onClick={() => onPlaceSequence(active.sequence)}
            >
              {ru.research.placeOnBoard}
            </button>
            <button
              type="button"
              className="rounded-md bg-slate-200 px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
              onClick={handleExport}
            >
              {ru.research.export}
            </button>
          </div>

          {exported && (
            <pre className="overflow-x-auto rounded bg-slate-50 px-2 py-1 font-mono text-[11px] dark:bg-slate-800">
              {exported}
            </pre>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <PrimaryButton size="sm" onClick={handleOrfs}>
              {ru.research.orf}
            </PrimaryButton>
            <button
              type="button"
              className="rounded-md bg-slate-200 px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
              onClick={handleCodons}
            >
              {ru.research.codons}
            </button>
            <label className="flex items-center gap-1">
              <span className="text-slate-500 dark:text-slate-400">{ru.research.window}</span>
              <input
                aria-label={ru.research.window}
                type="number"
                min={1}
                value={windowSize}
                onChange={(e) => setWindowSize(e.target.value)}
                className="w-14 rounded border border-slate-300 px-1 py-0.5 dark:border-slate-600 dark:bg-slate-800"
              />
            </label>
            <label className="flex items-center gap-1">
              <span className="text-slate-500 dark:text-slate-400">{ru.research.step}</span>
              <input
                aria-label={ru.research.step}
                type="number"
                min={1}
                value={step}
                onChange={(e) => setStep(e.target.value)}
                className="w-14 rounded border border-slate-300 px-1 py-0.5 dark:border-slate-600 dark:bg-slate-800"
              />
            </label>
            <button
              type="button"
              className="rounded-md bg-slate-200 px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
              onClick={handleGc}
            >
              {ru.research.gc}
            </button>
          </div>

          {orfs && (
            <div>
              <div>
                {ru.research.orfFound}: {orfs.length}
              </div>
              {orfs.length === 0 ? (
                <p className="text-slate-500">{ru.research.noOrfs}</p>
              ) : (
                <ul className="mt-1 space-y-0.5 font-mono">
                  {orfs.map((o) => {
                    const isLongest =
                      longest && longest.strand === o.strand && longest.start === o.start;
                    return (
                      <li key={`${o.strand}-${o.frame}-${o.start}-${o.end}`}>
                        {`${o.strand === 'sense' ? '+' : '−'}${o.frame + 1} ${o.start}…${o.end} · ${o.lengthAa} ${ru.research.aaUnit} · ${o.protein}`}
                        {isLongest ? ` · ${ru.research.longest}` : ''}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {gc && (
            <div>
              <div>{`${ru.research.gcSummary}: ${gc.windows.length} · ${ru.research.gcMin} ${gc.min} % · ${ru.research.gcMax} ${gc.max} % · ${ru.research.gcAvg} ${gc.average} %`}</div>
              <div className="mt-1 flex max-h-24 flex-wrap gap-1 overflow-y-auto font-mono">
                {gc.windows.map((w) => (
                  <span
                    key={`${w.start}-${w.end}`}
                    className="rounded bg-slate-100 px-1 dark:bg-slate-800"
                  >
                    {`${w.start}–${w.end}: ${w.gc} %`}
                  </span>
                ))}
              </div>
            </div>
          )}

          {codons && (
            <div>
              <div>{`${ru.research.codonTotal}: ${codons.total}`}</div>
              <div className="mt-1 flex flex-wrap gap-1 font-mono">
                {codons.entries.map((e) => (
                  <span key={e.codon} className="rounded bg-slate-100 px-1 dark:bg-slate-800">
                    {`${e.codon} × ${e.count} (${e.aminoAcid})`}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-slate-200 pt-2 dark:border-slate-700">
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex flex-1 flex-col gap-0.5">
                <span className="text-slate-500 dark:text-slate-400">{ru.research.second}</span>
                <input
                  aria-label={ru.research.second}
                  value={second}
                  onChange={(e) => setSecond(e.target.value)}
                  className="rounded border border-slate-300 px-2 py-1 font-mono text-xs dark:border-slate-600 dark:bg-slate-800"
                />
              </label>
              <PrimaryButton size="sm" onClick={handleCompare}>
                {ru.research.compare}
              </PrimaryButton>
            </div>
            {alignment && (
              <div className="mt-1 space-y-1">
                <div>{`${ru.research.identity}: ${alignment.identityPercent} %`}</div>
                <div className="overflow-x-auto font-mono text-[11px]">
                  <div>{alignment.alignedA}</div>
                  <div>{alignment.alignedB}</div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-2 dark:border-slate-700">
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex flex-1 flex-col gap-0.5">
                <span className="text-slate-500 dark:text-slate-400">{ru.research.protein}</span>
                <input
                  aria-label={ru.research.protein}
                  value={proteinText}
                  onChange={(e) => setProteinText(e.target.value)}
                  className="rounded border border-slate-300 px-2 py-1 font-mono text-xs dark:border-slate-600 dark:bg-slate-800"
                />
              </label>
              <PrimaryButton size="sm" onClick={handleReverse}>
                {ru.research.reverse}
              </PrimaryButton>
            </div>
            {variants && (
              <div className="mt-1 space-y-1">
                <div>{`${ru.research.variantsShown}: ${variants.variants.length} · ${ru.research.variantsTotal}: ${variants.total}`}</div>
                <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                  {variants.variants.map((v) => (
                    <span key={v} className="rounded bg-slate-100 px-1 dark:bg-slate-800">
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
