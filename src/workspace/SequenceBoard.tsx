// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// 2D-стол сборки цепи (FR-1, FR-2, FR-7, FR-10, FR-53, FR-54, v0.6): прямое
// манипулирование — клик-клик соединение, перетаскивание нуклеотидов, drop из
// «Реактивов», клик по фону снимает выделение. Никакой биологии — только команды.

import {
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
  useRef,
} from 'react';
import { ChipButton } from '../components/ui';
import { type BaseSymbol, NUCLEOTIDES } from '../domain/data/nucleotides';
import { BOARD_HEIGHT, BOARD_WIDTH, type LabState } from '../domain/store';
import { ru } from '../i18n/ru';
import { NUC_SIZES, type NucSize } from './visualSettings';

export interface SequenceBoardProps {
  state: LabState;
  selectedId: string | null;
  /** Снять выделение (клик по фону стола). */
  onSelect: (id: string | null) => void;
  /** Клик по нуклеотиду: выбрать или соединить с выбранным (FR-2, v0.6). */
  onNucleotideClick: (id: string) => void;
  /** Явное соединение «выбранный → целевой» (кнопка «→»). */
  onConnect: (fromId: string, toId: string) => void;
  onRemove: (id: string) => void;
  /** Перетаскивание нуклеотида (FR-7, v0.6). */
  onMove: (id: string, x: number, y: number) => void;
  /** Drop нуклеотида из «Реактивов» в точку стола (FR-1, v0.6). */
  onDropSymbol: (symbol: string, x: number, y: number) => void;
  nucSize?: NucSize;
}

