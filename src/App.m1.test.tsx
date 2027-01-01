// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Приёмочные UI-тесты M1: US-3 (мутации), US-4 (ПЦР), US-5 (решётка Пеннета).

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('US-3: мутация — миссенс Leu → Phe (FR-17, FR-19, FR-20)', () => {
  it('ATGTTATAA, позиция 6, замена A→C → ATGTTCTAA, миссенс Leu → Phe', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('ДНК-последовательность'), 'ATGTTATAA');
    const pos = screen.getByLabelText('Позиция (1…N)');
    await user.clear(pos);
    await user.type(pos, '6');
    await user.selectOptions(screen.getByLabelText('Основание'), 'C');
    await user.click(screen.getByRole('button', { name: 'Применить мутацию' }));

    expect(screen.getByText('ATGTTCTAA')).toBeInTheDocument();
    expect(screen.getByText('Эффект: миссенс (missense)')).toBeInTheDocument();
    expect(screen.getByText('Leu → Phe')).toBeInTheDocument();
    expect(screen.getByText('Кодон: UUA → UUC')).toBeInTheDocument();
    // список возможных замен в позиции (FR-19)
    expect(screen.getByText(/Все замены в позиции/)).toBeInTheDocument();
  });

  it('FR-20: мутированную цепь можно положить на стол', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('ДНК-последовательность'), 'ATGTTATAA');
    const pos = screen.getByLabelText('Позиция (1…N)');
    await user.clear(pos);
    await user.type(pos, '6');
    await user.selectOptions(screen.getByLabelText('Основание'), 'C');
    await user.click(screen.getByRole('button', { name: 'Применить мутацию' }));
    await user.click(screen.getByRole('button', { name: 'Положить мутированную цепь на стол' }));

    expect(screen.getAllByRole('button', { name: /\((A|T|G|C)\)/ })).toHaveLength(9);
  });

  it('DR-7: нет старт-кодона → честная ошибка', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('ДНК-последовательность'), 'TTATTATAA');
    const pos = screen.getByLabelText('Позиция (1…N)');
    await user.clear(pos);
    await user.type(pos, '1');
    await user.click(screen.getByRole('button', { name: 'Применить мутацию' }));

    expect(screen.getByRole('alert')).toHaveTextContent('нет старт-кодона AUG');
  });
});

describe('US-4: ПЦР (FR-22…24)', () => {
  it('10 циклов → 1024 копии, ампликон 15 нт', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Матрица (5′→3′)'), 'AAAATGCCCGGGTTT');
    await user.type(screen.getByLabelText('Прямой праймер'), 'AAAATG');
    await user.type(screen.getByLabelText('Обратный праймер'), 'AAACCCG');
    await user.click(screen.getByRole('button', { name: 'Запустить ПЦР' }));

    expect(screen.getByText('1024')).toBeInTheDocument();
    expect(screen.getByText(/15 нт/)).toBeInTheDocument();
    expect(screen.getByText('AAAATGCCCGGGTTT')).toBeInTheDocument();
    expect(screen.getByText(/Tm прямого праймера/)).toBeInTheDocument();
  });

  it('праймер не найден → отказ с объяснением', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Матрица (5′→3′)'), 'AAAATGCCCGGGTTT');
    await user.type(screen.getByLabelText('Прямой праймер'), 'TTTTTT');
    await user.type(screen.getByLabelText('Обратный праймер'), 'AAACCCG');
    await user.click(screen.getByRole('button', { name: 'Запустить ПЦР' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Праймер «TTTTTT» не найден');
  });
});

describe('US-5: решётка Пеннета (FR-26, FR-27)', () => {
  it('Aa × Aa → 25 / 50 / 25 %, фенотипы 75 / 25 %', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Рассчитать' }));

    expect(screen.getByText(/AA — 25 %/)).toBeInTheDocument();
    expect(screen.getByText(/Aa — 50 %/)).toBeInTheDocument();
    expect(screen.getByText(/aa — 25 %/)).toBeInTheDocument();
    expect(screen.getByText(/Доминантный фенотип — 75 %/)).toBeInTheDocument();
    expect(screen.getByText(/Рецессивный фенотип — 25 %/)).toBeInTheDocument();
  });

  it('некорректный генотип → отказ с объяснением', async () => {
    const user = userEvent.setup();
    render(<App />);

    const mother = screen.getByLabelText('Генотип матери');
    await user.clear(mother);
    await user.type(mother, 'A');
    await user.click(screen.getByRole('button', { name: 'Рассчитать' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Некорректный генотип: A');
  });

  it('неполное доминирование → три фенотипа', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByLabelText('Доминирование'), 'incomplete');
    await user.click(screen.getByRole('button', { name: 'Рассчитать' }));

    // Генотипы и фенотипы совпадают по распределению: две строки с одинаковым текстом.
    expect(screen.getAllByText(/AA — 25 % · Aa — 50 % · aa — 25 %/)).toHaveLength(2);
  });
});
