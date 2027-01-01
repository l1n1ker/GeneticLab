// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Модальное окно «База знаний» (FR-42).

import { Modal } from '../components/Modal';
import { ru } from '../i18n/ru';
import { KNOWLEDGE_CARDS } from './knowledge';

export interface KnowledgeBaseModalProps {
  open: boolean;
  onClose: () => void;
}

export function KnowledgeBaseModal({ open, onClose }: KnowledgeBaseModalProps) {
  return (
    <Modal
      open={open}
      title={ru.learning.kbTitle}
      closeLabel={ru.learning.kbClose}
      onClose={onClose}
    >
      <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
        {ru.learning.cards}: {KNOWLEDGE_CARDS.length}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {KNOWLEDGE_CARDS.map((card) => (
          <article
            key={card.id}
            className="rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-700"
          >
            <h3 className="mb-1 text-sm font-semibold">{card.title}</h3>
            <p className="text-slate-700 dark:text-slate-300">{card.text}</p>
          </article>
        ))}
      </div>
    </Modal>
  );
}
