// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// Задания (FR-41): декларативные условия из content/missions/index.json.

import missionsData from '../../content/missions/index.json';

export interface Mission {
  id: string;
  title: string;
  condition: string;
  hint: string;
}

export const MISSIONS: Mission[] = missionsData.tasks;
