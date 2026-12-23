"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState } from "react";
import { useTranslations } from "next-intl";

import { useArray } from "@/lib/use-em";
import { useFixed } from "@/lib/use-fixed";
import {
  ArrayPolar,
  PhaseSlider,
  REGION,
  SpacingSlider,
  brightest,
  useSources,
} from "./AntennaArray";
import { Challenge, useChallenge } from "./Challenge";
import { radians } from "./PlaneWaves";
import { WaveMap } from "./WaveFigure";

// The challenge of the page on arrays: aim a beam (d sin(angle) = phase / 2 pi),
// find when a second one appears (d sin(angle) = 1), then send light up only.

const within = (v: number, best: number, margin: number) => Math.abs(v - best) <= margin + 1e-6;

const LEVELS = [
  {
    id: "aim",
    start: { antennas: 8, spacing: 0.5, phase: 0 },
    best: { antennas: 8, spacing: 0.5, phase: 90 },
    controls: ["phase"],
    target: 30,
    solved: ({ phase }: Row) => within(phase, 90, 4),
  },
  {
    id: "second",
    start: { antennas: 6, spacing: 0.5, phase: 0 },
    best: { antennas: 6, spacing: 1.41, phase: 0 },
    controls: ["spacing"],
    target: 45,
    solved: ({ spacing }: Row) => within(spacing, 1.41, 0.04),
  },
  {
    id: "up",
    start: { antennas: 2, spacing: 0.5, phase: 0 },
    best: { antennas: 2, spacing: 0.25, phase: 90 },
    controls: ["spacing", "phase"],
    target: 90,
    // Three quarters of a wavelength do it too, with a delay of -90 degrees.
    solved: ({ spacing, phase }: Row) =>
      (within(spacing, 0.25, 0.03) && within(phase, 90, 10)) ||
      (within(spacing, 0.75, 0.03) && within(phase, -90, 10)),
  },
] as const;

interface Row {
  antennas: number;
  spacing: number;
  phase: number;
}

export function ArrayChallenge() {
  const fx = useFixed();
  const t = useTranslations("sims.array");
  const game = useChallenge(LEVELS.length);
  const [row, setRow] = useState<Row>(LEVELS[0].start);
  const level = LEVELS[game.level];
  const { antennas, spacing, phase } = row;
  const { data, error } = useArray({ antennas, spacing, phase_step: radians(phase), ...REGION });
  const sources = useSources(data);
  const hidden = level.id === "up" && game.verdicts === null;

  const move = (change: Partial<Row>) => {
    setRow((r) => ({ ...r, ...change }));
    game.clear();
  };
  const check = () =>
    game.judge([
      {
        name: t("challenge.name", { spacing: fx(spacing, 2), phase: fx(phase, 0) }),
        ok: level.solved(row),
        hint: t(`challenge.${level.id}.hint`),
      },
    ]);
  const controls: readonly string[] = level.controls;

  return (
    <Challenge
      title={t("challenge.title")}
      intro={t(`challenge.${level.id}.intro`)}
      done={t("challenge.done")}
      game={game}
      onCheck={check}
      onShow={() => move(level.best)}
      onNext={() => {
        setRow(LEVELS[game.level + 1].start);
        game.next();
      }}
      controls={
        <>
          {controls.includes("spacing") && (
            <SpacingSlider value={spacing} onChange={(v) => move({ spacing: v })} />
          )}
          {controls.includes("phase") && (
            <PhaseSlider value={phase} onChange={(v) => move({ phase: v })} />
          )}
        </>
      }
    >
      {hidden ? (
        <p className="p-6 text-center text-sm text-muted">{t("challenge.hidden")}</p>
      ) : (
        <>
          <WaveMap
            data={data}
            error={error}
            full={brightest(antennas)}
            sources={sources}
            label={t("canvas", { count: antennas, spacing: fx(spacing, 2), phase: fx(phase, 0) })}
          />
          <div className="border-t border-border p-2">
            {data && <ArrayPolar id="array-challenge" pattern={data.pattern} target={level.target} />}
          </div>
        </>
      )}
    </Challenge>
  );
}
