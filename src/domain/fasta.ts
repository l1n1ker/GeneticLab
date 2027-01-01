// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: FASTA-разбор и экспорт (FR-29, FR-35, FR-52).

import type { Alphabet } from './data/nucleotides';
import type { DomainError } from './errors';
import { normalizeSequence } from './sequence';

export interface FastaRecord {
  id: string;
  description: string;
  sequence: string;
  alphabet: Alphabet;
}

export interface ParsedFasta {
  ok: true;
  records: FastaRecord[];
}

/**
 * FR-29: разбор FASTA. Заголовок «>id описание» обязателен для каждой записи;
 * текст без заголовков допускается как одна запись «input».
 */
export function parseFasta(text: string): ParsedFasta | DomainError {
  const raw = text.replace(/\r\n/g, '\n').trim();
  if (raw.length === 0) {
    return { ok: false, code: 'INVALID_FASTA', params: { reason: 'пустой ввод' } };
  }
  if (!raw.startsWith('>')) {
    const norm = normalizeSequence(raw);
    if (!norm.ok) return norm;
    return {
      ok: true,
      records: [
        {
          id: 'input',
          description: '',
          sequence: norm.value.sequence,
          alphabet: norm.value.alphabet,
        },
      ],
    };
  }

  const lines = raw.split('\n');
  const records: FastaRecord[] = [];
  let header: string | null = null;
  let seqLines: string[] = [];

  const flush = (): DomainError | null => {
    if (header === null) return null;
    const trimmed = header.trim();
    const [id, ...rest] = trimmed.split(/\s+/);
    const description = rest.join(' ');
    const seqText = seqLines.join('');
    const norm = normalizeSequence(seqText);
    if (!norm.ok) return norm;
    records.push({
      id: id || 'seq',
      description,
      sequence: norm.value.sequence,
      alphabet: norm.value.alphabet,
    });
    return null;
  };

  for (const line of lines) {
    if (line.startsWith('>')) {
      const err = flush();
      if (err) return err;
      header = line.slice(1);
      seqLines = [];
    } else if (line.trim().length > 0) {
      if (header === null) {
        return { ok: false, code: 'INVALID_FASTA', params: { reason: 'строка без заголовка' } };
      }
      seqLines.push(line.trim());
    }
  }
  const err = flush();
  if (err) return err;
  if (records.length === 0) {
    return { ok: false, code: 'INVALID_FASTA', params: { reason: 'нет записей' } };
  }
  return { ok: true, records };
}

/** FR-35/FR-52: запись последовательности в формате FASTA. */
export function formatFasta(id: string, sequence: string, description = ''): string {
  const header = description ? `>${id} ${description}` : `>${id}`;
  return `${header}\n${sequence.toUpperCase()}\n`;
}
