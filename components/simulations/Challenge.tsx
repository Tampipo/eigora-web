"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

// The frame of a challenge played on a figure: a few levels, a check that says
// what is right and hints at what is not. What to find is up to each page.

export interface Verdict {
  name: string;
  ok: boolean;
  /** Shown when it is wrong. */
  hint?: string;
}

const BTN =
  "rounded-lg border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:border-accent/60 hover:bg-surface";

/**
 * Level reached and result of the last check. `clear` forgets that result: call
 * it when the reader changes a setting.
 */
export function useChallenge(levels: number) {
  const [level, setLevel] = useState(0);
  const [verdicts, setVerdicts] = useState<Verdict[] | null>(null);
  return {
    level,
    levels,
    verdicts,
    solved: verdicts !== null && verdicts.every((v) => v.ok),
    judge: setVerdicts,
    clear: () => setVerdicts(null),
    next: () => {
      setLevel((n) => n + 1);
      setVerdicts(null);
    },
  };
}

export function Challenge({
  title,
  intro,
  done,
  game,
  onCheck,
  onShow,
  onNext,
  controls,
  children,
}: {
  title: string;
  intro: ReactNode;
  /** Said once every level is solved. */
  done: ReactNode;
  game: ReturnType<typeof useChallenge>;
  onCheck: () => void;
  /** Put the answer in the controls. */
  onShow: () => void;
  onNext: () => void;
  controls: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations("sims.challenge");
  const { level, levels, verdicts, solved } = game;
  return (
    <figure className="not-prose my-10 overflow-hidden rounded-xl border border-accent/40 bg-surface/40 shadow-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-2.5 text-sm">
        <span className="font-semibold text-foreground">{title}</span>
        <span className="font-mono text-xs tabular-nums text-muted">
          {level + 1} / {levels}
        </span>
      </div>
      <p className="border-b border-border px-4 py-3 text-sm text-foreground">{intro}</p>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px]">
        <div className="min-w-0">{children}</div>
        <div className="space-y-3.5 border-t border-border p-4 lg:border-l lg:border-t-0">
          {controls}
          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            <button type="button" onClick={onCheck} className={BTN}>
              {t("check")}
            </button>
            <button
              type="button"
              onClick={onShow}
              className="rounded px-2 py-1 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              {t("show")}
            </button>
          </div>
        </div>
      </div>

      <div aria-live="polite">
        {verdicts && (
          <div className="space-y-3 border-t border-border px-4 py-3 text-sm">
            <ul className="space-y-1">
              {verdicts.map(({ name, ok, hint }) => (
                <li key={name} className={ok ? "text-emerald-500" : "text-red-400"}>
                  {ok ? "✓" : "✗"} {name}
                  {!ok && hint && <span className="text-muted"> · {hint}</span>}
                </li>
              ))}
            </ul>
            {solved &&
              (level + 1 < levels ? (
                <button type="button" onClick={onNext} className={BTN}>
                  {t("next")} →
                </button>
              ) : (
                <p className="text-foreground">{done}</p>
              ))}
          </div>
        )}
      </div>
    </figure>
  );
}
