// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Domain Core: правила ошибок (NFR-5: текст — через i18n-словарь).

export type DomainErrorCode =
  | 'INVALID_SYMBOL'
  | 'EMPTY_SEQUENCE'
  | 'MIXED_ALPHABET'
  | 'COMPLEMENT_MISMATCH'
  | 'OCCUPIED_END'
  | 'SELF_CONNECTION'
  | 'CYCLE'
  | 'NOT_FOUND'
  | 'INVALID_ALPHABET'
  | 'NO_START_CODON'
  | 'INVALID_POSITION'
  | 'INVALID_BASE'
  | 'NO_PRIMER_SITE'
  | 'PRIMER_DIRECTION'
  | 'INVALID_GENOTYPE'
  | 'INVALID_CYCLES'
  | 'INVALID_FASTA'
  | 'TOO_LONG'
  | 'INVALID_AMINO_ACID'
  | 'INVALID_WORKSPACE_FILE';

export interface DomainError {
  ok: false;
  code: DomainErrorCode;
  params?: Record<string, string | number>;
}

export type DomainResult = { ok: true } | DomainError;
