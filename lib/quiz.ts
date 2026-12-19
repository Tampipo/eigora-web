// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// Types for the multiple-choice questions shown on the course pages, and the
// shuffle that orders their choices. The question text lives in
// content/quizzes/, one entry per page, in both locales.

export type Localized = { en: string; fr: string };

export interface McqChoice {
  text: Localized;
  correct?: true;
}

export interface McqQuestion {
  /** Stable id: seeds the shuffle, so changing it reorders the choices. */
  id: string;
  /** Where the question comes from, e.g. "mnemo#549". Never displayed. */
  source?: string;
  statement: Localized;
  /** Exactly one choice carries `correct`. */
  choices: McqChoice[];
  /** Worked answer, hidden until the reader asks for it. */
  explanation: Localized;
}

export interface PageQuiz {
  /** Short check before the page: nothing is recorded. */
  entry: McqQuestion[];
  /** Asked before the simulation, to commit to a prediction. */
  trap: McqQuestion | null;
  exercises: McqQuestion[];
}

export type QuizPart = keyof PageQuiz;

// FNV-1a, then mulberry32: a fixed permutation per question id, identical on
// the server render and on the client, so hydration never reorders anything.
function seedFrom(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Indices 0..n-1 in an order fixed by `id` (Fisher-Yates). */
export function choiceOrder(id: string, n: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  const rand = mulberry32(seedFrom(id));
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
