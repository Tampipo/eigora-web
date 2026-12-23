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
import { PlotLegend } from "./PlotLegend";
import { LIGHT, WaveFigure, useScreen } from "./WaveFigure";

// A plane wave through slits, and a screen that can be moved behind them. Its
// light is compared with the pattern sent far away. Lengths are in wavelengths.

export interface SlitKnobs {
  slits: number;
  width: number;
  spacing: number;
}

const HALF_WIDTH = 10;
const DEPTH = 25;
const MYSTERY_FILL = "rgba(232,235,242,0.22)";

export interface SlitDiffractionProps {
  initial?: Partial<SlitKnobs>;
  caption?: ReactNode;
}

export function SlitDiffraction({ initial, caption }: SlitDiffractionProps) {
  const fx = useFixed();
  const t = useTranslations("sims");
  const [knobs, setKnobs] = useState<SlitKnobs>({ slits: 2, width: 1, spacing: 3, ...initial });
  const [distance, setDistance] = useState(DEPTH);
  const { data, error } = usePropagation({ ...knobs, half_width: HALF_WIDTH, depth: DEPTH });
  const screen = useScreen(data, distance);
  const openings = useMemo(
    () =>
      Array.from({ length: knobs.slits }, (_, n): [number, number] => [
        (n - (knobs.slits - 1) / 2) * knobs.spacing,
        knobs.width,
      ]),
    [knobs],
  );
  const lit = (knobs.slits - 1) * knobs.spacing + knobs.width;

  return (
    <WaveFigure
      id="slit-diffraction"
      data={data}
      error={error}
      openings={openings}
      screen={screen ?? undefined}
      onPoint={({ z }) => setDistance(Math.max(0.5, z))}
      label={t("slits.canvas", {
        slits: knobs.slits,
        width: fx(knobs.width, 1),
        spacing: fx(knobs.spacing, 1),
        z: fx(distance, 1),
      })}
      caption={caption}
      controls={
        <>
          <DistanceSlider value={distance} onChange={setDistance} max={DEPTH} />
          <SlitSliders knobs={knobs} onChange={setKnobs} />
          <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted">
            {t.rich("slits.far", {
              l: () => <Tex>{"L^2/\\lambda"}</Tex>,
              value: () => (
                <span className="font-mono tabular-nums text-foreground">{fx(lit ** 2, 0)} λ</span>
              ),
            })}
          </p>
        </>
      }
    >
      {data && screen && (
        <PatternPlot
          id="slit-diffraction"
          pattern={data.pattern}
          screen={{
            sine: data.x.map((x) => x / Math.hypot(x, screen.z)),
            light: screen.light,
            name: t("slits.onScreen", { z: fx(screen.z, 1) }),
          }}
        />
      )}
    </WaveFigure>
  );
}

/** Where the screen stands. */
export function DistanceSlider({
  value,
  onChange,
  max,
}: {
  value: number;
  onChange: (z: number) => void;
  max: number;
}) {
  const fx = useFixed();
  const t = useTranslations("sims");
  return (
    <Slider
      label={<Tex>{"z"}</Tex>}
      hint={t("wave.distance")}
      value={value}
      onChange={onChange}
      min={0.5}
      max={max}
      step={0.1}
      unit=" λ"
      format={(v) => fx(v, 1)}
    />
  );
}

/** Number, width and spacing. The slits cannot overlap: one pushes the other. */
export function SlitSliders({
  knobs,
  onChange,
}: {
  knobs: SlitKnobs;
  onChange: (knobs: SlitKnobs) => void;
}) {
  const fx = useFixed();
  const t = useTranslations("sims");
  const one = (v: number) => fx(v, 1);
  return (
    <>
      <Slider
        label={<Tex>{"N"}</Tex>}
        hint={t("slits.count")}
        value={knobs.slits}
        onChange={(slits) => onChange({ ...knobs, slits })}
        min={1}
        max={6}
        step={1}
      />
      <Slider
        label={<Tex>{"a"}</Tex>}
        hint={t("slits.width")}
        value={knobs.width}
        onChange={(width) =>
          onChange({ ...knobs, width, spacing: Math.max(knobs.spacing, width) })
        }
        min={0.5}
        max={2.5}
        step={0.1}
        unit=" λ"
        format={one}
      />
      <Slider
        label={<Tex>{"d"}</Tex>}
        hint={t("slits.spacing")}
        value={knobs.spacing}
        onChange={(spacing) =>
          onChange({ ...knobs, spacing, width: Math.min(knobs.width, spacing) })
        }
        min={1}
        max={3.5}
        step={0.1}
        unit=" λ"
        format={one}
        disabled={knobs.slits === 1}
      />
    </>
  );
}

/**
 * Light sent in each direction, against sin(theta): on that axis the peaks of
 * a grating are evenly spaced.
 */
export function PatternPlot({
  id,
  pattern,
  screen,
  mystery,
  height = 230,
}: {
  id: string;
  pattern: PatternSchema;
  screen?: { sine: number[]; light: number[]; name: string };
  /** A pattern to reproduce, drawn as a filled area behind the curves. */
  mystery?: PatternSchema;
  height?: number;
}) {
  const t = useTranslations("sims");
  const sine = useMemo(() => pattern.angle.map(Math.sin), [pattern]);
  const degrees = useMemo(() => pattern.angle.map((v) => (v * 180) / Math.PI), [pattern]);
  const hover = "sin θ = %{x:.2f} (%{customdata:.0f}°)<extra></extra>";
  const line = { x: sine, customdata: degrees, type: "scatter" as const, mode: "lines" as const };

  const legend = [
    ...(mystery ? [{ name: t("slits.mystery"), style: `6px solid ${MYSTERY_FILL}` }] : []),
    { name: t("slits.oneSlit"), style: `2px dashed ${COLORS.muted}` },
    {
      name: mystery ? t("slits.yours") : t("slits.farAway"),
      style: `2px solid ${COLORS.series[0]}`,
    },
    ...(screen ? [{ name: screen.name, style: `2px solid ${LIGHT}` }] : []),
  ];

  return (
    <>
      <PlotLegend items={legend} />
      <Plot
        data={[
          ...(mystery
            ? [
                {
                  ...line,
                  y: mystery.intensity,
                  line: { color: COLORS.reference, width: 1 },
                  fill: "tozeroy" as const,
                  fillcolor: MYSTERY_FILL,
                  hovertemplate: hover,
                },
              ]
            : []),
          {
            ...line,
            y: pattern.envelope,
            line: { color: COLORS.muted, width: 1.4, dash: "dash" as const },
            hoverinfo: "skip" as const,
          },
          {
            ...line,
            y: pattern.intensity,
            line: { color: COLORS.series[0], width: 2.2 },
            hovertemplate: hover,
          },
          ...(screen
            ? [
                {
                  x: screen.sine,
                  y: screen.light,
                  type: "scatter" as const,
                  mode: "lines" as const,
                  line: { color: LIGHT, width: 1.8 },
                  hoverinfo: "skip" as const,
                },
              ]
            : []),
        ]}
        layout={baseLayout(id, height, {
          margin: { t: 10, r: 14, b: 40, l: 44 },
          showlegend: false,
          xaxis: axis("sin θ", { range: [-1, 1], dtick: 0.25 }),
          yaxis: axis(t("slits.intensity"), { range: [0, 1.05], dtick: 0.5 }),
        })}
        config={PLOT_CONFIG}
        useResizeHandler
        style={{ width: "100%", height }}
      />
    </>
  );
}
