"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Plot } from "@/components/ui/Plot";
import { Tex } from "@/components/ui/Tex";
import type { PropagationResponse } from "@/lib/api/schemas";
import { useFixed } from "@/lib/use-fixed";
import { usePropagation } from "@/lib/use-em";
import { COLORS, PLOT_CONFIG, axis, baseLayout } from "./plot-theme";
import { PlotLegend } from "./PlotLegend";
import { WidthSlider } from "./SlitBeam";
import { DistanceSlider } from "./SlitDiffraction";
import { LIGHT, Toggle, WaveFigure, useScreen } from "./WaveFigure";

// The exact field behind a slit against the Fresnel and Fraunhofer
// approximations: on a screen that can be moved, then at every distance.

/** The region shown by the figures of the approximations page. */
export const REGION = { slits: 1, half_width: 12, depth: 40 };
/** Below this gap the page calls an approximation good. */
const GOOD = 0.05;

const METHODS = ["exact", "fresnel", "fraunhofer"] as const;
type Method = (typeof METHODS)[number];
// The exact curve is a wide pale band: an approximation that is right lies on it.
const LINES: Record<Method, { color: string; width: number }> = {
  exact: { color: "rgba(232,235,242,0.4)", width: 6 },
  fresnel: { color: COLORS.series[0], width: 2 },
  fraunhofer: { color: COLORS.series[2], width: 2 },
};
const border = (m: Method) => `${LINES[m].width}px solid ${LINES[m].color}`;

