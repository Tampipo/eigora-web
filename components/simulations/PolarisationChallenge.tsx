"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState } from "react";
import { useTranslations } from "next-intl";

import type { ElementSchema, LightSchema, StageSchema } from "@/lib/api/schemas";
import { usePolarisation } from "@/lib/use-em";
import { Challenge, useChallenge } from "./Challenge";
import { AngleSlider } from "./Polarisation";
import { PolarisationScene, kindOf } from "./PolarisationScene";
import { radians } from "./PlaneWaves";

// The challenge of the page on polarisation: turn the elements to give the light
// a chosen polarisation, or to put it out.

const HALF = Math.SQRT1_2;
const QUARTER_WAVE = { kind: "plate", delay: Math.PI / 2 } as const;
const HALF_WAVE = { kind: "plate", delay: Math.PI } as const;
const LEFT: LightSchema = { x: HALF, y: HALF, delay: Math.PI / 2 };
const linear = (degrees: number) => ({
  x: { re: Math.cos(radians(degrees)), im: 0 },
  y: { re: Math.sin(radians(degrees)), im: 0 },
});

interface Level {
  id: "circular" | "turn" | "straighten" | "dark";
  light: LightSchema;
  elements: Omit<ElementSchema, "angle">[];
  answer: number[];
  /** Polarisation wanted at the end; none means darkness. */
  target?: Pick<StageSchema, "x" | "y">;
}
const LEVELS: Level[] = [
  {
    id: "circular",
    light: { x: 1, y: 0 },
    elements: [QUARTER_WAVE],
    answer: [-45],
    target: { x: { re: HALF, im: 0 }, y: { re: 0, im: HALF } },
  },
  { id: "turn", light: { x: 1, y: 0 }, elements: [HALF_WAVE], answer: [30], target: linear(60) },
  { id: "straighten", light: LEFT, elements: [QUARTER_WAVE], answer: [75], target: linear(30) },
  {
    id: "dark",
    light: LEFT,
    elements: [QUARTER_WAVE, { kind: "polariser" }],
    answer: [45, 90],
  },
];
const START = [0, 0];

/** Share of the light that has the wanted polarisation. */
function agreement(light: StageSchema, target: Pick<StageSchema, "x" | "y">) {
  let [re, im] = [0, 0];
  for (const axis of ["x", "y"] as const) {
    re += target[axis].re * light[axis].re + target[axis].im * light[axis].im;
    im += target[axis].re * light[axis].im - target[axis].im * light[axis].re;
  }
  return (re ** 2 + im ** 2) / light.intensity;
}

export function PolarisationChallenge() {
  const t = useTranslations("sims.polarisation");
  const game = useChallenge(LEVELS.length);
  const [angles, setAngles] = useState(START);
  const level = LEVELS[game.level];
  const elements = level.elements.map((e, n) => ({ ...e, angle: radians(angles[n]) }));
  const { data, error, stale } = usePolarisation({ light: level.light, elements });
  const last = data?.stages.at(-1);

  const move = (next: number[]) => {
    setAngles(next);
    game.clear();
  };
  const check = () => {
    if (!last || stale) return;
    // One mark of the slider away, about 1% of the light is still wrong.
    const ok = level.target ? agreement(last, level.target) > 0.995 : last.intensity < 0.005;
    game.judge([
      {
        name: t("challenge.result", { kind: t(`kind.${kindOf(last)}`) }),
        ok,
        hint: t(`challenge.${level.id}.hint`),
      },
    ]);
  };

  return (
    <Challenge
      title={t("challenge.title")}
      intro={t(`challenge.${level.id}.intro`)}
      done={t("challenge.done")}
      game={game}
      onCheck={check}
      onShow={() => move([...level.answer, 0].slice(0, 2))}
      onNext={() => {
        game.next();
        setAngles(START);
      }}
      controls={level.elements.map((e, n) => (
        <AngleSlider
          key={n}
          name={n === 0 ? "\\alpha" : "\\beta"}
          hint={t(e.kind === "polariser" ? "axisOfPolariser" : "axisOfPlate")}
          value={angles[n]}
          onChange={(v) => move(angles.map((a, i) => (i === n ? v : a)))}
        />
      ))}
    >
      <PolarisationScene
        stages={data?.stages}
        elements={elements}
        error={error}
        target={level.target}
      />
    </Challenge>
  );
}
