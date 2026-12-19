"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { QM_QUIZZES, type QmQuizModule } from "@/content/quizzes/qm";
import { RichText } from "@/components/ui/RichText";
import { cn } from "@/lib/cn";
import { choiceOrder, type McqQuestion, type QuizPart } from "@/lib/quiz";

type Locale = "en" | "fr";

// One block of questions from content/quizzes/qm.ts, placed in the MDX by
// <Quiz module="barrier" part="entry" />. Answers live in component state
// only: nothing is stored or sent anywhere.
export function Quiz({ module, part }: { module: QmQuizModule; part: QuizPart }) {
  const t = useTranslations("quiz");
  const locale = (useLocale() === "fr" ? "fr" : "en") as Locale;
  const quiz = QM_QUIZZES[module];
  const questions: McqQuestion[] =
    part === "trap" ? (quiz.trap ? [quiz.trap] : []) : quiz[part];

  const [answers, setAnswers] = useState<Record<string, number>>({});
  if (questions.length === 0) return null;
  if (part === "exercises") return <SteppedQuiz questions={questions} locale={locale} />;

  const answered = questions.filter((q) => q.id in answers).length;
  const right = questions.filter(
    (q) => q.id in answers && q.choices[answers[q.id]].correct,
  ).length;

  return (
    <section
      className="not-prose my-10 rounded-xl border border-border bg-surface/40 px-5 py-4 shadow-card"
      aria-label={t(`${part}.title`)}
    >
      <h3 className="text-base font-semibold text-foreground">{t(`${part}.title`)}</h3>
      <p className="mt-1 text-sm text-muted">{t(`${part}.intro`)}</p>

      <ol className="mt-4 space-y-6">
        {questions.map((q, i) => (
          <QuestionItem
            key={q.id}
            question={q}
            index={questions.length > 1 ? i + 1 : null}
            locale={locale}
            chosen={answers[q.id]}
            onChoose={(c) => setAnswers((a) => ({ ...a, [q.id]: c }))}
            followUp={part === "trap" ? t("trap.followUp") : null}
          />
        ))}
      </ol>

      {part !== "trap" && answered > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-3 text-sm">
          <span className="font-mono tabular-nums text-muted" aria-live="polite">
            {t("score", { right, answered, total: questions.length })}
          </span>
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="ml-auto rounded px-2 py-1 text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            ↻ {t("retry")}
          </button>
        </div>
      )}
    </section>
  );
}

