"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { RichText } from "@/components/ui/RichText";
import { Tex } from "@/components/ui/Tex";
import {
  knobsFromUrl,
  lastBarrierResult,
  onBarrierResult,
  sameKnobs,
} from "@/lib/barrier-results";
import { cn } from "@/lib/cn";
import { reportAnswer } from "@/lib/quiz-report";
import {
  choiceOrder,
  isMcq,
  type Exercise,
  type McqQuestion,
  type NumericQuestion,
  type SliderCondition,
  type SliderTask,
} from "@/lib/quiz";
import { useFixed } from "@/lib/use-fixed";

type Locale = "en" | "fr";

const BOX = "not-prose my-10 rounded-xl border border-border bg-surface/40 px-5 py-4 shadow-card";
const BTN =
  "rounded-lg border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:border-accent/60 hover:bg-surface disabled:opacity-50";
const LINK_BTN =
  "rounded px-2 py-1 text-muted transition-colors hover:bg-surface hover:text-foreground";

function useLoc(): Locale {
  return useLocale() === "fr" ? "fr" : "en";
}

/** The prediction asked before the simulation: one question, left open. */
export function Prediction({ question }: { question: McqQuestion }) {
  const t = useTranslations("quiz");
  return (
    <section className={BOX} aria-label={t("trap.title")}>
      <h3 className="text-base font-semibold text-foreground">{t("trap.title")}</h3>
      <p className="mt-1 text-sm text-muted">{t("trap.intro")}</p>
      <div className="mt-4">
        <ExerciseItem exercise={question} followUp={t("trap.followUp")} onResult={() => {}} />
      </div>
    </section>
  );
}

/**
 * The question right after the simulation. Its answer goes to reportAnswer,
 * which records nothing unless a collection option is chosen (lib/quiz-report.ts).
 */
export function CheckQuestion({ module, question }: { module: string; question: McqQuestion }) {
  const t = useTranslations("quiz");
  return (
    <section className={BOX} aria-label={t("check.title")}>
      <h3 className="text-base font-semibold text-foreground">{t("check.title")}</h3>
      <p className="mt-1 text-sm text-muted">{t("check.intro")}</p>
      <div className="mt-4">
        <ExerciseItem
          exercise={question}
          followUp={null}
          onResult={(correct) => reportAnswer({ module, part: "check", question: question.id, correct })}
        />
      </div>
    </section>
  );
}

/**
 * The entry test and the exercises: folded behind a start button, then one
 * question at a time, with the score at the end. Answers stay in component
 * state: nothing is stored or sent anywhere.
 */
