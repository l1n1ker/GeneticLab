// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Словарь строк UI (NFR-5: RU первичен, строки — через словарь с первого дня).

import type { DomainError } from '../domain/errors';

export const ru = {
  app: {
    title: 'GeneticLab',
    subtitle: 'ДНК и гены',
  },
  toolbar: {
    reagents: 'Реактивы',
    clear: 'Очистить стол',
    example: 'Пример',
  },
  reagents: {
    title: 'Реактивы',
    tabNucleotides: 'Нуклеотиды',
    tabGenes: 'Гены',
    tray: 'Поднос',
    emptyTray: 'Поднос пуст — выберите нуклеотиды',
    done: 'Готово',
    clearTray: 'Очистить',
    close: 'Закрыть',
    infoHint: 'Выберите нуклеотид, чтобы увидеть его карточку',
    genesHint: 'Готовые образцы — в этапе M1',
  },
  nucleotide: {
    kindPurine: 'пурин',
    kindPyrimidine: 'пиримидин',
    complement: 'Комплементарная пара',
    free: 'Свободные концы: 5′ и 3′',
  },
  board: {
    empty:
      'Стол пуст. Откройте «Реактивы», возьмите нуклеотиды (A, T, G, C) и соедините их в цепь.',
    remove: 'Удалить нуклеотид',
    connect: 'Соединить',
    connect5: 'Соединить с 5′-концом',
    selectHint: 'Выберите нуклеотид, затем нажмите «Соединить» на другом нуклеотиде.',
    chainLabel: 'Цепь',
  },
  properties: {
    title: 'Свойства цепи',
    empty: 'Нет выбранной цепи',
    sequence: 'Последовательность 5′→3′',
    complement: 'Комплементарная цепь 3′→5′',
    length: 'Длина',
    lengthUnit: 'нт',
    gc: 'GC-состав',
    mass: 'Молекулярная масса',
    massUnit: 'Да',
    tm: 'Tm (оценка)',
    tmUnit: '°C',
    methodWallace: 'метод Уоллеса',
    methodChester: 'оценка Честера–Маршака',
    complementSlotTitle: 'Подбор комплементарной цепи',
    choose: '—',
  },
  dogma: {
    title: 'Центральная догма',
    placeholder: 'Введите последовательность: ATGTTTTAA или AUGUUUUAA',
    transcribe: 'Транскрибировать',
    translate: 'Транслировать',
    mrna: 'мРНК',
    protein: 'Полипептид',
    startFound: 'Старт-кодон',
    startNotFound: 'нет старт-кодона',
    stopFound: 'стоп-кодон найден',
    stopNotFound: 'стоп-кодон не найден',
    empty: 'Введите последовательность или соберите цепь на столе.',
    useBoardChain: 'Взять цепь со стола',
  },
  aa: {
    title: 'Аминокислота',
    code3: 'Код (3)',
    code1: 'Код (1)',
    name: 'Название',
    polarity: 'Полярность',
    nonpolar: 'неполярная',
    polar: 'полярная',
    charge: 'Заряд',
    negative: 'отрицательный',
    positive: 'положительный',
    neutral: 'нейтральный',
  },
  inspector3d: {
    title: '3D-модель',
    fallback: '3D-модель недоступна: WebGL не поддерживается в этом браузере.',
    caption: 'Схематичная геометрия: B-форма ДНК',
    empty: 'Соберите цепь, чтобы увидеть спираль.',
  },
  mutation: {
    title: 'Мутации',
    seq: 'ДНК-последовательность',
    seqPlaceholder: 'Например: ATGTTATAA',
    kind: 'Тип мутации',
    kindSubstitution: 'Замена',
    kindInsertion: 'Вставка',
    kindDeletion: 'Делеция',
    position: 'Позиция (1…N)',
    base: 'Основание',
    length: 'Длина удаления',
    apply: 'Применить мутацию',
    effect: 'Эффект',
    mutated: 'Мутированная ДНК',
    proteinBefore: 'Белок до',
    proteinAfter: 'Белок после',
    codonChange: 'Кодон',
    aminoChange: 'Аминокислота',
    silent: 'синонимичная (silent)',
    missense: 'миссенс (missense)',
    nonsense: 'нонсенс (nonsense)',
    frameshift: 'сдвиг рамки (frameshift)',
    outsideOrf: 'вне кодирующей рамки',
    listTitle: 'Все замены в позиции',
    useBoardChain: 'Взять цепь со стола',
    hint: 'Позиции считаются от 1; замена меняет нуклеотид на выбранный.',
    placeOnBoard: 'Положить мутированную цепь на стол',
    placed: 'Мутированная цепь добавлена на стол.',
  },
  pcr: {
    title: 'ПЦР',
    matrix: 'Матрица (5′→3′)',
    forward: 'Прямой праймер',
    reverse: 'Обратный праймер',
    cycles: 'Циклы',
    run: 'Запустить ПЦР',
    amplicon: 'Ампликон',
    length: 'Длина ампликона',
    copies: 'Число копий (2^N)',
    tmForward: 'Tm прямого праймера',
    tmReverse: 'Tm обратного праймера',
    empty: 'Заполните матрицу и праймеры и запустите ПЦР.',
    methodWallace: 'метод Уоллеса',
    methodChester: 'оценка Честера–Маршака',
  },
  inheritance: {
    title: 'Решётка Пеннета',
    gridLabel: 'Решётка Пеннета',
    mother: 'Генотип матери',
    father: 'Генотип отца',
    mode: 'Доминирование',
    complete: 'полное',
    incomplete: 'неполное',
    codominant: 'кодоминирование',
    compute: 'Рассчитать',
    genotypes: 'Генотипы',
    phenotypes: 'Фенотипы',
    dominant: 'Доминантный фенотип',
    recessive: 'Рецессивный фенотип',
    phenotypeOf: 'Фенотип',
    empty: 'Введите генотипы (например, Aa и Aa).',
  },
  errors: {
    INVALID_SYMBOL: 'Недопустимый символ «{symbol}» в позиции {position}',
    EMPTY_SEQUENCE: 'Пустая последовательность',
    MIXED_ALPHABET: 'Нельзя смешивать T и U в одной цепи',
    COMPLEMENT_MISMATCH: 'Комплементарность нарушена: напротив {template} должен быть {expected}',
    OCCUPIED_END: 'У нуклеотида {symbol} уже занят {end}-конец',
    SELF_CONNECTION: 'Нельзя соединить нуклеотид с самим собой',
    CYCLE: 'Соединение замкнёт цепь в кольцо',
    NOT_FOUND: 'Нуклеотид не найден',
    INVALID_ALPHABET: 'Недопустимый алфавит',
    NO_START_CODON: 'В последовательности нет старт-кодона AUG',
    INVALID_POSITION: 'Недопустимая позиция: {position}',
    INVALID_BASE: 'Недопустимое основание: {base}',
    NO_PRIMER_SITE: 'Праймер «{primer}» не найден в матрице',
    PRIMER_DIRECTION: 'Праймеры не образуют ампликон (неверное направление)',
    INVALID_GENOTYPE: 'Некорректный генотип: {genotype}',
    INVALID_CYCLES: 'Недопустимое число циклов: {cycles}',
  },
} as const;

export type Messages = typeof ru;

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_m, key: string) => String(params[key] ?? ''));
}

/** Текст доменной ошибки по коду через i18n-словарь. */
export function errorMessage(err: DomainError): string {
  const template = ru.errors[err.code];
  return interpolate(template, err.params);
}