export function SequenceBoard({
  state,
  selectedId,
  onSelect,
  onNucleotideClick,
  onConnect,
  onRemove,
  onMove,
  onDropSymbol,
  nucSize = 'md',
}: SequenceBoardProps) {
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const justDraggedRef = useRef(false);

  const size = NUC_SIZES[nucSize];
  const half = size.px / 2;

  function handlePointerDown(
    e: ReactPointerEvent<HTMLButtonElement>,
    nucId: string,
    nucX: number,
    nucY: number,
  ) {
    if (e.button !== undefined && e.button !== 0) return;
    dragRef.current = {
      id: nucId,
      startX: e.clientX,
      startY: e.clientY,
      originX: nucX,
      originY: nucY,
      moved: false,
    };
    justDraggedRef.current = false;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // setPointerCapture может отсутствовать (jsdom) — не критично.
    }
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLButtonElement>, nucId: string) {
    const d = dragRef.current;
    if (!d || d.id !== nucId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    justDraggedRef.current = true;
    onMove(nucId, d.originX + dx, d.originY + dy);
  }

  function handlePointerUp(e: ReactPointerEvent<HTMLButtonElement>, nucId: string) {
    const d = dragRef.current;
    if (!d || d.id !== nucId) return;
    dragRef.current = null;
    if (d.moved) e.preventDefault();
  }

  function handleDragOver(e: ReactDragEvent<HTMLElement>) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  }

  function handleDrop(e: ReactDragEvent<HTMLElement>) {
    e.preventDefault();
    const symbol = e.dataTransfer?.getData('text/plain') ?? '';
    if (!symbol) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left + e.currentTarget.scrollLeft;
    const y = e.clientY - rect.top + e.currentTarget.scrollTop;
    onDropSymbol(symbol, x, y);
  }

  const isEmpty = state.nucleotides.length === 0;

  return (
    <section
      aria-label={ru.board.chainLabel}
      data-testid="board"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="board-dots relative block max-h-[560px] min-h-[320px] w-full overflow-auto rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
    >
      {isEmpty ? (
        <div className="flex h-full min-h-[320px] items-center justify-center p-6 text-center text-sm text-slate-500 dark:text-slate-400">
          {ru.board.empty}
        </div>
      ) : (
        <div className="relative" style={{ width: BOARD_WIDTH, height: BOARD_HEIGHT }}>
          {/* Клик по фону снимает выделение (FR-7, v0.6) */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            data-testid="board-backdrop"
            className="absolute inset-0 z-0 cursor-default"
            onClick={() => onSelect(null)}
          />

          {state.nucleotides.map((nuc) => {
            const nucInfo = NUCLEOTIDES[nuc.symbol as BaseSymbol];
            const isSelected = selectedId === nuc.id;
            const hasOutgoing = state.bonds.some((b) => b.from === nuc.id);
            const hasIncoming = state.bonds.some((b) => b.to === nuc.id);
            return (
              <div
                key={nuc.id}
                className="absolute z-10 flex flex-col items-center gap-1"
                style={{ left: nuc.x, top: nuc.y }}
              >
                <button
                  type="button"
                  aria-label={`${nucInfo.name} (${nuc.symbol})`}
                  aria-pressed={isSelected}
                  className={`flex touch-none items-center justify-center rounded-full font-bold text-white shadow transition ${
                    isSelected ? 'ring-4 ring-sky-400' : 'ring-2 ring-white/70'
                  }`}
                  style={{
                    backgroundColor: nucInfo.color,
                    width: size.px,
                    height: size.px,
                    fontSize: size.font,
                  }}
                  onPointerDown={(e) => handlePointerDown(e, nuc.id, nuc.x, nuc.y)}
                  onPointerMove={(e) => handlePointerMove(e, nuc.id)}
                  onPointerUp={(e) => handlePointerUp(e, nuc.id)}
                  onPointerCancel={(e) => handlePointerUp(e, nuc.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (justDraggedRef.current) {
                      justDraggedRef.current = false;
                      return;
                    }
                    onNucleotideClick(nuc.id);
                  }}
                >
                  {nuc.symbol}
                </button>
                <div className="flex gap-0.5">
                  {selectedId && selectedId !== nuc.id && (
                    <ChipButton
                      tone="sky"
                      title={ru.board.connect5}
                      aria-label={`Соединить с ${nuc.symbol}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onConnect(selectedId, nuc.id);
                      }}
                    >
                      →
                    </ChipButton>
                  )}
                  <ChipButton
                    tone="red"
                    title={ru.board.remove}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(nuc.id);
                    }}
                  >
                    ✕
                  </ChipButton>
                </div>
                {hasOutgoing && (
                  <span className="text-[10px] text-slate-400" title="3′-конец занят">
                    3′→
                  </span>
                )}
                {hasIncoming && (
                  <span className="text-[10px] text-slate-400" title="5′-конец занят">
                    ←5′
                  </span>
                )}
              </div>
            );
          })}

          {/* FR-54: миникарта — обзорная схема расположения нуклеотидов (декоративная). */}
          <div
            data-testid="board-minimap"
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 z-10 h-16 w-28 rounded border border-slate-300 bg-white/70 dark:border-slate-600 dark:bg-slate-900/70"
          >
            {state.nucleotides.map((n) => (
              <span
                key={`mini-${n.id}`}
                className="absolute h-1 w-1 rounded-full"
                style={{
                  left: `${(n.x / BOARD_WIDTH) * 100}%`,
                  top: `${(n.y / BOARD_HEIGHT) * 100}%`,
                  backgroundColor: NUCLEOTIDES[n.symbol as BaseSymbol].color,
                }}
              />
            ))}
          </div>

          {/* Линии связей между нуклеотидами цепи */}
          <svg
            className="pointer-events-none absolute inset-0"
            width={BOARD_WIDTH}
            height={BOARD_HEIGHT}
            aria-hidden="true"
          >
            {state.bonds.map((bond) => {
              const a = state.nucleotides.find((n) => n.id === bond.from);
              const b = state.nucleotides.find((n) => n.id === bond.to);
              if (!a || !b) return null;
              return (
                <line
                  key={bond.id}
                  x1={a.x + half}
                  y1={a.y + half}
                  x2={b.x + half}
                  y2={b.y + half}
                  stroke="#64748b"
                  strokeWidth="2.5"
                />
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}
