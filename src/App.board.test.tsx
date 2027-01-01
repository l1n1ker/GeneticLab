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
  it('клик по фону стола снимает выделение', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    const a = screen.getByRole('button', { name: 'Аденин (A)' });
    await user.click(a);
    expect(a).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByTestId('board-backdrop'));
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
