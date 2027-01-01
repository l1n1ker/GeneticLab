// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// 2D-стол сборки цепи (FR-1, FR-2, FR-7, FR-10, FR-53, FR-54, v0.6–v0.7).
// Прямое манипулирование: клик-клик соединение, перетаскивание нуклеотидов,
// drop из «Реактивов», панорамирование (drag по пустому месту — нативная
// прокрутка контейнера, как в химлаборатории), рабочая миникарта и зум
// Ctrl+колесо. Никакой биологии — только команды хосту.

import {
  type DragEvent as ReactDragEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { ChipButton } from '../components/ui';
import { type BaseSymbol, NUCLEOTIDES } from '../domain/data/nucleotides';
import { BOARD_HEIGHT, BOARD_WIDTH, type LabState } from '../domain/store';
import { ru } from '../i18n/ru';
import { NUC_SIZES, type NucSize } from './visualSettings';

export const MINIMAP_WIDTH = 180;
export const MINIMAP_HEIGHT = 135;

export interface SequenceBoardProps {
  state: LabState;
  selectedId: string | null;
  /** Снять выделение (клик по пустому месту стола). */
  onSelect: (id: string | null) => void;
  /** Клик по нуклеотиду: выбрать или соединить с выбранным (FR-2, v0.6). */
  onNucleotideClick: (id: string) => void;
  /** Явное соединение «выбранный → целевой» (кнопка «→»). */
  onConnect: (fromId: string, toId: string) => void;
  onRemove: (id: string) => void;
  /** Живое перетаскивание нуклеотида (FR-7, v0.6–v0.7). */
  onMove: (id: string, x: number, y: number) => void;
  /** Конец перетаскивания (один шаг истории/ленты на drag, v0.7). */
  onMoveEnd: () => void;
  /** Drop нуклеотида из «Реактивов» в точку мира стола (FR-1, v0.6). */
  onDropSymbol: (symbol: string, x: number, y: number) => void;
  /** Ctrl+колесо: зум размера нуклеотида (FR-53). */
  onZoomStep?: (direction: 'in' | 'out') => void;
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
  onMoveEnd,
  onDropSymbol,
  onZoomStep,
  nucSize = 'md',
}: SequenceBoardProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const boardElRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const justDraggedRef = useRef(false);
  // FR-54 (v0.7): панорама — нативная прокрутка контейнера (как в химлаборатории):
  // drag по пустому месту тянет содержимое за руку (scrollLeft = left − dx).
  const panRef = useRef<{
    id: number;
    x: number;
    y: number;
    left: number;
    top: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const zoomRef = useRef(onZoomStep);
  zoomRef.current = onZoomStep;
  const [panning, setPanning] = useState(false);
  // Рамка вьюпорта на миникарте — обновляется по событию scroll контейнера.
  const [viewport, setViewport] = useState({ left: 0, top: 0, width: 0, height: 0 });

  const size = NUC_SIZES[nucSize];
  const half = size.px / 2;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () =>
      setViewport({
        left: el.scrollLeft,
        top: el.scrollTop,
        width: el.clientWidth,
        height: el.clientHeight,
      });
    update();
    el.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Ctrl/⌘+колесо — зум размера нуклеотидов (FR-53); обычное колесо —
  // нативная прокрутка контейнера (вертикаль, Shift — горизонталь).
  useEffect(() => {
    const el = boardElRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      zoomRef.current?.(e.deltaY > 0 ? 'out' : 'in');
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  /** Координаты мира = клиентские − позиция контейнера + его прокрутка. */
  function clientToWorld(clientX: number, clientY: number) {
    const el = scrollRef.current;
    const rect = el?.getBoundingClientRect();
    return {
      x: clientX - (rect?.left ?? 0) + (el?.scrollLeft ?? 0),
      y: clientY - (rect?.top ?? 0) + (el?.scrollTop ?? 0),
    };
  }

  // --- Перетаскивание нуклеотида (FR-7) ---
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
    if (d.moved) {
      e.preventDefault();
      onMoveEnd();
    }
  }

  // --- Панорама: drag по пустому месту тянет содержимое за руку (v0.7) ---
  function handleBoardPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (
      target.closest('button, input, textarea, a, [data-nucleotide], [data-testid="board-minimap"]')
    ) {
      return;
    }
    const el = e.currentTarget;
    panRef.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: el.scrollLeft,
      top: el.scrollTop,
      moved: false,
    };
    try {
      el.setPointerCapture?.(e.pointerId);
    } catch {
      // не критично
    }
  }

  function handleBoardPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const pan = panRef.current;
    if (!pan || pan.id !== e.pointerId) return;
    const dx = e.clientX - pan.x;
    const dy = e.clientY - pan.y;
    if (!pan.moved && Math.hypot(dx, dy) < 4) return; // порог против клика
    pan.moved = true;
    setPanning(true);
    e.currentTarget.scrollLeft = pan.left - dx;
    e.currentTarget.scrollTop = pan.top - dy;
  }

  function handleBoardPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    if (panRef.current?.moved) suppressClickRef.current = true;
    panRef.current = null;
    setPanning(false);
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // не критично
    }
  }

  function handleBoardPointerCancel() {
    panRef.current = null;
    setPanning(false);
  }

  function handleBoardClick(e: ReactMouseEvent<HTMLDivElement>) {
    // После панорамы клик не считается кликом по пустому месту.
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, [data-nucleotide], [data-testid="board-minimap"]')) {
      return;
    }
    onSelect(null);
  }

  // --- Миникарта (v0.7): клик/перетаскивание центрирует видимую область ---
  const sx = MINIMAP_WIDTH / BOARD_WIDTH;
  const sy = MINIMAP_HEIGHT / BOARD_HEIGHT;

  function jumpTo(clientX: number, clientY: number, mapEl: HTMLElement) {
    const rect = mapEl.getBoundingClientRect();
    const x = (clientX - rect.left) / sx;
    const y = (clientY - rect.top) / sy;
    const ws = scrollRef.current;
    if (!ws) return;
    ws.scrollLeft = x - ws.clientWidth / 2;
    ws.scrollTop = y - ws.clientHeight / 2;
  }

  function handleMinimapPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    e.stopPropagation();
    const mapEl = e.currentTarget;
    jumpTo(e.clientX, e.clientY, mapEl);
    const onMove = (ev: PointerEvent) => jumpTo(ev.clientX, ev.clientY, mapEl);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  // --- Drag&drop из «Реактивов» (FR-1, v0.6): координаты — точка мира ---
  function handleDragOver(e: ReactDragEvent<HTMLElement>) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  }

  function handleDrop(e: ReactDragEvent<HTMLElement>) {
    e.preventDefault();
    const symbol = e.dataTransfer?.getData('text/plain') ?? '';
    if (!symbol) return;
    const p = clientToWorld(e.clientX, e.clientY);
    onDropSymbol(symbol, p.x, p.y);
  }

  const isEmpty = state.nucleotides.length === 0;

  return (
    <section
      aria-label={ru.board.chainLabel}
      data-testid="board"
      ref={boardElRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="relative h-[72vh] min-h-[480px] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
    >
      {/* Прокручиваемый стол: мир 1200×900, панорама — drag по пустому месту
          (контрастная рука .canvas-pan, как в химлаборатории). */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: панорама и снятие выделения — pointer-взаимодействие стола (FR-54); клавиатура — на кнопках нуклеотидов */}
      <div
        ref={scrollRef}
        data-testid="board-scroll"
        className={`h-full w-full overflow-auto ${panning ? 'canvas-panning' : 'canvas-pan'}`}
        onPointerDown={handleBoardPointerDown}
        onPointerMove={handleBoardPointerMove}
        onPointerUp={handleBoardPointerUp}
        onPointerCancel={handleBoardPointerCancel}
        onClick={handleBoardClick}
      >
        {isEmpty ? (
          <div className="flex h-full min-h-[480px] items-center justify-center p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {ru.board.empty}
          </div>
        ) : (
          <div
            data-testid="board-world"
            className="board-dots relative"
            style={{ width: BOARD_WIDTH, height: BOARD_HEIGHT }}
          >
            {state.nucleotides.map((nuc) => {
              const nucInfo = NUCLEOTIDES[nuc.symbol as BaseSymbol];
              const isSelected = selectedId === nuc.id;
              const hasOutgoing = state.bonds.some((b) => b.from === nuc.id);
              const hasIncoming = state.bonds.some((b) => b.to === nuc.id);
              return (
                <div
                  key={nuc.id}
                  data-nucleotide={nuc.id}
                  className="absolute z-10 flex flex-col items-center gap-1"
                  style={{ left: nuc.x, top: nuc.y }}
                >
                  <button
                    type="button"
                    aria-label={`${nucInfo.name} (${nuc.symbol})`}
                    aria-pressed={isSelected}
                    className={`flex touch-none cursor-grab items-center justify-center rounded-full font-bold text-white shadow transition ${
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
      </div>

      {/* FR-54 / v0.7: рабочая миникарта (как в химлаборатории) — вне скролл-
          контейнера, клик/перетаскивание центрирует вид; рамка вьюпорта. */}
      {!isEmpty && (
        <button
          type="button"
          data-testid="board-minimap"
          aria-label={ru.board.minimapAria}
          title={ru.board.minimapAria}
          onPointerDown={handleMinimapPointerDown}
          className="absolute bottom-3 left-3 z-20 block cursor-pointer touch-none rounded-lg border-0 bg-white/80 p-0 shadow-md ring-1 ring-slate-300 select-none dark:bg-slate-800/80 dark:ring-slate-600"
          style={{ width: MINIMAP_WIDTH, height: MINIMAP_HEIGHT }}
        >
          <svg width={MINIMAP_WIDTH} height={MINIMAP_HEIGHT} className="block" aria-hidden="true">
            {state.nucleotides.map((n) => (
              <circle
                key={`mini-${n.id}`}
                cx={n.x * sx}
                cy={n.y * sy}
                r={2}
                fill={NUCLEOTIDES[n.symbol as BaseSymbol].color}
                stroke="#fff"
                strokeWidth={0.5}
              />
            ))}
            <rect
              data-testid="minimap-viewport"
              x={viewport.left * sx}
              y={viewport.top * sy}
              width={viewport.width * sx}
              height={viewport.height * sy}
              className="fill-sky-400/20 stroke-sky-600 dark:stroke-sky-400"
              strokeWidth={1.5}
            />
          </svg>
        </button>
      )}
    </section>
  );
}
