// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// Where the answer to a page's check question goes. Today: nowhere. Nothing
// is stored or sent, so the privacy notice needs no change.
//
// This is the one place to change if aggregated counts are ever collected
// (see docs/phase3-collecte.md for the options). Whatever is done here must
// stay within what an answer is: which page, which question, right or wrong.
// No user id, no session id, no free text, no timestamp finer than the
// analytics tool's own aggregation.

export interface AnswerReport {
  /** The page, e.g. "barrier". */
  module: string;
  part: "check";
  /** The question id, e.g. "qm-551". */
  question: string;
  correct: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function reportAnswer(report: AnswerReport): void {
  // No collection: deliberately empty.
}
