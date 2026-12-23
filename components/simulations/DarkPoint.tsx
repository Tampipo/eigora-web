"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState } from "react";
import { useTranslations } from "next-intl";

import { useWaves } from "@/lib/use-em";
import { Challenge, useChallenge } from "./Challenge";
import { Phasors, WAVE_LINES, useClock } from "./Phasors";
import { FULL, REGION, WaveSliders, radians } from "./PlaneWaves";
import { WaveMap, fieldAt } from "./WaveFigure";

// The challenge of the page on light: add a wave that puts out a given point.
// `lamps` are already there, `angle` is the direction of the reader's wave.

const wave = (angle: number, amplitude: number, phase = 0) => ({
  angle: radians(angle),
  amplitude,
  phase: radians(phase),
});
const LEVELS = [
  { lamps: [wave(20, 1)], angle: -20, point: { x: 1, z: 6 } },
  { lamps: [wave(35, 0.6)], angle: -10, point: { x: -2, z: 9 } },
  { lamps: [wave(25, 0.8), wave(-40, 0.5, 60)], angle: 0, point: { x: 1.5, z: 5 } },
];
const START = { amplitude: 1, phase: 0 };
// The slider moves by 0.05 and 5 degrees: this accepts the two closest marks.
const TOLERANCE = 0.06;

export function DarkPoint() {
  const t = useTranslations("sims.light");
  const game = useChallenge(LEVELS.length);
  const [mine, setMine] = useState(START);
  const { tick, onFrame } = useClock();
  const { lamps, angle, point } = LEVELS[game.level];
  const added = wave(angle, mine.amplitude, mine.phase);
  const total = useWaves({ ...REGION, waves: [...lamps, added] });
  const there = useWaves({ ...REGION, waves: lamps });
  // With amplitude 1, its phase is known even when the reader's wave is off.
  const unit = useWaves({ ...REGION, waves: [{ ...added, amplitude: 1 }] });

  const ready = total.data && there.data && unit.data;
  const lamp = there.data && fieldAt(there.data, point);
  const one = unit.data && fieldAt(unit.data, point);
  const sum = total.data && fieldAt(total.data, point);
  const own = one && { re: one.re * mine.amplitude, im: one.im * mine.amplitude };

  const move = (next: typeof START) => {
    setMine(next);
    game.clear();
  };
  const check = () => {
    if (!lamp || !one || there.stale || unit.stale) return;
    const target = Math.hypot(lamp.re, lamp.im);
    game.judge([
      {
        name: t("challenge.amplitude.name"),
        hint: t("challenge.amplitude.hint"),
        ok: Math.abs(mine.amplitude - target) < TOLERANCE,
      },
      {
        name: t("challenge.phase.name"),
        hint: t("challenge.phase.hint"),
        ok: Math.hypot(one.re + lamp.re / target, one.im + lamp.im / target) < TOLERANCE,
      },
    ]);
  };
  const show = () => {
    if (!lamp || !one) return;
    const turn = Math.atan2(-lamp.im, -lamp.re) - Math.atan2(one.im, one.re);
    const degrees = Math.round((mine.phase + (turn * 180) / Math.PI) / 5) * 5;
    move({
      amplitude: Math.round(20 * Math.hypot(lamp.re, lamp.im)) / 20,
      phase: ((((degrees + 180) % 360) + 360) % 360) - 180,
    });
  };

  return (
    <Challenge
      title={t("challenge.title")}
      intro={t("challenge.intro", { count: lamps.length })}
      done={t("challenge.done")}
      game={game}
      onCheck={check}
      onShow={show}
      onNext={() => {
        game.next();
        setMine(START);
      }}
      controls={
        <WaveSliders
          amplitude={mine.amplitude}
          phase={mine.phase}
          onAmplitude={(amplitude) => move({ ...mine, amplitude })}
          onPhase={(phase) => move({ ...mine, phase })}
        />
      }
    >
      <WaveMap
        data={total.data}
        error={total.error ?? there.error ?? unit.error}
        full={FULL}
        probe={point}
        directions={[
          ...lamps.map((lamp) => ({ angle: lamp.angle, color: WAVE_LINES[0] })),
          { angle: added.angle, color: WAVE_LINES[1] },
        ]}
        onFrame={onFrame}
        label={t("challenge.canvas", { x: point.x, z: point.z })}
      />
      <div className="border-t border-border p-2">
        {ready && lamp && own && sum && (
          <Phasors
            tick={tick}
            full={FULL}
            waves={[
              { ...lamp, name: t("challenge.there") },
              { ...own, name: t("challenge.yours") },
            ]}
            total={{ ...sum, name: t("sum") }}
          />
        )}
      </div>
    </Challenge>
  );
}
