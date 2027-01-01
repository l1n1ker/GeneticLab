// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Корневой компонент приложения (M0–M2): связывает Domain Core, 2D-стол, свойства цепи,
// центральную догму, мутации, ПЦР, научный режим, обучение и 3D-инспектор.
// Вся биология — в src/domain (правило SDD).

import { type ChangeEvent, useMemo, useRef, useState } from 'react';
import demoWorkspace from '../content/examples/demo-workspace.json';
import { GhostButton, PrimaryButton } from './components/ui';
import type { BaseSymbol } from './domain/data/nucleotides';
import type { DomainError } from './domain/errors';
import { checkComplement } from './domain/sequence';
import {
  type Chain,
  chainContaining,
  connectNucleotides,
  createInitialState,
  deriveChains,
  type LabState,
  placeChain,
  placeNucleotides,
  removeNucleotide,
  replaceChain,
} from './domain/store';
import { applyWorkspace, parseWorkspaceFile, serializeWorkspaceJson } from './domain/workspaceFile';
import { errorMessage, ru } from './i18n/ru';
import { DnaHelix } from './inspector3d/DnaHelix';
import { KnowledgeBaseModal } from './learning/KnowledgeBaseModal';
import { MissionsModal } from './learning/MissionsModal';
import { useTheme } from './theme';
import { DogmaPanel } from './workspace/DogmaPanel';
import { InheritanceModal } from './workspace/InheritanceModal';
import { MutationPanel } from './workspace/MutationPanel';
import { PcrPanel } from './workspace/PcrPanel';
import { ReagentsModal } from './workspace/ReagentsModal';
import { ResearchPanel } from './workspace/ResearchPanel';
import { SequenceBoard } from './workspace/SequenceBoard';
import { SequenceProperties } from './workspace/SequenceProperties';

export function App() {
  const [state, setState] = useState<LabState>(createInitialState);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reagentsOpen, setReagentsOpen] = useState(false);
  const [punnettOpen, setPunnettOpen] = useState(false);
  const [kbOpen, setKbOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [error, setErrorText] = useState<string | null>(null);
  const [complementChoices, setComplementChoices] = useState<Record<string, BaseSymbol>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mode, toggle: toggleTheme } = useTheme();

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

  /**
   * FR-3/FR-20/FR-22/FR-30: вывод результата (цепь, мРНК, ампликон, мутация)
   * на рабочий стол отдельной цепью.
   */
  function handlePlaceSequence(sequence: string) {
    const r = placeChain(state, sequence);
    if (!r.ok) {
      setErrorText(errorTextOf(r));
      return;
    }
    setState(r.state);
    setSelectedId(r.ids[r.ids.length - 1] ?? null);
    setErrorText(null);
  }

  /** FR-18/FR-20: применить мутацию к выбранной цепи на столе (заменить её). */
  function handleApplyMutated(sequence: string) {
    if (!selectedId) return;
    const r = replaceChain(state, selectedId, sequence);
    if (!r.ok) {
      setErrorText(errorTextOf(r));
      return;
    }
    setState(r.state);
    setSelectedId(r.ids[r.ids.length - 1] ?? null);
    setErrorText(null);
  }

  function loadWorkspaceText(text: string) {
    const parsed = parseWorkspaceFile(text);
    if (!parsed.ok) {
      setErrorText(errorTextOf(parsed));
      return;
    }
    const applied = applyWorkspace(parsed.chains);
    if (!applied.ok) {
      setErrorText(errorTextOf(applied));
      return;
    }
    setState(applied.state);
    setSelectedId(null);
    setErrorText(null);
  }

  /** FR-45: пример-стол из content/examples/demo-workspace.json. */
  function handleExample() {
    loadWorkspaceText(JSON.stringify(demoWorkspace));
  }

  /** FR-39: сохранение рабочего пространства в JSON-файл. */
  function handleSave() {
    try {
      const json = serializeWorkspaceJson(state);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'geneticlab-workspace.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setErrorText(null);
    } catch {
      setErrorText(ru.workspace.saveError);
    }
  }

  async function handleFileChosen(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      loadWorkspaceText(text);
    } catch {
      setErrorText(ru.workspace.loadError);
    }
  }

  function handleClear() {
    setState(createInitialState());
    setSelectedId(null);
    setErrorText(null);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-sky-700 dark:text-sky-400">
            {ru.app.title}
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400">{ru.app.subtitle}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <PrimaryButton size="sm" onClick={() => setReagentsOpen(true)}>
            {ru.toolbar.reagents}
          </PrimaryButton>
          <GhostButton onClick={() => setPunnettOpen(true)}>{ru.toolbar.punnett}</GhostButton>
          <GhostButton onClick={() => setKbOpen(true)}>{ru.toolbar.knowledge}</GhostButton>
          <GhostButton onClick={() => setMissionsOpen(true)}>{ru.toolbar.missions}</GhostButton>
          <GhostButton onClick={handleExample}>{ru.toolbar.example}</GhostButton>
          <GhostButton onClick={handleSave} disabled={state.nucleotides.length === 0}>
            {ru.toolbar.save}
          </GhostButton>
          <GhostButton onClick={() => fileInputRef.current?.click()}>{ru.toolbar.load}</GhostButton>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            aria-label={ru.toolbar.load}
            className="hidden"
            onChange={handleFileChosen}
          />
          <GhostButton onClick={toggleTheme} aria-label={ru.theme.toggle} title={ru.theme.toggle}>
            {mode === 'dark' ? 'Светлая' : 'Тёмная'}
          </GhostButton>
          <GhostButton onClick={handleClear} disabled={state.nucleotides.length === 0}>
            {ru.toolbar.clear}
          </GhostButton>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-3 p-3 lg:flex-row">
        <main className="flex min-w-0 flex-1 flex-col gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">{ru.board.selectHint}</span>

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

          <DogmaPanel
            boardSequence={activeChain?.sequence ?? ''}
            onPlaceSequence={handlePlaceSequence}
          />
          <MutationPanel
            boardSequence={activeChain?.sequence ?? ''}
            onPlaceMutated={handlePlaceSequence}
            onApplyToBoard={handleApplyMutated}
          />
          <PcrPanel
            boardSequence={activeChain?.sequence ?? ''}
            onPlaceSequence={handlePlaceSequence}
          />
          <ResearchPanel onPlaceSequence={handlePlaceSequence} />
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
      <InheritanceModal open={punnettOpen} onClose={() => setPunnettOpen(false)} />
      <KnowledgeBaseModal open={kbOpen} onClose={() => setKbOpen(false)} />
      <MissionsModal open={missionsOpen} onClose={() => setMissionsOpen(false)} />
    </div>
  );
}

function errorTextOf(err: DomainError): string {
  return errorMessage(err);
}
