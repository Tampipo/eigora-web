"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { useFixed } from "@/lib/use-fixed";
import { usePropagation } from "@/lib/use-em";
import { Challenge, useChallenge } from "./Challenge";
import { REGION, SpotReadout, WidthSlider } from "./SlitBeam";
import { WaveMap, useScreen } from "./WaveFigure";

// The challenge of the propagation page: which slit gives the thinnest spot on
// a screen at z? Three times with the map, then once without it.

// `from` and `to` bound the widths whose spot is within 3% of the thinnest one,
// read from the API over all the widths of the slider.
const LEVELS = [
  { z: 4, best: 2.4, from: 2.2, to: 2.6 },
  { z: 9, best: 3.5, from: 3.2, to: 3.9 },
  { z: 16, best: 4.7, from: 4.2, to: 5.2 },
  { z: 25, best: 5.9, from: 5.2, to: 6.4, blind: true },
];
const START = 1;

export function SpotChallenge() {
  const fx = useFixed();
  const t = useTranslations("sims");
  const game = useChallenge(LEVELS.length);
  const [width, setWidth] = useState(START);
  const { z, best, from, to, blind } = LEVELS[game.level];
  const { data, error } = usePropagation({ ...REGION, width });
  const screen = useScreen(data, z);
  const openings = useMemo((): [number, number][] => [[0, width]], [width]);
  const hidden = blind && game.verdicts === null;

  const move = (next: number) => {
    setWidth(next);
    game.clear();
  };
  const check = () =>
    game.judge([
      {
        name: t("beam.challenge.name", { width: fx(width, 1) }),
        // The slider gives 2.6000000000000001 for 2.6.
        ok: width > from - 0.05 && width < to + 0.05,
        hint: t(width < from ? "beam.challenge.narrow" : "beam.challenge.wide"),
      },
    ]);

  return (
    <Challenge
      title={t("beam.challenge.title")}
      intro={t(blind ? "beam.challenge.blind" : "beam.challenge.intro", { z })}
      done={t("beam.challenge.done")}
      game={game}
      onCheck={check}
      onShow={() => move(best)}
      onNext={() => {
        game.next();
        setWidth(START);
      }}
      controls={
        <>
          <WidthSlider value={width} onChange={move} />
          {!hidden && data && screen && (
            <SpotReadout z={screen.z} spot={data.spot[screen.column]} />
          )}
        </>
      }
    >
      {hidden ? (
        <p className="flex aspect-[8/5] items-center justify-center px-6 text-center text-sm text-muted">
          {t("beam.challenge.hidden")}
        </p>
      ) : (
        <WaveMap
          data={data}
          error={error}
          openings={openings}
          spot={data?.spot}
          screen={screen ?? undefined}
          label={t("beam.canvas", { width: fx(width, 1) })}
        />
      )}
    </Challenge>
  );
}
