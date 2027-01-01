// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Панель свойств цепи (FR-3, FR-4 в объёме M0) и подбор комплементарной цепи (FR-2, DR-2).

import { type BaseSymbol, NUCLEOTIDES, PALETTE_ORDER } from '../domain/data/nucleotides';
import { complement, gcContent, meltingTemp, molecularMass } from '../domain/sequence';
import type { Chain } from '../domain/store';
import { ru } from '../i18n/ru';

export interface SequencePropertiesProps {
  chain: Chain | null;
  choices?: Record<string, BaseSymbol>;
  onChooseComplement?: (chain: Chain, index: number, base: BaseSymbol) => void;
}

export function SequenceProperties({
  chain,
  choices,
  onChooseComplement,
}: SequencePropertiesProps) {
  if (!chain) {
    return (
      <section
        aria-label={ru.properties.title}
        className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
      >
        {ru.properties.empty}
      </section>
    );
  }

  const seq = chain.sequence;
  const comp = complement(seq, chain.alphabet);
  const gc = gcContent(seq);
  const mass = molecularMass(seq, chain.alphabet);
  const tm = meltingTemp(seq);

  return (
    <section
      aria-label={ru.properties.title}
      className="rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {ru.properties.title}
      </h3>

      <div className="mb-2">
        <div className="text-xs text-slate-500 dark:text-slate-400">{ru.properties.sequence}</div>
        <div className="font-mono text-base tracking-wide">5′-{seq}-3′</div>
      </div>

      <div className="mb-3">
        <div className="text-xs text-slate-500 dark:text-slate-400">{ru.properties.complement}</div>
        <div className="font-mono text-base tracking-wide">3′-{comp}-5′</div>
      </div>

      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">{ru.properties.length}</dt>
          <dd className="font-semibold">
            {seq.length} {ru.properties.lengthUnit}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">{ru.properties.gc}</dt>
          <dd className="font-semibold">{gc} %</dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">{ru.properties.mass}</dt>
          <dd className="font-semibold">
            {mass} {ru.properties.massUnit}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">{ru.properties.tm}</dt>
          <dd className="font-semibold">
            {tm.value} {ru.properties.tmUnit}{' '}
            <span className="font-normal text-slate-500">
              ({tm.method === 'wallace' ? ru.properties.methodWallace : ru.properties.methodChester}
              )
            </span>
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex gap-1">
        {chain.symbols.map((symbol: BaseSymbol, i) => (
          <span
            key={chain.ids[i]}
            className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: NUCLEOTIDES[symbol].color }}
            title={NUCLEOTIDES[symbol].name}
          >
            {symbol}
          </span>
        ))}
      </div>

      {onChooseComplement && (
        <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-700">
          <div className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">
            {ru.properties.complementSlotTitle}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {chain.symbols.map((base, i) => {
              const key = `${chain.startId}:${i}`;
              const value = choices?.[key] ?? '';
              return (
                <label key={key} className="flex items-center gap-1 text-xs">
                  <span className="font-mono font-semibold">{base}</span>
                  <select
                    aria-label={`Комплемент к позиции ${i + 1} (${base})`}
                    value={value}
                    onChange={(e) => onChooseComplement(chain, i, e.target.value as BaseSymbol)}
                    className="rounded border border-slate-300 bg-white px-1 py-0.5 dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option value="">{ru.properties.choose}</option>
                    {PALETTE_ORDER.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
