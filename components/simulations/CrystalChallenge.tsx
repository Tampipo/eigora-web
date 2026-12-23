"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState } from "react";
import { useTranslations } from "next-intl";

import { useFixed } from "@/lib/use-fixed";
import { Challenge, useChallenge } from "./Challenge";
import {
  DirectionSlider,
  Ewald,
  IncidenceSlider,
  WavelengthSlider,
  type EwaldSetting,
} from "./Crystal";
import { transfer } from "./EwaldPlane";
import { radians } from "./PlaneWaves";

// The challenge of the page on crystals: light a chosen spot, then the wavelength
// above which none can be lit (2 a), then Bragg's law, 2 a sin(angle) = wavelength,
// without the figure.

const TARGET = [1, 0] as const;

const LEVELS = [
  {
    id: "spot",
    start: { wavelength: 0.8, incidence: 0, direction: 40 },
    best: { wavelength: 0.8, incidence: -24, direction: 24 },
    solved: ({ wavelength, incidence, direction }: EwaldSetting) => {
      const [x, z] = transfer(1 / wavelength, radians(incidence), radians(direction));
      return Math.hypot(x - TARGET[0], z - TARGET[1]) < 0.07;
    },
  },
  {
    id: "none",
    start: { wavelength: 0.8, incidence: 0, direction: 180 },
    best: { wavelength: 2, incidence: 0, direction: 180 },
    solved: ({ wavelength }: EwaldSetting) => wavelength > 1.975 && wavelength < 2.2,
  },
  {
    id: "mirror",
    start: { wavelength: 1, incidence: -10, direction: 10 },
    best: { wavelength: 1, incidence: -30, direction: 30 },
    solved: ({ incidence }: EwaldSetting) => Math.abs(Math.abs(incidence) - 30) <= 2,
  },
] as const;

export function CrystalChallenge() {
  const fx = useFixed();
  const t = useTranslations("sims.crystal");
  const game = useChallenge(LEVELS.length);
  const [setting, setSetting] = useState<EwaldSetting>(LEVELS[0].start);
  const { wavelength, incidence, direction } = setting;
  const level = LEVELS[game.level];

  const move = (change: Partial<EwaldSetting>) => {
    setSetting((s) => {
      const next = { ...s, ...change };
      // On the last level, the reader looks where a mirror would send the light.
      return level.id === "mirror" ? { ...next, direction: -next.incidence } : next;
    });
    game.clear();
  };

  const check = () =>
    game.judge([
      {
        name: t(`challenge.${level.id}.name`, {
          wavelength: fx(wavelength, 2),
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
            <WavelengthSlider value={wavelength} onChange={(v) => move({ wavelength: v })} />
          )}
          <IncidenceSlider value={incidence} onChange={(v) => move({ incidence: v })} />
          {level.id !== "mirror" && (
            <DirectionSlider value={direction} onChange={(v) => move({ direction: v })} />
          )}
        </>
      }
    >
      {level.id === "mirror" && game.verdicts === null ? (
        <p className="p-6 text-center text-sm text-muted">{t("challenge.hidden")}</p>
      ) : (
        <Ewald
          {...setting}
          target={level.id === "spot" ? TARGET : undefined}
          onChange={move}
        />
      )}
    </Challenge>
  );
}
