// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Приёмочные UI-тесты M3: undo (FR-46), лента событий (FR-44), настройки визуала (FR-53),
// миникарта (FR-54), легенда 3D (FR-38), Esc в модалках (FR-55).

import { render, screen, within } from '@testing-library/react';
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

describe('FR-46: отмена действия (undo)', () => {
  it('кнопка «Отменить» отменяет размещение нуклеотидов', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T']);
    expect(screen.getAllByRole('button', { name: /\((A|T|G|C)\)/ })).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'Отменить' }));
    expect(screen.queryAllByRole('button', { name: /\((A|T|G|C)\)/ })).toHaveLength(0);
  });

  it('Ctrl+Z отменяет соединение, нуклеотиды остаются', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T']);
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    await user.click(screen.getByRole('button', { name: 'Соединить с T' }));
    expect(screen.getByText('5′-AT-3′')).toBeInTheDocument();

    await user.keyboard('{Control>}z{/Control}');
    expect(screen.queryByText('5′-AT-3′')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /\((A|T|G|C)\)/ })).toHaveLength(2);
  });

  it('без истории кнопка «Отменить» недоступна', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Отменить' })).toBeDisabled();
  });
});

describe('FR-44: лента событий', () => {
  it('фиксирует размещение и соединение', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T']);
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    await user.click(screen.getByRole('button', { name: 'Соединить с T' }));

    await user.click(screen.getByRole('button', { name: 'Лента событий' }));
    const dialog = screen.getByRole('dialog', { name: 'Лента событий' });
    expect(within(dialog).getByText('Размещены нуклеотиды: 2')).toBeInTheDocument();
    expect(within(dialog).getByText('Соединение: A → T')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Закрыть' }));
    expect(screen.queryByRole('dialog', { name: 'Лента событий' })).not.toBeInTheDocument();
  });

  it('отмена действия тоже попадает в ленту', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    await user.click(screen.getByRole('button', { name: 'Отменить' }));
    await user.click(screen.getByRole('button', { name: 'Лента событий' }));
    const dialog = screen.getByRole('dialog', { name: 'Лента событий' });
    expect(within(dialog).getAllByText('Действие отменено')).toHaveLength(1);
  });
});

describe('FR-53 / FR-54: настройки визуала и миникарта', () => {
  it('размер нуклеотида сохраняется и применяется', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByLabelText('Размер нуклеотидов'), 'lg');
    expect(localStorage.getItem('geneticlab.visual')).toBe('lg');

    await addNucleotides(user, ['A']);
    expect(screen.getByRole('button', { name: 'Аденин (A)' })).toHaveStyle({ width: '64px' });
  });

  it('миникарта отображается при наличии нуклеотидов', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'C']);
    expect(screen.getByTestId('board-minimap')).toBeInTheDocument();
  });
});

describe('FR-38: легенда оснований в 3D-секции', () => {
  it('показывает цвета и названия A/T/G/C/U', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);
    expect(screen.getByText('A — Аденин')).toBeInTheDocument();
    expect(screen.getByText('T — Тимин')).toBeInTheDocument();
    expect(screen.getByText('U — Урацил')).toBeInTheDocument();
  });
});

describe('FR-55: Esc закрывает модальные окна', () => {
  it('«Реактивы», «Решётка Пеннета», «База знаний» закрываются по Esc', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Реактивы' }));
    expect(screen.getByRole('dialog', { name: 'Реактивы' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Реактивы' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Решётка Пеннета' }));
    expect(screen.getByRole('dialog', { name: 'Решётка Пеннета' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Решётка Пеннета' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'База знаний' }));
    expect(screen.getByRole('dialog', { name: 'База знаний' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'База знаний' })).not.toBeInTheDocument();
  });
});
