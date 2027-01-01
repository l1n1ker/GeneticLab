// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Корневой компонент приложения (M0–M1): связывает Domain Core, 2D-стол, свойства цепи,
// центральную догму, мутации, ПЦР, наследование и 3D-инспектор.
// Вся биология — в src/domain (правило SDD).

import { useMemo, useState } from 'react';
import { GhostButton, PrimaryButton } from './components/ui';
import { type BaseSymbol, DNA_ALPHABET } from './domain/data/nucleotides';
import type { DomainError } from './domain/errors';
import { checkComplement, normalizeSequence } from './domain/sequence';
import {
  type Chain,
  chainContaining,
  connectNucleotides,
  createInitialState,
  deriveChains,
  type LabState,
  placeNucleotides,
  removeNucleotide,
} from './domain/store';
import { errorMessage, ru } from './i18n/ru';
import { DnaHelix } from './inspector3d/DnaHelix';
import { DogmaPanel } from './workspace/DogmaPanel';
import { InheritancePanel } from './workspace/InheritancePanel';
import { MutationPanel } from './workspace/MutationPanel';
import { PcrPanel } from './workspace/PcrPanel';
import { ReagentsModal } from './workspace/ReagentsModal';
import { SequenceBoard } from './workspace/SequenceBoard';
import { SequenceProperties } from './workspace/SequenceProperties';

export function App() {
  const [state, setState] = useState<LabState>(createInitialState);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reagentsOpen, setReagentsOpen] = useState(false);
  const [error, setErrorText] = useState<string | null>(null);
  const [complementChoices, setComplementChoices] = useState<Record<string, BaseSymbol>>({});

  const chains = useMemo(() => deriveChains(state), [state]);

  // Активная цепь для свойств и 3D: выбранная (содержащая выделенный нуклеотид)
  // либо первая цепь стола.
  const activeChain = useMemo(() => {
    if (selectedId) {
      const has = state.nucleotides.some((n) => n.id === selectedId);
      if (has) return chainContaining(state, selectedId);
    }
    return chains[0] ?? null;
  }, [state, selectedId, chains]);

  function handlePlace(symbols: BaseSymbol[]) {
    setState((prev) => placeNucleotides(prev, symbols).state);
    setErrorText(null);
  }

  function handleConnect(fromId: string, toId: string) {
    const r = connectNucleotides(state, fromId, toId);
    if (!r.ok) {
      setErrorText(errorTextOf(r));
      return;
    }
    setState(r.state);
    setErrorText(null);
  }

  function handleRemove(id: string) {
    setState((prev) => removeNucleotide(prev, id));
    if (selectedId === id) setSelectedId(null);
    setErrorText(null);
  }

  function handleChooseComplement(chain: Chain, index: number, base: BaseSymbol) {
    if (!base) return;
    const res = checkComplement(chain.symbols[index], base, chain.alphabet);
    if (!res.ok) {
      setErrorText(errorTextOf(res));
      return;
    }
    setErrorText(null);
    setComplementChoices((prev) => ({ ...prev, [`${chain.startId}:${index}`]: base }));
  }

  /** FR-20: мутированная цепь кладётся на стол как новый объект (origin = мутация). */
  function handlePlaceMutated(sequence: string) {
    const norm = normalizeSequence(sequence);
    if (!norm.ok) {
      setErrorText(errorTextOf(norm));
      return;
    }
    const symbols = norm.value.sequence
      .toUpperCase()
      .split('')
      .filter((ch): ch is BaseSymbol => (DNA_ALPHABET as readonly string[]).includes(ch));
    setState((prev) => placeNucleotides(prev, symbols).state);
    setErrorText(null);
  }

  function handleClear() {
    setState(createInitialState());
    setSelectedId(null);
    setErrorText(null);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-sky-700 dark:text-sky-400">
            {ru.app.title}
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400">{ru.app.subtitle}</span>
        </div>
        <GhostButton onClick={handleClear} disabled={state.nucleotides.length === 0}>
          {ru.toolbar.clear}
        </GhostButton>
      </header>

      <div className="flex flex-1 flex-col gap-3 p-3 lg:flex-row">
        <main className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <PrimaryButton onClick={() => setReagentsOpen(true)}>
              {ru.toolbar.reagents}
            </PrimaryButton>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {ru.board.selectHint}
            </span>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
            >
              {error}
            </div>
          )}

          <SequenceBoard
            state={state}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onConnect={handleConnect}
            onRemove={handleRemove}
          />

          <DogmaPanel boardSequence={activeChain?.sequence ?? ''} />
          <MutationPanel
            boardSequence={activeChain?.sequence ?? ''}
            onPlaceMutated={handlePlaceMutated}
          />
          <PcrPanel />
          <InheritancePanel />
        </main>

        <aside className="flex w-full flex-col gap-3 lg:w-[340px]">
          <SequenceProperties
            chain={activeChain}
            choices={complementChoices}
            onChooseComplement={handleChooseComplement}
          />
          <section
            aria-label={ru.inspector3d.title}
            className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
          >
            <h3 className="mb-2 text-sm font-semibold">{ru.inspector3d.title}</h3>
            {activeChain && activeChain.sequence.length > 0 ? (
              <>
                <DnaHelix
                  sequence={activeChain.sequence}
                  alphabet={activeChain.alphabet}
                  height={260}
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {ru.inspector3d.caption}
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">{ru.inspector3d.empty}</p>
            )}
          </section>
        </aside>
      </div>

      <ReagentsModal
        open={reagentsOpen}
        onClose={() => setReagentsOpen(false)}
        onPlace={handlePlace}
      />
    </div>
  );
}

function errorTextOf(err: DomainError): string {
  return errorMessage(err);
}
