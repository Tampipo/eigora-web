"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState } from "react";
import { useTranslations } from "next-intl";

import { usePropagation } from "@/lib/use-em";
import { Challenge, useChallenge } from "./Challenge";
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

export function MysterySlits() {
  const t = useTranslations("sims");
  const game = useChallenge(MYSTERIES.length);
  const [knobs, setKnobs] = useState(START);
  const target = MYSTERIES[game.level];
  const mystery = usePropagation({ ...target, ...REGION });
  const mine = usePropagation({ ...knobs, ...REGION });
  const error = mystery.error ?? mine.error;

  const move = (next: SlitKnobs) => {
    setKnobs(next);
    game.clear();
  };
  const check = () =>
    game.judge(
      KEYS.map((key) => ({
        name: t(`slits.challenge.${key}.name`),
        hint: t(`slits.challenge.${key}.hint`),
        ok: Math.abs(knobs[key] - target[key]) < (key === "slits" ? 0.5 : TOLERANCE),
      })),
    );

  return (
    <Challenge
      title={t("slits.challenge.title")}
      intro={t("slits.challenge.intro")}
      done={t("slits.challenge.done")}
      game={game}
      onCheck={check}
      onShow={() => move(target)}
      onNext={() => {
        game.next();
        setKnobs(START);
      }}
      controls={<SlitSliders knobs={knobs} onChange={move} />}
    >
      <div className="min-h-[280px] p-2">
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
    </Challenge>
  );
}
