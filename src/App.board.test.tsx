// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// UI-тесты интерактивного рабочего стола (v0.6): клик-клик соединение,
// снятие выделения по фону, перетаскивание нуклеотидов, drag&drop из «Реактивов».

import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

async function addNucleotides(
  user: ReturnType<typeof userEvent.setup>,
  symbols: Array<'A' | 'T' | 'G' | 'C' | 'U'>,
) {
  const names: Record<string, string> = {
    A: 'Аденин',
    T: 'Тимин',
    G: 'Гуанин',
    C: 'Цитозин',
    U: 'Урацил',
  };
  await user.click(screen.getByRole('button', { name: 'Реактивы' }));
  const dialog = screen.getByRole('dialog', { name: 'Реактивы' });
  for (const s of symbols) {
    await user.click(within(dialog).getByRole('button', { name: `${names[s]} (${s})` }));
    await user.click(within(dialog).getByRole('button', { name: `+ Нуклеотиды: ${s}` }));
  }
  await user.click(within(dialog).getByRole('button', { name: 'Готово' }));
}

describe('FR-2 (v0.6): соединение цепи кликами', () => {
  it('клик по нуклеотиду → клик по другому соединяет цепь, выделение идёт по цепочке', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T', 'G']);
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    expect(screen.getByRole('button', { name: 'Аденин (A)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'Тимин (T)' }));
    expect(screen.getByText('5′-AT-3′')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Тимин (T)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // выделение уже на T — следующий клик по G продолжает цепь
    await user.click(screen.getByRole('button', { name: 'Гуанин (G)' }));
    expect(screen.getByText('5′-ATG-3′')).toBeInTheDocument();
  });

  it('повторный клик по выделенному нуклеотиду снимает выделение', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    const a = screen.getByRole('button', { name: 'Аденин (A)' });
    await user.click(a);
    expect(a).toHaveAttribute('aria-pressed', 'true');
    await user.click(a);
    expect(a).toHaveAttribute('aria-pressed', 'false');
  });

  it('кнопка «Соединить с …» сохраняет работу как альтернатива', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T']);
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    await user.click(screen.getByRole('button', { name: 'Соединить с T' }));
    expect(screen.getByText('5′-AT-3′')).toBeInTheDocument();
  });
});

describe('FR-7 (v0.6): выделение и перемещение нуклеотидов', () => {
  it('клик по пустому месту стола снимает выделение', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    const a = screen.getByRole('button', { name: 'Аденин (A)' });
    await user.click(a);
    expect(a).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByTestId('board-world'));
    expect(a).toHaveAttribute('aria-pressed', 'false');
  });

  it('перетаскивание нуклеотида меняет его координаты', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    const a = screen.getByRole('button', { name: 'Аденин (A)' });
    // стартовая позиция первого нуклеотида: (80, 80)
    expect(a.parentElement).toHaveStyle({ left: '80px', top: '80px' });

    fireEvent.pointerDown(a, { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(a, { clientX: 150, clientY: 130, pointerId: 1 });
    fireEvent.pointerUp(a, { clientX: 150, clientY: 130, pointerId: 1 });

    expect(a.parentElement).toHaveStyle({ left: '130px', top: '110px' });
  });

  it('микродвижение меньше порога (4 px) не считается перетаскиванием', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    const a = screen.getByRole('button', { name: 'Аденин (A)' });
    fireEvent.pointerDown(a, { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(a, { clientX: 102, clientY: 101, pointerId: 1 });
    fireEvent.pointerUp(a, { clientX: 102, clientY: 101, pointerId: 1 });
    expect(a.parentElement).toHaveStyle({ left: '80px', top: '80px' });
  });
});

describe('FR-1 (v0.6): drag&drop нуклеотида из «Реактивов» на стол', () => {
  it('перетаскивание A из панели в точку стола создаёт нуклеотид в точке сброса', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Реактивы' }));
    const dialog = screen.getByRole('dialog', { name: 'Реактивы' });
    const paletteA = within(dialog).getByRole('button', { name: 'Аденин (A)' });

    const store: Record<string, string> = {};
    const dataTransfer = {
      setData: (key: string, value: string) => {
        store[key] = value;
      },
      getData: (key: string) => store[key] ?? '',
      effectAllowed: '',
      dropEffect: 'copy',
    };

    fireEvent.dragStart(paletteA, { dataTransfer });
    const board = screen.getByTestId('board');
    fireEvent.dragOver(board, { dataTransfer, clientX: 300, clientY: 200 });
    fireEvent.drop(board, { dataTransfer, clientX: 300, clientY: 200 });

    // нуклеотид появился на столе в точке сброса и стал активной цепью
    expect(screen.getByText('5′-A-3′')).toBeInTheDocument();
    const boardA = screen
      .getAllByRole('button', { name: 'Аденин (A)' })
      .find((el) => el.closest('[data-testid="board"]'));
    expect(boardA).toBeDefined();
    expect(boardA?.parentElement).toHaveStyle({ left: '300px', top: '200px' });
  });
});

