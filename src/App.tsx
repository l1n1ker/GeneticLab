// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Корневой компонент приложения (M0–M3): связывает Domain Core, 2D-стол, свойства цепи,
// центральную догму, мутации, ПЦР, научный режим, обучение, отмену действий и ленту событий.
// Вся биология — в src/domain (правило SDD).

import { type ChangeEvent, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import demoWorkspace from '../content/examples/demo-workspace.json';
import { GhostButton, PrimaryButton } from './components/ui';
import { type BaseSymbol, NUCLEOTIDES, PALETTE_ORDER } from './domain/data/nucleotides';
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
  placeNucleotideAt,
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
import { EventLogModal } from './workspace/EventLogModal';
import { InheritanceModal } from './workspace/InheritanceModal';
import { MutationPanel } from './workspace/MutationPanel';
import { PcrPanel } from './workspace/PcrPanel';
import { ReagentsModal } from './workspace/ReagentsModal';
import { ResearchPanel } from './workspace/ResearchPanel';
import { SequenceBoard } from './workspace/SequenceBoard';
import { SequenceProperties } from './workspace/SequenceProperties';
import { createSession, type SessionEventInput, sessionReducer } from './workspace/session';
import { type NucSize, readStoredNucSize, storeNucSize } from './workspace/visualSettings';

export function App() {
  const [session, dispatch] = useReducer(sessionReducer, createInitialState(), createSession);
  const state = session.lab;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reagentsOpen, setReagentsOpen] = useState(false);
  const [punnettOpen, setPunnettOpen] = useState(false);
  const [kbOpen, setKbOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [error, setErrorText] = useState<string | null>(null);
  const [complementChoices, setComplementChoices] = useState<Record<string, BaseSymbol>>({});
  const [nucSize, setNucSize] = useState<NucSize>(readStoredNucSize);
  /** Состояние стола до начала перетаскивания нуклеотида (для одного шага undo). */
  const moveStartRef = useRef<LabState | null>(null);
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

  /** FR-46: зафиксировать новое состояние стола (в историю отмены) и событие (FR-44). */
  function commit(next: LabState, event?: SessionEventInput) {
    dispatch({ type: 'commit', next, event });
  }

  /** FR-46: отменить последнее действие. */
  function handleUndo() {
    setSelectedId(null);
    setErrorText(null);
    moveStartRef.current = null;
    dispatch({ type: 'undo' });
  }

  // FR-46 / FR-55: Ctrl+Z / ⌘Z — отмена действия (не перехватываем в полях ввода).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      setSelectedId(null);
      setErrorText(null);
      dispatch({ type: 'undo' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function handlePlace(symbols: BaseSymbol[]) {
    const r = placeNucleotides(state, symbols);
    commit(r.state, { kind: 'place', data: { count: symbols.length } });
    setErrorText(null);
  }

  /** FR-1 (v0.6): drag&drop нуклеотида из «Реактивов» в точку стола. */
  function handleDropSymbol(symbol: string, x: number, y: number) {
    if (!(symbol in NUCLEOTIDES)) return;
    const r = placeNucleotideAt(state, symbol as BaseSymbol, x, y);
    commit(r.state, { kind: 'place', data: { count: 1 } });
    setSelectedId(r.id);
    setErrorText(null);
  }

  /** FR-7 (v0.6–v0.7): живое перетаскивание нуклеотида; шаг истории — по окончании. */
  function handleMove(id: string, x: number, y: number) {
    if (!moveStartRef.current) moveStartRef.current = state;
    dispatch({ type: 'move', id, x, y });
  }

  /** Конец перетаскивания: один шаг отмены и запись в ленту на весь drag. */
  function handleMoveEnd() {
    const start = moveStartRef.current;
    moveStartRef.current = null;
    if (start) dispatch({ type: 'moveEnd', previous: start });
  }

  /** Ctrl+колесо: зум размера нуклеотида (FR-53). */
  function handleZoomStep(direction: 'in' | 'out') {
    const order: NucSize[] = ['sm', 'md', 'lg'];
    const idx = order.indexOf(nucSize);
    const next =
      order[Math.min(order.length - 1, Math.max(0, idx + (direction === 'in' ? 1 : -1)))];
    if (next !== nucSize) handleNucSizeChange(next);
  }

  function handleConnect(fromId: string, toId: string) {
    const r = connectNucleotides(state, fromId, toId);
    if (!r.ok) {
      setErrorText(errorTextOf(r));
      return;
    }
    const from = state.nucleotides.find((n) => n.id === fromId);
    const to = state.nucleotides.find((n) => n.id === toId);
    commit(r.state, {
      kind: 'connect',
      data: { from: from?.symbol ?? '?', to: to?.symbol ?? '?' },
    });
    setErrorText(null);
  }

  /**
   * FR-2 (v0.6): клик по нуклеотиду — выбрать; клик по другому — соединить
   * выбранный 3'-конец с его 5'-концом и перевести выделение на целевой
   * (последовательная сборка цепи кликами). Повторный клик снимает выделение.
   */
  function handleNucleotideClick(id: string) {
    if (selectedId === null) {
      setSelectedId(id);
      setErrorText(null);
      return;
    }
    if (selectedId === id) {
      setSelectedId(null);
      return;
    }
    const r = connectNucleotides(state, selectedId, id);
    if (!r.ok) {
      setErrorText(errorTextOf(r));
      return;
    }
    const from = state.nucleotides.find((n) => n.id === selectedId);
    const to = state.nucleotides.find((n) => n.id === id);
    commit(r.state, {
      kind: 'connect',
      data: { from: from?.symbol ?? '?', to: to?.symbol ?? '?' },
    });
    setSelectedId(id);
    setErrorText(null);
  }

  function handleRemove(id: string) {
    const nuc = state.nucleotides.find((n) => n.id === id);
    commit(removeNucleotide(state, id), { kind: 'remove', data: { symbol: nuc?.symbol ?? '?' } });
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
    commit(r.state, { kind: 'place-chain', data: { sequence } });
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
    commit(r.state, { kind: 'replace-chain', data: { sequence } });
    setSelectedId(r.ids[r.ids.length - 1] ?? null);
    setErrorText(null);
  }

  function loadWorkspaceText(text: string, kind: 'load' | 'example') {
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
    commit(applied.state, { kind });
    setSelectedId(null);
    setErrorText(null);
  }

  /** FR-45: пример-стол из content/examples/demo-workspace.json. */
  function handleExample() {
    loadWorkspaceText(JSON.stringify(demoWorkspace), 'example');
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
      loadWorkspaceText(text, 'load');
    } catch {
      setErrorText(ru.workspace.loadError);
    }
  }

  function handleClear() {
    commit(createInitialState(), { kind: 'clear' });
    setSelectedId(null);
    setErrorText(null);
  }

  function handleNucSizeChange(size: NucSize) {
    setNucSize(size);
    storeNucSize(size);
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
          <GhostButton onClick={() => setLogOpen(true)}>{ru.toolbar.log}</GhostButton>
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
          <GhostButton onClick={handleUndo} disabled={session.history.length === 0} title="Ctrl+Z">
            {ru.toolbar.undo}
          </GhostButton>
          <GhostButton onClick={toggleTheme} aria-label={ru.theme.toggle} title={ru.theme.toggle}>
            {mode === 'dark' ? ru.theme.lightShort : ru.theme.darkShort}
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
            onNucleotideClick={handleNucleotideClick}
            onConnect={handleConnect}
            onRemove={handleRemove}
            onMove={handleMove}
            onMoveEnd={handleMoveEnd}
            onDropSymbol={handleDropSymbol}
            onZoomStep={handleZoomStep}
            nucSize={nucSize}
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
            aria-label={ru.visual.title}
            className="rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <h3 className="mb-2 text-sm font-semibold">{ru.visual.title}</h3>
            <label className="flex flex-col gap-0.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">{ru.visual.size}</span>
              <select
                aria-label={ru.visual.size}
                value={nucSize}
                onChange={(e) => handleNucSizeChange(e.target.value as NucSize)}
                className="rounded border border-slate-300 bg-white px-1 py-1 text-sm dark:border-slate-600 dark:bg-slate-800"
              >
                <option value="sm">{ru.visual.sm}</option>
                <option value="md">{ru.visual.md}</option>
                <option value="lg">{ru.visual.lg}</option>
              </select>
            </label>
          </section>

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
                {/* FR-38: легенда оснований */}
                <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                  {PALETTE_ORDER.map((s) => (
                    <span key={s} className="flex items-center gap-1">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: NUCLEOTIDES[s].color }}
                      />
                      {`${s} — ${NUCLEOTIDES[s].name}`}
                    </span>
                  ))}
                </div>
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
      <EventLogModal open={logOpen} onClose={() => setLogOpen(false)} events={session.events} />
    </div>
  );
}

function errorTextOf(err: DomainError): string {
  return errorMessage(err);
}
