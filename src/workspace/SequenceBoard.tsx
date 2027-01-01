// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// 2D-стол сборки цепи (FR-1, FR-2, FR-7, FR-10, FR-53, FR-54). Никакой биологии:
// только отображение экземпляров и команды (выбор, соединение, удаление).

import { ChipButton } from '../components/ui';
import { type BaseSymbol, NUCLEOTIDES } from '../domain/data/nucleotides';
import type { LabState } from '../domain/store';
import { ru } from '../i18n/ru';
import { NUC_SIZES, type NucSize } from './visualSettings';

export const BOARD_WIDTH = 900;
export const BOARD_HEIGHT = 420;

export interface SequenceBoardProps {
  state: LabState;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onConnect: (fromId: string, toId: string) => void;
  onRemove: (id: string) => void;
  nucSize?: NucSize;
}

export function SequenceBoard({
  state,
  selectedId,
  onSelect,
  onConnect,
  onRemove,
  nucSize = 'md',
}: SequenceBoardProps) {
  if (state.nucleotides.length === 0) {
    return (
      <div className="board-dots flex h-full min-h-[320px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
        {ru.board.empty}
      </div>
    );
  }

  const size = NUC_SIZES[nucSize];
  const half = size.px / 2;

  return (
    <section
      aria-label={ru.board.chainLabel}
      className="board-dots relative block max-h-[560px] min-h-[320px] w-full overflow-auto rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="relative" style={{ width: BOARD_WIDTH, height: BOARD_HEIGHT }}>
        {state.nucleotides.map((nuc) => {
          const nucInfo = NUCLEOTIDES[nuc.symbol as BaseSymbol];
          const isSelected = selectedId === nuc.id;
          const hasOutgoing = state.bonds.some((b) => b.from === nuc.id);
          const hasIncoming = state.bonds.some((b) => b.to === nuc.id);
          return (
            <div
              key={nuc.id}
              className="absolute flex flex-col items-center gap-1"
              style={{ left: nuc.x, top: nuc.y }}
            >
              <button
                type="button"
                aria-label={`${nucInfo.name} (${nuc.symbol})`}
                aria-pressed={isSelected}
                className={`flex items-center justify-center rounded-full font-bold text-white shadow transition ${
                  isSelected ? 'ring-4 ring-sky-400' : 'ring-2 ring-white/70'
                }`}
                style={{
                  backgroundColor: nucInfo.color,
                  width: size.px,
                  height: size.px,
                  fontSize: size.font,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(nuc.id);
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
          className="pointer-events-none absolute top-2 right-2 h-16 w-28 rounded border border-slate-300 bg-white/70 dark:border-slate-600 dark:bg-slate-900/70"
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
    </section>
  );
}
