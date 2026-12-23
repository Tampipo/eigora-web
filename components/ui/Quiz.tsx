// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// One block of questions from content/quizzes/, placed in the MDX by
// <Quiz module="barrier" part="entry" />. A server component: it picks the
// one block the page needs and hands only that to the client, so the
// question bank never ships whole in the JavaScript bundle.
//
// The entry test and the exercises are folded and stepped through; the
// prediction stays open on the page, since it has to be answered before the
// simulation below it; so does the check that follows the simulation.

import { EM_QUIZZES, type EmQuizModule } from "@/content/quizzes/em";
import { QM_QUIZZES, type QmQuizModule } from "@/content/quizzes/qm";
import { CheckQuestion, Prediction, SteppedQuiz } from "@/components/ui/QuizClient";
import type { QuizPart } from "@/lib/quiz";

const QUIZZES = { ...QM_QUIZZES, ...EM_QUIZZES };

export function Quiz({ module, part }: { module: QmQuizModule | EmQuizModule; part: QuizPart }) {
  const quiz = QUIZZES[module];
  if (part === "trap") return quiz.trap ? <Prediction question={quiz.trap} /> : null;
  if (part === "check") {
    return quiz.check ? <CheckQuestion module={module} question={quiz.check} /> : null;
  }
  const questions = quiz[part];
  return questions.length > 0 ? <SteppedQuiz part={part} questions={questions} /> : null;
}
