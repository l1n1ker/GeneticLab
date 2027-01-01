// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Структурированные ошибки домена (NFR-5: текст — через i18n-словарь).

export type DomainErrorCode =
  | 'INVALID_SYMBOL'
  | 'EMPTY_SEQUENCE'
  | 'MIXED_ALPHABET'
  | 'COMPLEMENT_MISMATCH'
  | 'OCCUPIED_END'
  | 'SELF_CONNECTION'
  | 'CYCLE'
  | 'NOT_FOUND'
  | 'INVALID_ALPHABET';

export interface DomainError {
  ok: false;
  code: DomainErrorCode;
  params?: Record<string, string | number>;
}

export type DomainResult = { ok: true } | DomainError;
