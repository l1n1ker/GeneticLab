// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Приёмочные UI-тесты M2: научный режим (FR-29…35), обучение (FR-41, FR-42),
// тема (FR-43), пример-стол (FR-45), файл рабочего пространства (FR-39).

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('US-6: научный режим (FR-29…35)', () => {
  it('FASTA → ORF → GC → кодоны → сравнение → обратный перевод', async () => {
    const user = userEvent.setup();
    render(<App />);

    const fasta = screen.getByLabelText('FASTA или последовательность');
    await user.type(fasta, '>seq1 demo{enter}CCCATGAAATAAGGG');
    await user.click(screen.getByRole('button', { name: 'Загрузить последовательность' }));

    expect(screen.getByText(/demo · 15 нт/)).toBeInTheDocument();
    expect(screen.getByText(/15 нт/)).toBeInTheDocument();

    // ORF (FR-30)
    await user.click(screen.getByRole('button', { name: 'Анализ ORF' }));
    expect(screen.getByText('Найдено ORF: 1')).toBeInTheDocument();
    expect(screen.getByText(/ATGAAATAA/)).toBeInTheDocument();
    expect(screen.getByText(/Met-Lys/)).toBeInTheDocument();

    // GC-профиль (FR-31)
    await user.click(screen.getByRole('button', { name: 'GC-профиль' }));
    expect(screen.getByText(/Окон:/)).toBeInTheDocument();

    // Кодонный профиль (FR-32)
    await user.click(screen.getByRole('button', { name: 'Кодоновый профиль' }));
    expect(screen.getByText(/Всего кодонов: 5/)).toBeInTheDocument();

    // Сравнение (FR-33)
    await user.type(screen.getByLabelText('Вторая последовательность'), 'CCCATGAAATAAGGG');
    await user.click(screen.getByRole('button', { name: 'Сравнить' }));
    expect(screen.getByText('Идентичность: 100 %')).toBeInTheDocument();

    // Обратный перевод (FR-34)
    await user.type(screen.getByLabelText('Белок (например, Met-Phe)'), 'Met-Phe');
    await user.click(screen.getByRole('button', { name: 'Обратный перевод' }));
    expect(screen.getByText('AUGUUU')).toBeInTheDocument();
    expect(screen.getByText('AUGUUC')).toBeInTheDocument();
  });

  it('FR-35: экспорт FASTA и вывод разобранной последовательности на стол', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('FASTA или последовательность'), '>s1 demo{enter}ATGC');
    await user.click(screen.getByRole('button', { name: 'Загрузить последовательность' }));

    await user.click(screen.getByRole('button', { name: 'Экспорт FASTA' }));
    expect(screen.getAllByText(/>s1 demo/).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Вывести последовательность на стол' }));
    expect(screen.getAllByRole('button', { name: /\((A|T|G|C)\)/ })).toHaveLength(4);
    expect(screen.getByText('5′-ATGC-3′')).toBeInTheDocument();
  });

  it('FR-29: некорректный FASTA → отказ с объяснением', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('FASTA или последовательность'), '>s1{enter}ATXG');
    await user.click(screen.getByRole('button', { name: 'Загрузить последовательность' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Недопустимый символ «X» в позиции 3');
  });
});

describe('US-7 / FR-41, FR-42: задания и база знаний', () => {
  it('«База знаний» открывается модалкой с 12 карточками', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'База знаний' }));
    const dialog = screen.getByRole('dialog', { name: 'База знаний' });
    expect(within(dialog).getByText('карточек: 12')).toBeInTheDocument();
    expect(within(dialog).getByText('Структура ДНК')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Закрыть' }));
    expect(screen.queryByRole('dialog', { name: 'База знаний' })).not.toBeInTheDocument();
  });

  it('«Задания» открываются модалкой с 12 заданиями и подсказками', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Задания' }));
    const dialog = screen.getByRole('dialog', { name: 'Задания' });
    expect(within(dialog).getByText('заданий: 12')).toBeInTheDocument();
    expect(within(dialog).getByText(/Собери цепь ATGC/)).toBeInTheDocument();
    expect(within(dialog).getAllByText(/Подсказка:/)).toHaveLength(12);
  });
});

describe('FR-43: тема оформления', () => {
  it('переключатель меняет класс dark на <html>', async () => {
    const user = userEvent.setup();
    document.documentElement.className = '';
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Переключить тему' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Переключить тему' }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});

describe('FR-45: пример-стол', () => {
  it('«Пример» восстанавливает две цепи из demo-workspace.json', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Пример' }));
    // 9 + 9 = 18 нуклеотидов (ATGTTATAA и AUGUUUUAA)
    expect(screen.getAllByRole('button', { name: /\((A|T|G|C|U)\)/ })).toHaveLength(18);
    expect(screen.getByText('5′-ATGTTATAA-3′')).toBeInTheDocument();
  });
});

describe('FR-39: файл рабочего пространства', () => {
  it('загрузка файла JSON восстанавливает цепи на столе', async () => {
    const user = userEvent.setup();
    render(<App />);

    const file = new File(
      [
        JSON.stringify({
          format: 'geneticlab-workspace',
          version: 1,
          chains: ['ATGTTATAA'],
        }),
      ],
      'ws.json',
      { type: 'application/json' },
    );
    const input = screen.getByLabelText('Загрузить стол');
    await user.upload(input, file);

    expect(screen.getByText('5′-ATGTTATAA-3′')).toBeInTheDocument();
  });

  it('невалидный файл → отказ с объяснением, стол не меняется', async () => {
    const user = userEvent.setup();
    render(<App />);

    const file = new File(['{"format":"other"}'], 'bad.json', { type: 'application/json' });
    const input = screen.getByLabelText('Загрузить стол');
    await user.upload(input, file);

    expect(screen.getByRole('alert')).toHaveTextContent('Некорректный файл рабочего пространства');
  });
});
