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

  it('FR-20: мутированную цепь можно положить на стол связанной цепью', async () => {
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
    // цепь на столе связана и отображается в свойствах
    expect(screen.getByText('5′-ATGTTCTAA-3′')).toBeInTheDocument();
    expect(screen.getByText('3′-TACAAGATT-5′')).toBeInTheDocument();
  });

  it('FR-18/FR-20: мутация применяется к цепи на столе (заменяет её)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('ДНК-последовательность'), 'ATGTTATAA');
    const pos = screen.getByLabelText('Позиция (1…N)');
    await user.clear(pos);
    await user.type(pos, '6');
    await user.selectOptions(screen.getByLabelText('Основание'), 'C');
    await user.click(screen.getByRole('button', { name: 'Применить мутацию' }));
    await user.click(screen.getByRole('button', { name: 'Положить мутированную цепь на стол' }));
    expect(screen.getByText('5′-ATGTTCTAA-3′')).toBeInTheDocument();

    // вторая мутация: позиция 5, T→A (нонсенс TTA → TAA) — применяем к цепи на столе
    await user.clear(pos);
    await user.type(pos, '5');
    await user.selectOptions(screen.getByLabelText('Основание'), 'A');
    await user.click(screen.getByRole('button', { name: 'Применить мутацию' }));
    await user.click(screen.getByRole('button', { name: 'Применить к цепи на столе' }));

    expect(screen.getByText('5′-ATGTAATAA-3′')).toBeInTheDocument();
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

  it('FR-22: ампликон выводится на стол связанной цепью', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Матрица (5′→3′)'), 'AAAATGCCCGGGTTT');
    await user.type(screen.getByLabelText('Прямой праймер'), 'AAAATG');
    await user.type(screen.getByLabelText('Обратный праймер'), 'AAACCCG');
    await user.click(screen.getByRole('button', { name: 'Запустить ПЦР' }));
    await user.click(screen.getByRole('button', { name: 'Положить ампликон на стол' }));

    expect(screen.getAllByRole('button', { name: /\((A|T|G|C)\)/ })).toHaveLength(15);
    // цепь на столе связана и показана в свойствах
    expect(screen.getByText('5′-AAAATGCCCGGGTTT-3′')).toBeInTheDocument();
    expect(screen.getByText('3′-TTTTACGGGCCCAAA-5′')).toBeInTheDocument();
  });

  it('FR-22: матрицу для ПЦР можно взять со стола', async () => {
    const user = userEvent.setup();
    render(<App />);

    // получаем цепь на столе через вывод мРНК из центральной догмы
    await user.type(screen.getByLabelText(/Введите последовательность/), 'ATGTTTTAA');
    await user.click(screen.getByRole('button', { name: 'Транскрибировать' }));
    await user.click(screen.getByRole('button', { name: 'Вывести мРНК на стол' }));

    await user.click(screen.getByRole('button', { name: 'Взять матрицу со стола' }));
    expect(screen.getByLabelText('Матрица (5′→3′)')).toHaveValue('AUGUUUUAA');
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

describe('Центральная догма → рабочий стол (FR-3, FR-11)', () => {
  it('мРНК можно вывести на стол как связанную цепь', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/Введите последовательность/), 'ATGTTTTAA');
    await user.click(screen.getByRole('button', { name: 'Транскрибировать' }));
    await user.click(screen.getByRole('button', { name: 'Вывести мРНК на стол' }));

    expect(screen.getAllByRole('button', { name: /\((A|T|G|C|U)\)/ })).toHaveLength(9);
    expect(screen.getByText('3′-UACAAAAUU-5′')).toBeInTheDocument();
  });
});

describe('US-5: решётка Пеннета — модальное окно (FR-26, FR-27)', () => {
  async function openPunnett(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole('button', { name: 'Решётка Пеннета' }));
    return screen.getByRole('dialog', { name: 'Решётка Пеннета' });
  }

  it('открывается кнопкой в верхней панели и показывает 25 / 50 / 25 %', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openPunnett(user);
    await user.click(screen.getByRole('button', { name: 'Рассчитать' }));

    expect(screen.getByText(/AA — 25 %/)).toBeInTheDocument();
    expect(screen.getByText(/Aa — 50 %/)).toBeInTheDocument();
    expect(screen.getByText(/aa — 25 %/)).toBeInTheDocument();
    expect(screen.getByText(/Доминантный фенотип — 75 %/)).toBeInTheDocument();
    expect(screen.getByText(/Рецессивный фенотип — 25 %/)).toBeInTheDocument();
  });

  it('закрывается кнопкой «Закрыть»', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openPunnett(user);
    await user.click(screen.getByRole('button', { name: 'Закрыть' }));
    expect(screen.queryByRole('dialog', { name: 'Решётка Пеннета' })).not.toBeInTheDocument();
  });

  it('некорректный генотип → отказ с объяснением', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openPunnett(user);
    const mother = screen.getByLabelText('Генотип матери');
    await user.clear(mother);
    await user.type(mother, 'A');
    await user.click(screen.getByRole('button', { name: 'Рассчитать' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Некорректный генотип: A');
  });

  it('неполное доминирование → три фенотипа', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openPunnett(user);
    await user.selectOptions(screen.getByLabelText('Доминирование'), 'incomplete');
    await user.click(screen.getByRole('button', { name: 'Рассчитать' }));

    // Генотипы и фенотипы совпадают по распределению: две строки с одинаковым текстом.
    expect(screen.getAllByText(/AA — 25 % · Aa — 50 % · aa — 25 %/)).toHaveLength(2);
  });
});
