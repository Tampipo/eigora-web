"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Plot } from "@/components/ui/Plot";
import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import type { PatternSchema } from "@/lib/api/schemas";
import { useFixed } from "@/lib/use-fixed";
import { usePropagation } from "@/lib/use-em";
import { COLORS, PLOT_CONFIG, axis, baseLayout } from "./plot-theme";
import { DistanceSlider } from "./SlitDiffraction";
import { WaveFigure, useScreen } from "./WaveFigure";

// One slit and the beam behind it: how wide is the spot on a screen, and in
// which directions does the light leave. Lengths are in wavelengths.

/** The region shown by the figures of the propagation page. */
export const REGION = { slits: 1, half_width: 10, depth: 25 };

export function SlitBeam({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims");
  const [width, setWidth] = useState(4);
  const [distance, setDistance] = useState(16);
  const { data, error } = usePropagation({ ...REGION, width });
  const screen = useScreen(data, distance);
  const openings = useMemo((): [number, number][] => [[0, width]], [width]);

  return (
    <WaveFigure
      id="slit-beam"
      data={data}
      error={error}
      openings={openings}
      spot={data?.spot}
      screen={screen ?? undefined}
      onPoint={({ z }) => setDistance(Math.max(0.5, z))}
      label={t("beam.canvas", { width: fx(width, 1) })}
      caption={caption}
      controls={
        <>
          <WidthSlider value={width} onChange={setWidth} />
          <DistanceSlider value={distance} onChange={setDistance} max={REGION.depth} />
          {data && screen && <SpotReadout z={screen.z} spot={data.spot[screen.column]} />}
        </>
      }
    >
      {data && <DirectionsPlot id="slit-beam" pattern={data.pattern} />}
    </WaveFigure>
  );
}

export function WidthSlider({
  value,
  onChange,
  min = 0.5,
  max = 8,
}: {
  value: number;
  onChange: (width: number) => void;
  min?: number;
  max?: number;
}) {
  const fx = useFixed();
  const t = useTranslations("sims");
  return (
    <Slider
      label={<Tex>{"a"}</Tex>}
      hint={t("beam.width")}
      value={value}
      onChange={onChange}
      min={min}
      max={max}
      step={0.1}
      unit=" λ"
      format={(v) => fx(v, 1)}
    />
  );
}

/** Width of the spot on the screen; null when it is wider than the window. */
export function SpotReadout({ z, spot }: { z: number; spot: number | null }) {
  const fx = useFixed();
  const t = useTranslations("sims");
  return (
    <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted">
      {t("beam.spot", { z: fx(z, 1) })}
      <span className="mt-0.5 block font-mono text-base tabular-nums text-foreground">
        {spot === null
          ? t("beam.wider", { max: 2 * REGION.half_width })
          : `${fx(spot, 1)} λ`}
      </span>
    </p>
  );
}

/** Light sent in each direction, with the directions that are kept filled. */
export function DirectionsPlot({
  id,
  pattern,
  kept,
}: {
  id: string;
  pattern: PatternSchema;
  /** Largest angle kept, in degrees. */
  kept?: number;
}) {
  const t = useTranslations("sims");
  const degrees = useMemo(() => pattern.angle.map((v) => (v * 180) / Math.PI), [pattern]);
  const inside = kept === undefined ? [] : degrees.flatMap((v, i) => (Math.abs(v) <= kept ? [i] : []));
  return (
    <Plot
      data={[
        {
          x: inside.map((i) => degrees[i]),
          y: inside.map((i) => pattern.intensity[i]),
          type: "scatter" as const,
          mode: "lines" as const,
          line: { width: 0 },
          fill: "tozeroy" as const,
          fillcolor: "rgba(124,160,255,0.35)",
          hoverinfo: "skip" as const,
        },
        {
          x: degrees,
          y: pattern.intensity,
          type: "scatter" as const,
          mode: "lines" as const,
          line: { color: COLORS.series[0], width: 2.2 },
          hovertemplate: "θ = %{x:.0f}°<extra></extra>",
        },
      ]}
      layout={baseLayout(id, 190, {
        margin: { t: 10, r: 14, b: 40, l: 44 },
        showlegend: false,
        xaxis: axis(t("beam.angle"), { range: [-90, 90], dtick: 30 }),
        yaxis: axis(t("beam.light"), { range: [0, 1.05], dtick: 0.5 }),
      })}
      config={PLOT_CONFIG}
      useResizeHandler
      style={{ width: "100%", height: 190 }}
    />
  );
}
