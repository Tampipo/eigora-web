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

interface ExerciseBase {
  /** Stable id: seeds the shuffle, so changing it reorders the choices. */
  id: string;
  /** Where the question comes from, e.g. "mnemo#549". Never displayed. */
  source?: string;
  statement: Localized;
  /** Worked answer, hidden until the reader asks for it. */
  explanation: Localized;
  /** Up to three hints, revealed one at a time before answering. */
  hints?: Localized[];
}

export interface McqQuestion extends ExerciseBase {
  kind?: "mcq";
  /** Exactly one choice carries `correct`. */
  choices: McqChoice[];
}

export interface NumericQuestion extends ExerciseBase {
  kind: "numeric";
  answer: number;
  /** Accepted absolute deviation from `answer`. */
  tolerance: number;
}

/** What a slider task can test: the knobs, and the figures of the last run. */
export type SliderQuantity =
  | "E"
  | "V0"
  | "a"
  | "sigma"
  | "ratio" // E(k0) / V0
  | "planeT" // T(E(k0)), plane wave
  | "packetT"; // <T(E)>, averaged over the packet

export interface SliderCondition {
  quantity: SliderQuantity;
  op: "<" | ">";
  value: number;
}

/**
 * "Set the sliders to get X": checked against the settings in the page URL
 * (which the barrier simulation keeps up to date) and, for computed
 * quantities, against the simulation's last finished run with those settings.
 */
export interface SliderTask extends ExerciseBase {
  kind: "slider";
  sim: "barrier";
  conditions: SliderCondition[];
}

export type Exercise = McqQuestion | NumericQuestion | SliderTask;

export function isMcq(e: Exercise): e is McqQuestion {
  return e.kind === undefined || e.kind === "mcq";
}

export interface PageQuiz {
  /** Short check before the page: nothing is recorded. */
  entry: McqQuestion[];
  /** Asked before the simulation, to commit to a prediction. */
  trap: McqQuestion | null;
  /** Asked right after the simulation, on the same idea in a neighbouring
   *  situation: did the simulation teach what it was meant to? */
  check: McqQuestion | null;
  exercises: Exercise[];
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
