// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

// База знаний (FR-42): карточки content-as-code из content/knowledge (CC BY 4.0).

import card01 from '../../content/knowledge/card-01.json';
import card02 from '../../content/knowledge/card-02.json';
import card03 from '../../content/knowledge/card-03.json';
import card04 from '../../content/knowledge/card-04.json';
import card05 from '../../content/knowledge/card-05.json';
import card06 from '../../content/knowledge/card-06.json';
import card07 from '../../content/knowledge/card-07.json';
import card08 from '../../content/knowledge/card-08.json';
import card09 from '../../content/knowledge/card-09.json';
import card10 from '../../content/knowledge/card-10.json';
import card11 from '../../content/knowledge/card-11.json';
import card12 from '../../content/knowledge/card-12.json';

export interface KnowledgeCard {
  id: string;
  title: string;
  text: string;
  license: string;
}

export const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  card01,
  card02,
  card03,
  card04,
  card05,
  card06,
  card07,
  card08,
  card09,
  card10,
  card11,
  card12,
];