export function SteppedQuiz({
  part,
  questions,
}: {
  part: "entry" | "exercises";
  questions: Exercise[];
}) {
  const t = useTranslations("quiz");
  // null: not started; questions.length: finished.
  const [step, setStep] = useState<number | null>(null);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const total = questions.length;
  const right = Object.values(results).filter(Boolean).length;

  // Move keyboard and screen-reader focus to the new question (or the score)
  // on each step, rather than leaving it on a button that just vanished.
  useEffect(() => {
    if (step !== null) bodyRef.current?.focus();
  }, [step]);

  const q = step !== null && step < total ? questions[step] : null;

  return (
    <section className={BOX} aria-label={t(`${part}.title`)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">{t(`${part}.title`)}</h3>
        {q && step !== null && (
          <span className="font-mono text-xs tabular-nums text-muted">
            {t("progress", { n: step + 1, total })}
          </span>
        )}
      </div>

      {step === null && (
        <>
          <p className="mt-1 text-sm text-muted">{t(`${part}.intro`)}</p>
          <button type="button" onClick={() => setStep(0)} className={cn(BTN, "mt-4")}>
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
              <ExerciseItem
                key={q.id}
                exercise={q}
                followUp={null}
                onResult={(ok) => setResults((r) => (q.id in r ? r : { ...r, [q.id]: ok }))}
              />
              {q.id in results && (
                <div className="mt-4 flex justify-end">
                  <button type="button" onClick={() => setStep(step + 1)} className={BTN}>
                    {step + 1 < total ? `${t("next")} →` : t("finish")}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-4" aria-live="polite">
              <span className="text-2xl font-semibold tabular-nums text-foreground">
                {t("final", { right, total })}
              </span>
              <button
                type="button"
                onClick={() => {
                  setResults({});
                  setStep(0);
                }}
                className={cn(BTN, "ml-auto")}
              >
                ↻ {t("retry")}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * One exercise of any kind. `onResult` fires once, when the answer is final:
 * the choice or number submitted, or the slider task solved or given up.
 */
function ExerciseItem({
  exercise,
  followUp,
  onResult,
}: {
  exercise: Exercise;
  followUp: string | null;
  onResult: (correct: boolean) => void;
}) {
  const locale = useLoc();
  const [result, setResult] = useState<boolean | null>(null);
  const finish = (ok: boolean) => {
    if (result !== null) return;
    setResult(ok);
    onResult(ok);
  };

  return (
    <div className="text-sm leading-relaxed text-foreground">
      <RichText>{exercise.statement[locale]}</RichText>
      {result === null && exercise.hints && exercise.hints.length > 0 && (
        <Hints hints={exercise.hints} />
      )}
      {isMcq(exercise) ? (
        <McqBody question={exercise} done={result !== null} onAnswer={finish} />
      ) : exercise.kind === "numeric" ? (
        <NumericBody question={exercise} done={result !== null} onAnswer={finish} />
      ) : (
        <SliderBody task={exercise} done={result !== null} onAnswer={finish} />
      )}
      {result !== null && (
        <Verdict
          ok={result}
          followUp={followUp}
          explanation={exercise.explanation[locale]}
        />
      )}
    </div>
  );
}

function Hints({ hints }: { hints: { en: string; fr: string }[] }) {
  const t = useTranslations("quiz");
  const locale = useLoc();
  const [shown, setShown] = useState(0);
  return (
    <div className="mt-2 space-y-1">
      {hints.slice(0, shown).map((h, i) => (
        <p key={i} className="rounded-lg bg-surface/60 px-3 py-1.5 text-muted">
          <span className="font-semibold">{t("hint", { n: i + 1, total: hints.length })} </span>
          <RichText>{h[locale]}</RichText>
        </p>
      ))}
      {shown < hints.length && (
        <button type="button" onClick={() => setShown((s) => s + 1)} className={LINK_BTN}>
          💡 {t("showHint", { n: shown + 1, total: hints.length })}
        </button>
      )}
    </div>
  );
}

function Verdict({
  ok,
  followUp,
  explanation,
}: {
  ok: boolean;
  followUp: string | null;
  explanation: string;
}) {
  const t = useTranslations("quiz");
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
        <span className={cn("font-semibold", ok ? "text-emerald-500" : "text-red-400")}>
          {ok ? `✓ ${t("right")}` : `✗ ${t("wrong")}`}
        </span>
        {followUp && <span className="text-muted">{followUp}</span>}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className={LINK_BTN}
        >
          {open ? t("hideSolution") : t("showSolution")}
        </button>
      </div>
      {open && (
        <div id={id} className="mt-2 rounded-lg border border-border bg-surface/60 px-3 py-2 text-muted">
          <RichText>{explanation}</RichText>
        </div>
      )}
    </>
  );
}

function McqBody({
  question,
  done,
  onAnswer,
}: {
  question: McqQuestion;
  done: boolean;
  onAnswer: (ok: boolean) => void;
}) {
  const t = useTranslations("quiz");
  const locale = useLoc();
  const [chosen, setChosen] = useState<number | null>(null);
  const order = useMemo(
    () => choiceOrder(question.id, question.choices.length),
    [question.id, question.choices.length],
  );

  return (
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
              onClick={() => {
                setChosen(c);
                onAnswer(choice.correct === true);
              }}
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
  );
}

/** Accepts "0,5" as well as "0.5", and a leading sign. */
function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return null;
  return Number(s);
}

function NumericBody({
  question,
  done,
  onAnswer,
}: {
  question: NumericQuestion;
  done: boolean;
  onAnswer: (ok: boolean) => void;
}) {
  const t = useTranslations("quiz");
  const locale = useLoc();
  const fmt = (v: number) => v.toLocaleString(locale === "fr" ? "fr-FR" : "en-US");
  const [raw, setRaw] = useState("");
  const [invalid, setInvalid] = useState(false);
  const inputId = useId();

  const submit = () => {
    const value = parseNumber(raw);
    if (value === null) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    onAnswer(Math.abs(value - question.answer) <= question.tolerance);
  };

  return (
    <div className="mt-3">
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          {t("yourAnswer")}
        </label>
        <input
          id={inputId}
          inputMode="decimal"
          autoComplete="off"
          value={raw}
          disabled={done}
          onChange={(e) => setRaw(e.target.value)}
          placeholder={t("yourAnswer")}
          aria-invalid={invalid}
          className="w-40 rounded-lg border border-border bg-surface/60 px-3 py-1.5 font-mono text-sm text-foreground outline-none focus:border-accent/60"
        />
        {!done && (
          <button type="submit" className={BTN}>
            {t("submit")}
          </button>
        )}
      </form>
      {invalid && <p className="mt-1 text-xs text-red-400">{t("invalidNumber")}</p>}
      {done && (
        <p className="mt-2 text-muted">
          {t("expected", {
            value: fmt(question.answer),
            tolerance: fmt(question.tolerance),
          })}
        </p>
      )}
    </div>
  );
}

const QUANTITY_TEX: Record<SliderCondition["quantity"], string> = {
  E: "E(k_0)",
  V0: "V_0",
  a: "a",
  sigma: "\\sigma",
  ratio: "E(k_0)/V_0",
  planeT: "T(E(k_0))",
  packetT: "\\langle T(E)\\rangle",
};
const COMPUTED = new Set(["planeT", "packetT"]);

function SliderBody({
  task,
  done,
  onAnswer,
}: {
  task: SliderTask;
  done: boolean;
  onAnswer: (ok: boolean) => void;
}) {
  const fx = useFixed();
  const t = useTranslations("quiz");
  const [report, setReport] = useState<
    | { kind: "needRun" }
    | { kind: "checked"; rows: { cond: SliderCondition; value: number; ok: boolean }[] }
    | null
  >(null);
  const [, setTick] = useState(0);
  // Re-render when a run finishes, so "run the simulation first" can clear.
  useEffect(() => onBarrierResult(() => setTick((n) => n + 1)), []);

  const check = () => {
    const knobs = knobsFromUrl();
    const needsRun = task.conditions.some((c) => COMPUTED.has(c.quantity));
    const run = lastBarrierResult();
    if (needsRun && (!run || !sameKnobs(run.knobs, knobs))) {
      setReport({ kind: "needRun" });
      return;
    }
    const values: Record<SliderCondition["quantity"], number> = {
      ...knobs,
      ratio: knobs.E / knobs.V0,
      planeT: run?.planeT ?? NaN,
      packetT: run?.packetT ?? NaN,
    };
    const rows = task.conditions.map((cond) => {
      const value = values[cond.quantity];
      const ok = cond.op === "<" ? value < cond.value : value > cond.value;
      return { cond, value, ok };
    });
    setReport({ kind: "checked", rows });
    if (rows.every((r) => r.ok)) onAnswer(true);
  };

  return (
    <div className="mt-3 space-y-2">
      <ul className="space-y-1 text-muted">
        {task.conditions.map((c, i) => (
          <li key={i}>
            <Tex>{`${QUANTITY_TEX[c.quantity]} ${c.op} ${c.value}`}</Tex>
          </li>
        ))}
      </ul>
      {!done && (
        <div className="flex flex-wrap items-center gap-2">
          <a href={`#${task.sim}-simulation`} className={LINK_BTN}>
            ↑ {t("toSimulation")}
          </a>
          <button type="button" onClick={check} className={BTN}>
            {t("checkSettings")}
          </button>
          <button type="button" onClick={() => onAnswer(false)} className={LINK_BTN}>
            {t("giveUp")}
          </button>
        </div>
      )}
      {report?.kind === "needRun" && !done && (
        <p className="text-xs text-amber-500">{t("needRun")}</p>
      )}
      {report?.kind === "checked" && (
        <ul className="space-y-0.5 text-xs" aria-live="polite">
          {report.rows.map(({ cond, value, ok }, i) => (
            <li key={i} className={ok ? "text-emerald-500" : "text-red-400"}>
              {ok ? "✓" : "✗"} <Tex>{`${QUANTITY_TEX[cond.quantity]} = ${fx(value, 3)}`}</Tex>
              <span className="sr-only">{ok ? ` (${t("right")})` : ` (${t("wrong")})`}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