export function FieldApproximations({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims");
  const [width, setWidth] = useState(3);
  const [distance, setDistance] = useState(5);
  const [shown, setShown] = useState<Method>("exact");
  const request = { ...REGION, width };
  const exact = usePropagation({ ...request, method: "exact" });
  const fresnel = usePropagation({ ...request, method: "fresnel" });
  const fraunhofer = usePropagation({ ...request, method: "fraunhofer" });
  const fields = { exact: exact.data, fresnel: fresnel.data, fraunhofer: fraunhofer.data };
  const screen = useScreen(fields[shown], distance);
  const openings = useMemo((): [number, number][] => [[0, width]], [width]);

  return (
    <WaveFigure
      id="field-approximations"
      data={fields[shown]}
      error={exact.error ?? fresnel.error ?? fraunhofer.error}
      openings={openings}
      screen={screen ?? undefined}
      onPoint={({ z }) => setDistance(Math.max(0.5, z))}
      label={t("approx.canvas", { width: fx(width, 1), method: t(`approx.${shown}`) })}
      caption={caption}
      toolbar={
        <>
          <span className="text-muted">{t("approx.map")}</span>
          {METHODS.map((m) => (
            <Toggle key={m} pressed={shown === m} onClick={() => setShown(m)}>
              {t(`approx.${m}`)}
            </Toggle>
          ))}
        </>
      }
      controls={
        <>
          <WidthSlider value={width} onChange={setWidth} min={1} max={6} />
          <DistanceSlider value={distance} onChange={setDistance} max={REGION.depth} />
          <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t border-border pt-3 text-xs text-muted">
            <dt className="col-span-2">{t("approx.gapAt", { z: fx(screen?.z ?? distance, 1) })}</dt>
            {(["fresnel", "fraunhofer"] as const).map((m) => (
              <GapRow key={m} name={t(`approx.${m}`)} data={fields[m]} column={screen?.column} />
            ))}
            <dt className="mt-2">
              <Tex>{"a^2/\\lambda"}</Tex>
            </dt>
            <dd className="mt-2 text-right font-mono tabular-nums text-foreground">
              {fx(width ** 2, 1)} λ
            </dd>
          </dl>
        </>
      }
    >
      {exact.data && (
        <>
          <PlotLegend items={METHODS.map((m) => ({ name: t(`approx.${m}`), style: border(m) }))} />
          <ProfilePlot id="approx-profile" fields={fields} distance={distance} />
          <GapPlot id="approx-gap" fields={fields} distance={distance} width={width} />
        </>
      )}
    </WaveFigure>
  );
}

function GapRow({
  name,
  data,
  column,
}: {
  name: string;
  data: PropagationResponse | null;
  column?: number;
}) {
  const gap = data?.error?.[column ?? 0];
  return (
    <>
      <dt>{name}</dt>
      <dd className="text-right font-mono tabular-nums text-foreground">
        <Percent value={gap} />
      </dd>
    </>
  );
}

/** A gap in percent. Past 100% the exact value says nothing more. */
export function Percent({ value }: { value?: number }) {
  const fx = useFixed();
  if (value === undefined) return <>…</>;
  return <>{value > 1 ? "> 100" : fx(100 * value, 1)} %</>;
}

type Fields = Partial<Record<Method, PropagationResponse | null>>;

/** Light on the screen for each method, 1 being the brightest exact point. */
export function ProfilePlot({
  id,
  fields,
  distance,
}: {
  id: string;
  fields: Fields;
  distance: number;
}) {
  const t = useTranslations("sims");
  const exact = useScreen(fields.exact ?? null, distance);
  const fresnel = useScreen(fields.fresnel ?? null, distance);
  const fraunhofer = useScreen(fields.fraunhofer ?? null, distance);
  if (!exact || !fields.exact) return null;
  const x = fields.exact.x;
  const brightest = Math.max(...exact.received);
  const curves = { exact, fresnel, fraunhofer };
  return (
    <Plot
      data={METHODS.flatMap((m) => {
        const curve = curves[m];
        return curve
          ? [
              {
                x,
                y: curve.received.map((v) => v / brightest),
                type: "scatter" as const,
                mode: "lines" as const,
                line: LINES[m],
                hoverinfo: "skip" as const,
              },
            ]
          : [];
      })}
      layout={baseLayout(id, 200, {
        margin: { t: 10, r: 14, b: 40, l: 48 },
        showlegend: false,
        xaxis: axis("x / λ", { range: [-REGION.half_width, REGION.half_width], dtick: 4 }),
        yaxis: axis(t("approx.light"), { range: [0, 1.6], dtick: 0.5 }),
      })}
      config={PLOT_CONFIG}
      useResizeHandler
      style={{ width: "100%", height: 200 }}
    />
  );
}

/** Gap with the exact light at every distance, on two logarithmic axes. */
function GapPlot({
  id,
  fields,
  distance,
  width,
}: {
  id: string;
  fields: Fields;
  distance: number;
  width: number;
}) {
  const t = useTranslations("sims");
  const [low, high] = [0.5, 300];
  const ruler = (x: number[], y: number[], color: string, dash?: "dash" | "dot") => ({
    x,
    y,
    type: "scatter" as const,
    mode: "lines" as const,
    line: { color, width: 1.4, dash },
    hoverinfo: "skip" as const,
  });
  return (
    <Plot
      data={[
        ruler([0.5, REGION.depth], [100 * GOOD, 100 * GOOD], COLORS.faint, "dot"),
        ruler([width ** 2, width ** 2], [low, high], COLORS.muted, "dash"),
        ruler([distance, distance], [low, high], LIGHT),
        ...(["fresnel", "fraunhofer"] as const).flatMap((m) => {
          const data = fields[m];
          return data?.error
            ? [
                {
                  x: data.z,
                  y: data.error.map((v) => 100 * v),
                  type: "scatter" as const,
                  mode: "lines" as const,
                  line: LINES[m],
                  hovertemplate: "z = %{x:.1f} λ : %{y:.1f} %<extra></extra>",
                },
              ]
            : [];
        }),
      ]}
      layout={baseLayout(id, 210, {
        margin: { t: 22, r: 14, b: 40, l: 48 },
        showlegend: false,
        // On a logarithmic axis, ranges and annotations are given as powers of ten.
        xaxis: axis("z / λ", {
          type: "log",
          range: [Math.log10(0.5), Math.log10(REGION.depth)],
          tickvals: [0.5, 1, 2, 5, 10, 20, 40],
        }),
        yaxis: axis(t("approx.gap"), {
          type: "log",
          range: [Math.log10(low), Math.log10(high)],
          tickvals: [1, 5, 10, 100],
          ticktext: ["1 %", "5 %", "10 %", "100 %"],
        }),
        annotations: [
          {
            x: Math.log10(width ** 2),
            y: 1,
            yref: "paper",
            yanchor: "bottom",
            text: "a²/λ",
            showarrow: false,
            font: { size: 11, color: COLORS.muted },
          },
        ],
      })}
      config={PLOT_CONFIG}
      useResizeHandler
      style={{ width: "100%", height: 210 }}
    />
  );
}
