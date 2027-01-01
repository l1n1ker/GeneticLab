// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Модальное окно «Задания» (FR-41).

import { Modal } from '../components/Modal';
import { ru } from '../i18n/ru';
import { MISSIONS } from './missions';

export interface MissionsModalProps {
  open: boolean;
  onClose: () => void;
}

export function MissionsModal({ open, onClose }: MissionsModalProps) {
  return (
    <Modal
      open={open}
      title={ru.learning.missionsTitle}
      closeLabel={ru.learning.missionsClose}
      onClose={onClose}
    >
      <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
        {ru.learning.tasks}: {MISSIONS.length}
      </p>
      <ol className="space-y-2">
        {MISSIONS.map((mission, idx) => (
          <li
            key={mission.id}
            className="rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-700"
          >
            <div className="mb-1 text-sm font-semibold">
              {idx + 1}. {mission.title}
            </div>
            <p>{mission.condition}</p>
            <p className="mt-1 text-slate-500 dark:text-slate-400">
              {ru.learning.hint}: {mission.hint}
            </p>
          </li>
        ))}
      </ol>
    </Modal>
  );
}
