"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { useFixed } from "@/lib/use-fixed";
import { usePropagation } from "@/lib/use-em";
import { Challenge, useChallenge } from "./Challenge";
import { Percent, ProfilePlot, REGION } from "./FieldApproximations";
import { DistanceSlider } from "./SlitDiffraction";
import { WaveMap, useScreen } from "./WaveFigure";

// The challenge of the approximations page: from which distance is Fraunhofer
// good to 5%? Three slits with the gap displayed, then one without it.

// `from` is where the gap goes below 5%, read from the API. The last slit is a
// prediction: 15% on either side is accepted.
const LEVELS = [
  { width: 2, best: 5.3, from: 5.3, to: 5.9 },
  { width: 3, best: 10.7, from: 10.7, to: 11.8 },
  { width: 4, best: 18.1, from: 18.1, to: 20 },
  { width: 5, best: 27.7, from: 23.5, to: 32, blind: true },
];
const START = 2;

export function FarChallenge() {
  const fx = useFixed();
  const t = useTranslations("sims");
  const game = useChallenge(LEVELS.length);
  const [distance, setDistance] = useState(START);
  const { width, best, from, to, blind } = LEVELS[game.level];
  const exact = usePropagation({ ...REGION, width, method: "exact" });
  const fraunhofer = usePropagation({ ...REGION, width, method: "fraunhofer" });
  const screen = useScreen(exact.data, distance);
  const openings = useMemo((): [number, number][] => [[0, width]], [width]);
  const hidden = blind && game.verdicts === null;

  const move = (z: number) => {
    setDistance(z);
    game.clear();
  };
  const check = () =>
    game.judge([
      {
        name: t("approx.challenge.name", { z: fx(distance, 1) }),
        ok: distance > from - 0.05 && distance < to + 0.05,
        hint: t(distance < from ? "approx.challenge.close" : "approx.challenge.far"),
      },
    ]);

  return (
    <Challenge
      title={t("approx.challenge.title")}
      intro={t(blind ? "approx.challenge.blind" : "approx.challenge.intro", { width })}
      done={t("approx.challenge.done")}
      game={game}
      onCheck={check}
      onShow={() => move(best)}
      onNext={() => {
        game.next();
        setDistance(START);
      }}
      controls={
        <>
          <DistanceSlider value={distance} onChange={move} max={REGION.depth} />
          {!hidden && screen && (
            <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted">
              {t("approx.challenge.gap")}
              <span className="mt-0.5 block font-mono text-base tabular-nums text-foreground">
                <Percent value={fraunhofer.data?.error?.[screen.column]} />
              </span>
            </p>
          )}
        </>
      }
    >
      <WaveMap
        data={exact.data}
        error={exact.error ?? fraunhofer.error}
        openings={openings}
        screen={screen ?? undefined}
        onPoint={({ z }) => move(Math.max(0.5, z))}
        label={t("approx.canvas", { width, method: t("approx.exact") })}
      />
      <div className="min-h-[200px] border-t border-border p-2">
        {hidden ? (
          <p className="p-6 text-center text-sm text-muted">{t("approx.challenge.hidden")}</p>
        ) : (
          <ProfilePlot
            id="far-challenge"
            fields={{ exact: exact.data, fraunhofer: fraunhofer.data }}
            distance={distance}
          />
        )}
      </div>
    </Challenge>
  );
}
