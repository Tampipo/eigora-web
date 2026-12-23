"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState } from "react";
import { useTranslations } from "next-intl";

import { usePropagation } from "@/lib/use-em";
import { PatternPlot, SlitSliders, type SlitKnobs } from "./SlitDiffraction";

// The challenge of the diffraction page: a pattern is given, find the slits.
// Both curves come from the API; the check only compares the settings.

/** From the easiest to the hardest: one knob to find, then two, then three. */
const MYSTERIES: SlitKnobs[] = [
  { slits: 2, width: 1, spacing: 2.5 },
  { slits: 2, width: 1.5, spacing: 2.2 },
  { slits: 5, width: 0.8, spacing: 2.4 },
  { slits: 4, width: 1.5, spacing: 3 }, // second order missing
];
const START: SlitKnobs = { slits: 2, width: 1, spacing: 1.5 };
const TOLERANCE = 0.101; // one step of the sliders
const KEYS = ["slits", "spacing", "width"] as const;

// Only the far pattern is used here: ask for the smallest region behind.
const REGION = { half_width: 10, depth: 2 };

const BTN =
  "rounded-lg border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:border-accent/60 hover:bg-surface";

export function MysterySlits() {
  const t = useTranslations("sims");
  const [level, setLevel] = useState(0);
  const [knobs, setKnobs] = useState(START);
  const [checked, setChecked] = useState<Record<(typeof KEYS)[number], boolean> | null>(null);
  const target = MYSTERIES[level];
  const mystery = usePropagation({ ...target, ...REGION });
  const mine = usePropagation({ ...knobs, ...REGION });
  const solved = checked !== null && KEYS.every((k) => checked[k]);
  const error = mystery.error ?? mine.error;

  const move = (next: SlitKnobs) => {
    setKnobs(next);
    setChecked(null);
  };
  const check = () =>
    setChecked({
      slits: knobs.slits === target.slits,
      spacing: Math.abs(knobs.spacing - target.spacing) < TOLERANCE,
      width: Math.abs(knobs.width - target.width) < TOLERANCE,
    });

  return (
    <figure className="not-prose my-10 overflow-hidden rounded-xl border border-accent/40 bg-surface/40 shadow-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-2.5 text-sm">
        <span className="font-semibold text-foreground">{t("slits.challenge.title")}</span>
        <span className="font-mono text-xs tabular-nums text-muted">
          {level + 1} / {MYSTERIES.length}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px]">
        <div className="min-h-[280px] min-w-0 p-2">
          {mystery.data && !mystery.stale && mine.data ? (
            <PatternPlot
              id="mystery-slits"
              pattern={mine.data.pattern}
              mystery={mystery.data.pattern}
              height={280}
            />
          ) : (
            <p className="p-6 text-center text-sm text-muted">
              {error ? <span className="text-red-400">{error.message}</span> : t("solving")}
            </p>
          )}
        </div>
        <div className="space-y-3.5 border-t border-border p-4 lg:border-l lg:border-t-0">
          <SlitSliders knobs={knobs} onChange={move} />
          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            <button type="button" onClick={check} className={BTN}>
              {t("slits.challenge.check")}
            </button>
            <button
              type="button"
              onClick={() => move(target)}
              className="rounded px-2 py-1 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              {t("slits.challenge.show")}
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-4 py-3 text-sm" aria-live="polite">
        {checked === null ? (
          <p className="text-muted">{t("slits.challenge.intro")}</p>
        ) : (
          <ul className="space-y-1">
            {KEYS.map((key) => (
              <li key={key} className={checked[key] ? "text-emerald-500" : "text-red-400"}>
                {checked[key] ? "✓" : "✗"} {t(`slits.challenge.${key}.name`)}
                {!checked[key] && (
                  <span className="text-muted"> · {t(`slits.challenge.${key}.hint`)}</span>
                )}
              </li>
            ))}
          </ul>
        )}
        {solved && (
          <p className="mt-3 flex flex-wrap items-center gap-3 text-foreground">
            {level + 1 < MYSTERIES.length ? (
              <button
                type="button"
                onClick={() => {
                  setLevel(level + 1);
                  move(START);
                }}
                className={BTN}
              >
                {t("slits.challenge.next")} →
              </button>
            ) : (
              t("slits.challenge.done")
            )}
          </p>
        )}
      </div>
    </figure>
  );
}
