"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { useFixed } from "@/lib/use-fixed";
import { useRadiation } from "@/lib/use-em";
import { Challenge, useChallenge } from "./Challenge";
import { Percent } from "./FieldApproximations";
import { radians } from "./PlaneWaves";
import {
  DARK,
  FULL,
  LengthSlider,
  PatternPlot,
  Readouts,
  WIDE,
  useFieldMap,
  worstGap,
} from "./Radiation";
import { WaveMap } from "./WaveFigure";

// The challenge of the page on sources: until which length a wire is a dipole,
// then which length sends nothing in a chosen direction (L sin(angle) = 1).

const LEVELS = [
  { id: "small", best: 0.36, from: 0.33, to: 0.36 },
  { id: "dark", angle: 30, best: 2, from: 1.95, to: 2.05 },
  { id: "blind", angle: 45, best: 1.41, from: 1.35, to: 1.48 },
] as const;
const START = 0.8;

export function WireChallenge() {
  const fx = useFixed();
  const t = useTranslations("sims.radiation");
  const game = useChallenge(LEVELS.length);
  const [length, setLength] = useState(START);
  const level = LEVELS[game.level];
  const angle = "angle" in level ? level.angle : undefined;
  const { data, error } = useRadiation({ ...WIDE, length });
  const map = useFieldMap(data, "electric_x");
  const hidden = level.id === "blind" && game.verdicts === null;
  const directions = useMemo(
    () =>
      angle === undefined
        ? undefined
        : [{ angle: radians(angle), color: DARK, label: `${angle}°` }],
    [angle],
  );

  const move = (v: number) => {
    setLength(v);
    game.clear();
  };
  const check = () =>
    game.judge([
      {
        name: t("challenge.name", { length: fx(length, 2) }),
        ok: length > level.from - 0.001 && length < level.to + 0.001,
        hint: t(`challenge.${length < level.from ? "short" : "long"}`),
      },
    ]);

  return (
    <Challenge
      title={t("challenge.title")}
      intro={t(`challenge.${level.id}`)}
      done={t("challenge.done")}
      game={game}
      onCheck={check}
      onShow={() => move(level.best)}
      onNext={() => {
        game.next();
        setLength(START);
      }}
      controls={
        <>
          <LengthSlider value={length} onChange={move} />
          {data && angle === undefined && (
            <Readouts
              rows={[[t("worst"), <Percent key="gap" value={worstGap(data.pattern)} />]]}
            />
          )}
        </>
      }
    >
      {hidden ? (
        <p className="p-6 text-center text-sm text-muted">{t("challenge.hidden")}</p>
      ) : (
        <>
          <WaveMap
            data={map.data}
            error={error}
            full={FULL}
            wire={length}
            directions={directions}
            label={t("wireCanvas", { length: fx(length, 2) })}
          />
          <div className="border-t border-border p-2">
            {data && <PatternPlot id="wire-challenge" pattern={data.pattern} target={angle} />}
          </div>
        </>
      )}
    </Challenge>
  );
}
