// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Модальное окно «Лента событий» (FR-44): журнал действий пользователя.

import { Modal } from '../components/Modal';
import { eventText, ru } from '../i18n/ru';
import type { LabEvent } from './session';

export interface EventLogModalProps {
  open: boolean;
  onClose: () => void;
  events: LabEvent[];
}

export function EventLogModal({ open, onClose, events }: EventLogModalProps) {
  return (
    <Modal open={open} title={ru.log.title} closeLabel={ru.log.close} onClose={onClose}>
      {events.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{ru.log.empty}</p>
      ) : (
        <ol className="space-y-1 text-xs">
          {events
            .slice()
            .reverse()
            .map((event) => (
              <li
                key={event.id}
                className="flex items-baseline gap-2 rounded bg-slate-50 px-2 py-1 dark:bg-slate-800"
              >
                <span className="font-mono text-[10px] text-slate-400">#{event.seq}</span>
                <span>{eventText(event)}</span>
              </li>
            ))}
        </ol>
      )}
    </Modal>
  );
}