describe('FR-53/54 (v0.7): панорама стола, зум и рабочая миникарта', () => {
  it('перетаскивание пустого места панорамирует стол: тянем содержимое за руку', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    const scroll = screen.getByTestId('board-scroll');
    expect(scroll).toHaveClass('canvas-pan');

    // тянем влево-вверх: содержимое уезжает за рукой, scrollLeft/Top растут
    fireEvent.pointerDown(scroll, { button: 0, clientX: 500, clientY: 300, pointerId: 1 });
    fireEvent.pointerMove(scroll, { clientX: 350, clientY: 250, pointerId: 1 });
    expect(scroll.scrollLeft).toBe(150);
    expect(scroll.scrollTop).toBe(50);
    expect(scroll).toHaveClass('canvas-panning');
    fireEvent.pointerUp(scroll, { clientX: 350, clientY: 250, pointerId: 1 });
    expect(scroll).toHaveClass('canvas-pan');

    // клик после панорамы не снимает выделение
    fireEvent.click(scroll);
    expect(screen.getByRole('button', { name: 'Аденин (A)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('Ctrl+колесо меняет размер нуклеотидов (зум FR-53)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    const board = screen.getByTestId('board');
    const a = screen.getByRole('button', { name: 'Аденин (A)' });
    expect(a).toHaveStyle({ width: '48px', height: '48px' });

    fireEvent.wheel(board, { deltaY: 100, ctrlKey: true });
    expect(a).toHaveStyle({ width: '32px', height: '32px' });

    fireEvent.wheel(board, { deltaY: -100, ctrlKey: true });
    expect(a).toHaveStyle({ width: '48px', height: '48px' });
  });

  it('миникарта — навигация: клик центрирует вид (scroll контейнера), рамка вьюпорта', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    const minimap = screen.getByTestId('board-minimap');
    expect(minimap).toHaveAccessibleName(
      'Миникарта: клик или перетаскивание — переместить вид стола',
    );
    // jsdom: размечаем миникарту 180×135
    minimap.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 180,
        height: 135,
        right: 180,
        bottom: 135,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    const scroll = screen.getByTestId('board-scroll');
    // клик в центр миникарты → центр мира (600, 450)
    fireEvent.pointerDown(minimap, { button: 0, clientX: 90, clientY: 67.5, pointerId: 2 });
    expect(scroll.scrollLeft).toBe(600);
    expect(scroll.scrollTop).toBe(450);

    // scroll-событие обновляет рамку вьюпорта: x = 600 * (180/1200) = 90, y = 450 * 0.15 = 67.5
    fireEvent.scroll(scroll);
    const vp = screen.getByTestId('minimap-viewport');
    expect(vp).toHaveAttribute('x', '90');
    expect(vp).toHaveAttribute('y', '67.5');
  });

  it('drop из «Реактивов» после панорамы учитывает прокрутку стола', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    const scroll = screen.getByTestId('board-scroll');
    // панорама: сдвиг содержимого на 150 влево и 30 вверх → scrollLeft=150, scrollTop=30
    fireEvent.pointerDown(scroll, { button: 0, clientX: 500, clientY: 300, pointerId: 1 });
    fireEvent.pointerMove(scroll, { clientX: 350, clientY: 270, pointerId: 1 });
    fireEvent.pointerUp(scroll, { clientX: 350, clientY: 270, pointerId: 1 });
    expect(scroll.scrollLeft).toBe(150);
    expect(scroll.scrollTop).toBe(30);

    await user.click(screen.getByRole('button', { name: 'Реактивы' }));
    const dialog = screen.getByRole('dialog', { name: 'Реактивы' });
    const paletteT = within(dialog).getByRole('button', { name: 'Тимин (T)' });
    const store: Record<string, string> = {};
    const dataTransfer = {
      setData: (key: string, value: string) => {
        store[key] = value;
      },
      getData: (key: string) => store[key] ?? '',
      effectAllowed: '',
      dropEffect: 'copy',
    };
    fireEvent.dragStart(paletteT, { dataTransfer });
    const board = screen.getByTestId('board');
    fireEvent.dragOver(board, { dataTransfer, clientX: 300, clientY: 200 });
    fireEvent.drop(board, { dataTransfer, clientX: 300, clientY: 200 });

    const boardT = screen
      .getAllByRole('button', { name: 'Тимин (T)' })
      .find((el) => el.closest('[data-testid="board"]'));
    // мир: 300+150 = 450, 200+30 = 230
    expect(boardT?.parentElement).toHaveStyle({ left: '450px', top: '230px' });
  });

  it('отмена после перетаскивания нуклеотида возвращает его на прежнее место', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    const a = screen.getByRole('button', { name: 'Аденин (A)' });
    fireEvent.pointerDown(a, { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(a, { clientX: 150, clientY: 130, pointerId: 1 });
    fireEvent.pointerUp(a, { clientX: 150, clientY: 130, pointerId: 1 });
    expect(a.parentElement).toHaveStyle({ left: '130px', top: '110px' });

    await user.click(screen.getByRole('button', { name: 'Отменить' }));
    expect(screen.getByRole('button', { name: 'Аденин (A)' }).parentElement).toHaveStyle({
      left: '80px',
      top: '80px',
    });
  });
});