// The end-of-page exercises: folded behind a start button, then one question
// at a time, with the score at the end. Keeps a long page readable.
function SteppedQuiz({ questions, locale }: { questions: McqQuestion[]; locale: Locale }) {
  const t = useTranslations("quiz");
  // null: not started; questions.length: finished.
  const [step, setStep] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const total = questions.length;
  const right = questions.filter(
    (q) => q.id in answers && q.choices[answers[q.id]].correct,
  ).length;

  // Move keyboard and screen-reader focus to the new question (or the score)
  // on each step, rather than leaving it on a button that just vanished.
  useEffect(() => {
    if (step !== null) bodyRef.current?.focus();
  }, [step]);

  const restart = () => {
    setAnswers({});
    setStep(0);
  };

  const q = step !== null && step < total ? questions[step] : null;
  const btn =
    "rounded-lg border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:border-accent/60 hover:bg-surface";

  return (
    <section
      className="not-prose my-10 rounded-xl border border-border bg-surface/40 px-5 py-4 shadow-card"
      aria-label={t("exercises.title")}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">{t("exercises.title")}</h3>
        {q && (
          <span className="font-mono text-xs tabular-nums text-muted">
            {t("progress", { n: step! + 1, total })}
          </span>
        )}
      </div>

      {step === null && (
        <>
          <p className="mt-1 text-sm text-muted">{t("exercises.intro")}</p>
          <button type="button" onClick={() => setStep(0)} className={cn(btn, "mt-4")}>
            {t("start", { total })}
          </button>
        </>
      )}

      {step !== null && (
        <div ref={bodyRef} tabIndex={-1} className="mt-4 outline-none">
          {q ? (
            <>
              <div
                className="mb-4 h-1 overflow-hidden rounded-full bg-border"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={step}
              >
                <div
                  className="h-full bg-accent transition-[width]"
                  style={{ width: `${(step / total) * 100}%` }}
                />
              </div>
              <ol>
                <QuestionItem
                  key={q.id}
                  question={q}
                  index={null}
                  locale={locale}
                  chosen={answers[q.id]}
                  onChoose={(c) => setAnswers((a) => ({ ...a, [q.id]: c }))}
                  followUp={null}
                />
              </ol>
              {q.id in answers && (
                <div className="mt-4 flex justify-end">
                  <button type="button" onClick={() => setStep(step! + 1)} className={btn}>
                    {step! + 1 < total ? `${t("next")} →` : t("finish")}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-4" aria-live="polite">
              <span className="text-2xl font-semibold tabular-nums text-foreground">
                {t("final", { right, total })}
              </span>
              <button type="button" onClick={restart} className={cn(btn, "ml-auto")}>
                ↻ {t("retry")}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function QuestionItem({
  question,
  index,
  locale,
  chosen,
  onChoose,
  followUp,
}: {
  question: McqQuestion;
  index: number | null;
  locale: Locale;
  chosen: number | undefined;
  onChoose: (choice: number) => void;
  followUp: string | null;
}) {
  const t = useTranslations("quiz");
  const [showSolution, setShowSolution] = useState(false);
  const solutionId = useId();
  const order = useMemo(
    () => choiceOrder(question.id, question.choices.length),
    [question.id, question.choices.length],
  );
  const done = chosen !== undefined;
  const isRight = done && question.choices[chosen].correct === true;

  return (
    <li className="text-sm leading-relaxed text-foreground">
      <div>
        {index !== null && (
          <span className="mr-2 font-mono text-muted">{index}.</span>
        )}
        <RichText>{question.statement[locale]}</RichText>
      </div>

      <ul className="mt-3 space-y-2">
        {order.map((c, pos) => {
          const choice = question.choices[c];
          const picked = chosen === c;
          // After answering, mark the right choice and a wrong pick with a
          // symbol and a word, not only a colour.
          const mark = !done ? null : choice.correct ? "✓" : picked ? "✗" : null;
          return (
            <li key={c}>
              <button
                type="button"
                disabled={done}
                aria-pressed={picked}
                onClick={() => onChoose(c)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                  !done && "border-border hover:border-accent/60 hover:bg-surface",
                  done && choice.correct && "border-emerald-500/70 bg-emerald-500/10",
                  done && picked && !choice.correct && "border-red-400/70 bg-red-400/10",
                  done && !choice.correct && !picked && "border-border opacity-70",
                )}
              >
                <span className="mt-0.5 w-4 shrink-0 font-mono text-muted" aria-hidden>
                  {mark ?? String.fromCharCode(97 + pos)}
                </span>
                <span>
                  <RichText>{choice.text[locale]}</RichText>
                  {mark && (
                    <span className="sr-only">
                      {" "}
                      ({choice.correct ? t("rightChoice") : t("yourChoice")})
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {done && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
          <span className={cn("font-semibold", isRight ? "text-emerald-500" : "text-red-400")}>
            {isRight ? `✓ ${t("right")}` : `✗ ${t("wrong")}`}
          </span>
          {followUp && <span className="text-muted">{followUp}</span>}
          <button
            type="button"
            aria-expanded={showSolution}
            aria-controls={solutionId}
            onClick={() => setShowSolution((s) => !s)}
            className="rounded px-2 py-1 text-muted underline-offset-2 transition-colors hover:bg-surface hover:text-foreground"
          >
            {showSolution ? t("hideSolution") : t("showSolution")}
          </button>
        </div>
      )}

      {done && showSolution && (
        <div
          id={solutionId}
          className="mt-2 rounded-lg border border-border bg-surface/60 px-3 py-2 text-muted"
        >
          <RichText>{question.explanation[locale]}</RichText>
        </div>
      )}
    </li>
  );
}
