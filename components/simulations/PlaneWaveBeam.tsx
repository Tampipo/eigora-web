"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import { useFixed } from "@/lib/use-fixed";
import { usePropagation } from "@/lib/use-em";
import { DistanceSlider } from "./SlitDiffraction";
import { DirectionsPlot, REGION, SpotReadout } from "./SlitBeam";
import { WaveFigure, useScreen } from "./WaveFigure";

// The beam of a slit rebuilt from its plane waves, starting from the least
// tilted ones. No plate is drawn: with some waves missing, the field at z = 0
// is no longer that of a slit.

export function PlaneWaveBeam({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims");
  const [tilt, setTilt] = useState(10);
  const [distance, setDistance] = useState(1);
  const { data, error } = usePropagation({
    ...REGION,
    width: 1,
    max_angle: (tilt * Math.PI) / 180,
  });
  const screen = useScreen(data, distance);
  // Few waves make a weak field: colours are scaled to its strongest point.
  const full = useMemo(
    () =>
      data
        ? Math.max(...data.field.re.flatMap((row, i) => row.map((v, j) => Math.hypot(v, data.field.im[i][j]))))
        : 1,
    [data],
  );

  return (
    <WaveFigure
      id="plane-wave-beam"
      data={data}
      error={error}
      full={full}
      spot={data?.spot}
      screen={screen ?? undefined}
      onPoint={({ z }) => setDistance(Math.max(0.5, z))}
      label={t("beam.sum", { angle: tilt })}
      caption={caption}
      controls={
        <>
          <Slider
            label={<Tex>{"\\theta_{\\max}"}</Tex>}
            hint={t("beam.tilt")}
            value={tilt}
            onChange={setTilt}
            min={3}
            max={90}
            step={1}
            unit="°"
            format={(v) => fx(v, 0)}
          />
          <DistanceSlider value={distance} onChange={setDistance} max={REGION.depth} />
          {data && screen && <SpotReadout z={screen.z} spot={data.spot[screen.column]} />}
        </>
      }
    >
      {data && <DirectionsPlot id="plane-wave-beam" pattern={data.pattern} kept={tilt} />}
    </WaveFigure>
  );
}
