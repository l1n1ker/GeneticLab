// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Словарь строк UI (NFR-5: RU первичен, строки — через словарь с первого дня).

import type { DomainError } from '../domain/errors';
import type { LabEvent } from '../workspace/session';

export const ru = {
  app: {
    title: 'GeneticLab',
    subtitle: 'ДНК и гены',
  },
  toolbar: {
    reagents: 'Реактивы',
    punnett: 'Решётка Пеннета',
    clear: 'Очистить стол',
    example: 'Пример',
    knowledge: 'База знаний',
    missions: 'Задания',
    log: 'Лента событий',
    undo: 'Отменить',
    save: 'Сохранить стол',
    load: 'Загрузить стол',
  },
  theme: {
    toggle: 'Переключить тему',
    light: 'Светлая тема',
    dark: 'Тёмная тема',
    lightShort: 'Светлая',
    darkShort: 'Тёмная',
  },
  visual: {
    title: 'Настройки визуала',
    size: 'Размер нуклеотидов',
    sm: 'Компактный',
    md: 'Обычный',
    lg: 'Крупный',
  },
  log: {
    title: 'Лента событий',
    close: 'Закрыть',
    empty: 'Событий пока нет.',
    place: 'Размещены нуклеотиды: {count}',
    connect: 'Соединение: {from} → {to}',
    remove: 'Удалён нуклеотид {symbol}',
    clear: 'Стол очищен',
    placeChain: 'На стол выведена цепь {sequence}',
    replaceChain: 'Цепь заменена на {sequence}',
    load: 'Загружен стол из файла',
    example: 'Загружен пример стола',
    undo: 'Действие отменено',
    move: 'Нуклеотид перемещён',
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
    dragHint: 'Перетащите нуклеотид на стол или нажмите «+» (двойной клик — добавить на поднос)',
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
    selectHint:
      'Соединяйте кликом: нуклеотид → другой нуклеотид. Тяните нуклеотид, чтобы переместить; тяните пустое место стола (рука), чтобы панорамировать; Ctrl+колесо — размер нуклеотидов.',
    chainLabel: 'Цепь',
    minimapAria: 'Миникарта: клик или перетаскивание — переместить вид стола',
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
    placeMrna: 'Вывести мРНК на стол',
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
    applyToBoard: 'Применить к цепи на столе',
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
    useBoardMatrix: 'Взять матрицу со стола',
    placeAmplicon: 'Положить ампликон на стол',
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
    close: 'Закрыть',
  },
  research: {
    title: 'Научный режим',
    fastaLabel: 'FASTA или последовательность',
    fastaPlaceholder: '>seq1 описание\nATGTTATAA',
    load: 'Загрузить последовательность',
    records: 'Записи',
    recordItem: 'Запись {id}',
    placeOnBoard: 'Вывести последовательность на стол',
    export: 'Экспорт FASTA',
    orf: 'Анализ ORF',
    gc: 'GC-профиль',
    codons: 'Кодоновый профиль',
    window: 'Окно, нт',
    step: 'Шаг, нт',
    orfFound: 'Найдено ORF',
    longest: 'самый длинный',
    noOrfs: 'Завершённых ORF не найдено.',
    gcSummary: 'Окон',
    gcMin: 'минимум',
    gcMax: 'максимум',
    gcAvg: 'среднее',
    codonTotal: 'Всего кодонов',
    second: 'Вторая последовательность',
    compare: 'Сравнить',
    identity: 'Идентичность',
    alignedA: 'Последовательность 1',
    alignedB: 'Последовательность 2',
    protein: 'Белок (например, Met-Phe)',
    reverse: 'Обратный перевод',
    variants: 'Варианты мРНК',
    variantsShown: 'показано',
    variantsTotal: 'всего',
    aaUnit: 'а.к.',
    empty: 'Вставьте FASTA или последовательность и нажмите «Загрузить последовательность».',
  },
  learning: {
    kbTitle: 'База знаний',
    kbClose: 'Закрыть',
    missionsTitle: 'Задания',
    missionsClose: 'Закрыть',
    hint: 'Подсказка',
    cards: 'карточек',
    tasks: 'заданий',
  },
  workspace: {
    saveError: 'Не удалось сохранить файл рабочего пространства',
    loadError: 'Не удалось прочитать файл рабочего пространства',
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
    INVALID_FASTA: 'Некорректный формат FASTA: {reason}',
    TOO_LONG: 'Слишком длинная последовательность (максимум {max} нт)',
    INVALID_AMINO_ACID: 'Неизвестный аминокислотный код: {code}',
    INVALID_WORKSPACE_FILE: 'Некорректный файл рабочего пространства: {reason}',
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

/** Текст события ленты (FR-44) через i18n-словарь. */
export function eventText(event: LabEvent): string {
  const d = event.data ?? {};
  switch (event.kind) {
    case 'place':
      return interpolate(ru.log.place, d);
    case 'connect':
      return interpolate(ru.log.connect, d);
    case 'remove':
      return interpolate(ru.log.remove, d);
    case 'clear':
      return ru.log.clear;
    case 'place-chain':
      return interpolate(ru.log.placeChain, d);
    case 'replace-chain':
      return interpolate(ru.log.replaceChain, d);
    case 'load':
      return ru.log.load;
    case 'example':
      return ru.log.example;
    case 'undo':
      return ru.log.undo;
    case 'move':
      return ru.log.move;
  }
}
