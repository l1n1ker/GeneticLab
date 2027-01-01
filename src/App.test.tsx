// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Приёмочные UI-тесты M0: US-1 (сборка цепи) и US-2 (центральная догма).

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

describe('US-1: сборка цепи ДНК из нуклеотидов (FR-1…4)', () => {
  it('«Реактивы» → A,T,G,C → «Готово» → на столе 4 нуклеотида (FR-1)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T', 'G', 'C']);

    const boardButtons = screen.getAllByRole('button', { name: /\((A|T|G|C)\)/ });
    expect(boardButtons).toHaveLength(4);
  });

  it('цепь ATGC: комплемент TACG, GC 50 %, длина 4 нт (FR-3, FR-4)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T', 'G', 'C']);

    // A → T → G → C: клик по нуклеотиду, затем по другому — соединение (FR-2, v0.6)
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    await user.click(screen.getByRole('button', { name: 'Тимин (T)' }));
    await user.click(screen.getByRole('button', { name: 'Гуанин (G)' }));
    await user.click(screen.getByRole('button', { name: 'Цитозин (C)' }));

    expect(screen.getByText('5′-ATGC-3′')).toBeInTheDocument();
    expect(screen.getByText('3′-TACG-5′')).toBeInTheDocument();
    expect(screen.getByText('50 %')).toBeInTheDocument();
    expect(screen.getByText('4 нт')).toBeInTheDocument();
  });

  it('FR-36: 3D-секция показывает fallback без WebGL', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T']);
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    await user.click(screen.getByRole('button', { name: 'Тимин (T)' }));

    expect(screen.getByTestId('dna-helix-fallback')).toBeInTheDocument();
  });

  it('DR-2: в одной цепи соседство допустимо, а неверный комплемент отклоняется', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A']);

    // В одной цепи допустимо любое соседство (DR-2 — только между цепями):
    // одиночная цепь A → комплемент T.
    const slot = screen.getByRole('combobox', { name: 'Комплемент к позиции 1 (A)' });
    await user.selectOptions(slot, 'G');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Комплементарность нарушена: напротив A должен быть T',
    );
    // неверный выбор не принят — слот пуст
    expect((slot as HTMLSelectElement).value).toBe('');

    // верный выбор принимается
    await user.selectOptions(slot, 'T');
    expect((slot as HTMLSelectElement).value).toBe('T');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it("DR-3: ветвление на занятом 3'-конце отклоняется", async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T', 'C']);

    // A→T кликом: A (выбор) → T (соединение), выделение переходит на T
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    await user.click(screen.getByRole('button', { name: 'Тимин (T)' }));
    expect(screen.getByText('5′-AT-3′')).toBeInTheDocument();

    // снимаем выделение с T, выбираем A и пытаемся A→C — у A занят 3'-конец
    await user.click(screen.getByRole('button', { name: 'Тимин (T)' }));
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    await user.click(screen.getByRole('button', { name: 'Цитозин (C)' }));
    expect(screen.getByRole('alert')).toHaveTextContent("У нуклеотида A уже занят 3'-конец");
    expect(screen.getByText('5′-AT-3′')).toBeInTheDocument();
  });

  it('FR-7: удаление нуклеотида разрывает цепь и пересчитывает свойства', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addNucleotides(user, ['A', 'T', 'G']);
    await user.click(screen.getByRole('button', { name: 'Аденин (A)' }));
    await user.click(screen.getByRole('button', { name: 'Тимин (T)' }));
    await user.click(screen.getByRole('button', { name: 'Гуанин (G)' }));
    expect(screen.getByText('5′-ATG-3′')).toBeInTheDocument();

    // удаляем T: цепь распадается на A и G
    const removeButtons = screen.getAllByTitle('Удалить нуклеотид');
    await user.click(removeButtons[1]);

    expect(screen.queryByText('5′-ATG-3′')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /\((A|T|G|C)\)/ })).toHaveLength(2);
  });
});

describe('US-2: центральная догма (FR-11, FR-12)', () => {
  it('ATGTTTTAA → мРНК AUGUUUUAA → Met-Phe-STOP', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/Введите последовательность/);
    await user.type(input, 'ATGTTTTAA');
    await user.click(screen.getByRole('button', { name: 'Транскрибировать' }));
    expect(screen.getByText('5′-AUGUUUUAA-3′')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Транслировать' }));
    expect(screen.getByRole('button', { name: /Met/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Phe/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Stop/ })).toBeInTheDocument();
  });

  it('AUGUUUUAA напрямую → Met-Phe-STOP (FR-12)', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/Введите последовательность/);
    await user.type(input, 'AUGUUUUAA');
    await user.click(screen.getByRole('button', { name: 'Транслировать' }));
    expect(screen.getByRole('button', { name: /Met/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Stop/ })).toBeInTheDocument();
  });

  it('нет старт-кодона → честное сообщение (DR-4)', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/Введите последовательность/);
    await user.type(input, 'UUUUAA');
    await user.click(screen.getByRole('button', { name: 'Транслировать' }));
    expect(screen.getByText('нет старт-кодона')).toBeInTheDocument();
  });
});
