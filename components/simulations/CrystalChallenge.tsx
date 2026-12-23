"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState } from "react";
import { useTranslations } from "next-intl";

import { useFixed } from "@/lib/use-fixed";
import { Challenge, useChallenge } from "./Challenge";
import { CellSlider, DirectionSlider, IncidenceSlider, useEwald } from "./Crystal";
import { transfer } from "./EwaldPlane";
import { radians } from "./PlaneWaves";

// The challenge of the page on crystals: light a chosen spot, then the cell below
// which none can be lit (2 a = wavelength), then Bragg's law, 2 a sin(angle) =
// wavelength, without the figure.

interface Setting {
  spacing: number;
  incidence: number;
  direction: number;
}

const TARGET = [1, 0] as const;

const LEVELS = [
  {
    id: "spot",
    start: { spacing: 1.2, incidence: 0, direction: 40 },
    best: { spacing: 1.2, incidence: -25, direction: 25 },
    solved: ({ spacing, incidence, direction }: Setting) => {
      const [x, z] = transfer(spacing, radians(incidence), radians(direction));
      return Math.hypot(x - TARGET[0], z - TARGET[1]) < 0.07;
    },
  },
  {
    id: "none",
    start: { spacing: 1.2, incidence: 0, direction: 180 },
    best: { spacing: 0.49, incidence: 0, direction: 180 },
    solved: ({ spacing }: Setting) => spacing > 0.455 && spacing < 0.505,
  },
  {
    id: "mirror",
    start: { spacing: 1, incidence: -10, direction: 10 },
    best: { spacing: 1, incidence: -30, direction: 30 },
    solved: ({ incidence }: Setting) => Math.abs(Math.abs(incidence) - 30) <= 2,
  },
] as const;

export function CrystalChallenge() {
  const fx = useFixed();
  const t = useTranslations("sims.crystal");
  const game = useChallenge(LEVELS.length);
  const [setting, setSetting] = useState<Setting>(LEVELS[0].start);
  const { spacing, incidence, direction } = setting;
  const level = LEVELS[game.level];

  const move = (change: Partial<Setting>) => {
    setSetting((s) => {
      const next = { ...s, ...change };
      // On the last level, the reader looks where a mirror would send the light.
      return level.id === "mirror" ? { ...next, direction: -next.incidence } : next;
    });
    game.clear();
  };
  const { picture, error } = useEwald({ side: 5, spacing, centred: false, incidence }, direction, {
    target: level.id === "spot" ? TARGET : undefined,
    onIncidence: (v) => move({ incidence: v }),
    onDirection: (v) => level.id !== "mirror" && move({ direction: v }),
  });

  const check = () =>
    game.judge([
      {
        name: t(`challenge.${level.id}.name`, {
          spacing: fx(spacing, 2),
          incidence,
          direction,
        }),
        ok: level.solved(setting),
        hint: t(`challenge.${level.id}.hint`),
      },
    ]);

  return (
    <Challenge
      title={t("challenge.title")}
      intro={t(`challenge.${level.id}.intro`)}
      done={t("challenge.done")}
      game={game}
      onCheck={check}
      onShow={() => {
        setSetting(level.best);
        game.clear();
      }}
      onNext={() => {
        setSetting(LEVELS[game.level + 1].start);
        game.next();
      }}
      controls={
        <>
          {level.id === "none" && (
            <CellSlider value={spacing} onChange={(v) => move({ spacing: v })} />
          )}
          <IncidenceSlider value={incidence} onChange={(v) => move({ incidence: v })} />
          {level.id !== "mirror" && (
            <DirectionSlider value={direction} onChange={(v) => move({ direction: v })} />
          )}
          {error && <p className="text-xs text-red-400">{error.message}</p>}
        </>
      }
    >
      {level.id === "mirror" && game.verdicts === null ? (
        <p className="p-6 text-center text-sm text-muted">{t("challenge.hidden")}</p>
      ) : (
        picture
      )}
    </Challenge>
  );
}
