"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Plot } from "@/components/ui/Plot";
import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import type {
  ArrayPatternSchema,
  ArrayPlaneResponse,
  ArrayResponse,
  ArrayWavesRequest,
  SeparateWavesResponse,
} from "@/lib/api/schemas";
import { useArray, useArrayPlane, useArrayWaves } from "@/lib/use-em";
import { useFixed } from "@/lib/use-fixed";
import { Percent } from "./FieldApproximations";
import { Phasors, useClock } from "./Phasors";
import { radians } from "./PlaneWaves";
import { DARK, PolarPlot, Readouts } from "./Radiation";
import { PlotLegend } from "./PlotLegend";
import { LIGHT, Toggle, WaveFigure, useScreen } from "./WaveFigure";
import { COLORS, PLOT_CONFIG, axis, baseLayout } from "./plot-theme";

// Antennas in a row along x, pointing out of the picture: in this plane, each one
// sends the same wave everywhere. The API gives their field, the light they send
// far away, and what each of them sends to a chosen point.

export const REGION = { half_width: 6.25, depth: 20 };
const degrees = (v: number) => (v * 180) / Math.PI;

/** Amplitude drawn with the brightest colour: more antennas, more light. */
export const brightest = (antennas: number) => 0.35 * Math.sqrt(antennas);

export function useSources(data: ArrayResponse | null) {
  return useMemo(() => data?.positions.map((x) => ({ x, z: 0 })), [data]);
}

/** The waves of all the antennas at a point that can be moved. */
export function ArrayPoint({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims.array");
  const [antennas, setAntennas] = useState(4);
  const [spacing, setSpacing] = useState(1);
  const [point, setPoint] = useState({ x: 0, z: 14 });
  const row = { antennas, spacing, phase_step: 0 };
  const { data, error } = useArray({ ...row, ...REGION });
  const waves = useArrayWaves({ ...row, ...point });
  const sources = useSources(data);
  const { tick, onFrame } = useClock();
  const r = Math.hypot(point.x, point.z);
  const angle = Math.atan2(point.x, point.z);
  const directions = useMemo(() => [{ angle, color: DARK, label: "θ", to: r }], [angle, r]);

  return (
    <WaveFigure
      id="array-point"
      data={data}
      error={error ?? waves.error}
      full={brightest(antennas)}
      sources={sources}
      probe={point}
      directions={directions}
      onPoint={(p) => setPoint(offTheRow(p))}
      onFrame={onFrame}
      label={t("pointCanvas", { count: antennas, x: fx(point.x, 1), z: fx(point.z, 1) })}
      caption={caption}
      controls={
        <>
          <CountSlider value={antennas} onChange={setAntennas} />
          <SpacingSlider value={spacing} onChange={setSpacing} />
          <p className="text-xs leading-relaxed text-muted">{t("drag")}</p>
          <Readouts
            title={t("atPoint")}
            rows={[
              [<Tex key="r">r</Tex>, `${fx(r, 1)} λ`],
              [<Tex key="a">{"\\theta"}</Tex>, `${fx(degrees(angle), 0)}°`],
              [t("together"), <Percent key="s" value={waves.data ? share(waves.data) : undefined} />],
            ]}
          />
        </>
      }
    >
      {waves.data && (
        <WaveChain data={waves.data} every={1} name={t("each")} total={t("sum")} tick={tick} />
      )}
    </WaveFigure>
  );
}

/** The field is infinite on an antenna: stay a little in front of them. */
const offTheRow = ({ x, z }: Pick<ArrayWavesRequest, "x" | "z">) => ({
  x: Math.round(10 * x) / 10,
  z: Math.max(0.5, Math.round(10 * z) / 10),
});

function sums({ waves }: SeparateWavesResponse) {
  return {
    re: waves.reduce((s, w) => s + w.re, 0),
    im: waves.reduce((s, w) => s + w.im, 0),
    most: waves.reduce((s, w) => s + Math.hypot(w.re, w.im), 0),
  };
}

/** Light received, 1 being what the same waves would give if they were in phase. */
export function share(data: SeparateWavesResponse) {
  const { re, im, most } = sums(data);
  return (re ** 2 + im ** 2) / most ** 2;
}

/** The waves of many sources tip to tail, on a dial they fill when they are in phase. */
export function WaveChain({
  data,
  every,
  name,
  total,
  tick,
}: {
  data: SeparateWavesResponse;
  /** Number of arrows of the same colour in a row. */
  every: number;
  name: string;
  total: string;
  tick: ReturnType<typeof useClock>["tick"];
}) {
  const { re, im, most } = sums(data);
  return (
    <Phasors
      waves={data.waves}
      total={{ re, im, name: total }}
      full={most}
      chain={{ every, name }}
      tick={tick}
    />
  );
}

type View = "angle" | "sine" | "polar";

/** The light sent far away, how to aim it, and what a plane that can be moved receives. */
export function ArrayPattern({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims.array");
  const [antennas, setAntennas] = useState(6);
  const [spacing, setSpacing] = useState(0.5);
  const [phase, setPhase] = useState(0);
  const [distance, setDistance] = useState(4);
  const [view, setView] = useState<View>("angle");
  const row = { antennas, spacing, phase_step: radians(phase) };
  const { data, error } = useArray({ ...row, ...REGION });
  const plane = useArrayPlane({ ...row, z: distance });
  const screen = useScreen(data, distance);
  const sources = useSources(data);
  const found = useMemo(() => (data ? beams(data.pattern) : []), [data]);
  const directions = useMemo(
    () => found.map(({ angle }) => ({ angle, color: BEAM, to: 6 })),
    [found],
  );
  const z = fx(distance, distance < 10 ? 2 : distance < 100 ? 1 : 0);
  const onPlane = { name: t("onPlane", { z }), color: LIGHT, width: 1.8 };
  return (
    <WaveFigure
      id="array-pattern"
      data={data}
      error={error ?? plane.error}
      full={brightest(antennas)}
      sources={sources}
      directions={directions}
      screen={distance > REGION.depth ? OFF_THE_MAP : (screen ?? undefined)}
      onPoint={({ z }) => setDistance(Math.max(0.5, Math.round(10 * z) / 10))}
      label={t("canvas", { count: antennas, spacing: fx(spacing, 2), phase: fx(phase, 0) })}
      caption={caption}
      controls={
        <>
          <CountSlider value={antennas} onChange={setAntennas} />
          <SpacingSlider value={spacing} onChange={setSpacing} />
          <PhaseSlider value={phase} onChange={setPhase} />
          <Slider
            label={<Tex>z</Tex>}
            hint={t("plane")}
            value={Math.log10(distance)}
            onChange={(v) => setDistance(10 ** v)}
            min={-0.3}
            max={3}
            step={0.01}
            unit="λ"
            format={() => z}
          />
          <Readouts
            rows={[
              [
                t("beams"),
                found.length === 0 ? t("none") : found.map((b) => `${fx(degrees(b.angle), 0)}°`).join(" "),
              ],
              [t("width"), found[0]?.width ? `${fx(degrees(found[0].width), 0)}°` : "–"],
              [t("gain"), `× ${antennas ** 2}`],
              [<Tex key="far">{"L^2/\\lambda"}</Tex>, `${fx(((antennas - 1) * spacing) ** 2, 0)} λ`],
            ]}
          />
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2 px-2 pb-1 text-xs">
        <span className="text-muted">{t("against")}</span>
        <Toggle pressed={view === "angle"} onClick={() => setView("angle")}>
          <Tex>{"\\theta"}</Tex>
        </Toggle>
        <Toggle pressed={view === "sine"} onClick={() => setView("sine")}>
          <Tex>{"\\sin\\theta"}</Tex>
        </Toggle>
        <Toggle pressed={view === "polar"} onClick={() => setView("polar")}>
          {t("polar")}
        </Toggle>
      </div>
      {data && plane.data && view === "polar" && (
        <PolarPlot
          id="array-polar"
          curves={[
            { ...FAR, angle: data.pattern.angle, light: data.pattern.intensity, name: t("far") },
            {
              ...onPlane,
              angle: plane.data.angle,
              light: plane.data.amplitude.map((v) => (v / data.positions.length) ** 2),
            },
          ]}
        />
      )}
      {data && plane.data && view !== "polar" && (
        <AmplitudePlot
          id={`array-${view}`}
          sine={view === "sine"}
          antennas={data.positions.length}
          pattern={data.pattern}
          lobe={found[0]?.lobe}
          plane={{ ...plane.data, ...onPlane }}
        />
      )}
    </WaveFigure>
  );
}

/** The widest array needs a plane much further than the map goes: only its curve is shown. */
const OFF_THE_MAP = { z: Infinity, light: [] };
const FAR = { color: COLORS.series[0], width: 2.2 };
const BEAM = "rgb(251 191 36)";

/** Amplitude in each direction, far away and on a plane, 1 being that of one antenna. */
function AmplitudePlot({
  id,
  sine,
  antennas,
  pattern,
  lobe,
  plane,
}: {
  id: string;
  /** Against the sine of the angle rather than the angle. */
  sine: boolean;
  antennas: number;
  pattern: ArrayPatternSchema;
  /** Samples between which the main beam lies. */
  lobe?: [number, number];
  plane: ArrayPlaneResponse & { name: string; color: string; width: number };
}) {
  const t = useTranslations("sims.array");
  const across = (angle: number[]) => angle.map(sine ? Math.sin : degrees);
  const far = {
    x: across(pattern.angle),
    y: pattern.intensity.map((v) => antennas * Math.sqrt(v)),
  };
  const line = { type: "scatter" as const, mode: "lines" as const, hoverinfo: "skip" as const };
  return (
    <>
      <PlotLegend
        items={[
          { name: t("far"), style: `2px solid ${FAR.color}` },
          { name: plane.name, style: `2px solid ${plane.color}` },
          ...(lobe ? [{ name: t("lobe"), style: `6px solid ${LOBE}` }] : []),
        ]}
      />
      <Plot
        data={[
          ...(lobe
            ? [
                {
                  ...line,
                  x: far.x.slice(lobe[0], lobe[1] + 1),
                  y: far.y.slice(lobe[0], lobe[1] + 1),
                  line: { width: 0 },
                  fill: "tozeroy" as const,
                  fillcolor: LOBE,
                },
              ]
            : []),
          {
            ...line,
            x: across(plane.angle),
            y: plane.amplitude,
            line: { color: plane.color, width: plane.width },
          },
          {
            ...line,
            ...far,
            line: FAR,
            hoverinfo: undefined,
            hovertemplate: sine
              ? "sin θ = %{x:.2f} : %{y:.2f}<extra></extra>"
              : "θ = %{x:.0f}° : %{y:.2f}<extra></extra>",
          },
        ]}
        layout={baseLayout(id, 260, {
          margin: { t: 10, r: 14, b: 40, l: 44 },
          showlegend: false,
          xaxis: axis(
            sine ? "sin θ" : t("angleAxis"),
            sine ? { range: [-1, 1], dtick: 0.25 } : { range: [-90, 90], dtick: 30 },
          ),
          yaxis: axis(t("amplitude"), {
            range: [0, 1.08 * Math.max(antennas, ...plane.amplitude)],
          }),
        })}
        config={PLOT_CONFIG}
        useResizeHandler
        style={{ width: "100%", height: 260 }}
      />
    </>
  );
}

const LOBE = "rgba(251,191,36,0.3)";

export function ArrayPolar({
  id,
  pattern,
  target,
}: {
  id: string;
  pattern: ArrayPatternSchema;
  target?: number;
}) {
  return (
    <PolarPlot
      id={id}
      target={target}
      curves={[{ ...FAR, angle: pattern.angle, light: pattern.intensity, name: "" }]}
    />
  );
}

interface Beam {
  angle: number;
  /** At half its height, when both of its sides are visible. */
  width?: number;
  /** Samples of the pattern where it ends, on each side. */
  lobe: [number, number];
}

/** Directions where all the antennas are in phase, the closest to the z axis first. */
export function beams({ angle, intensity }: ArrayPatternSchema) {
  // A single antenna has no beam: the same light everywhere.
  if (Math.min(...intensity) > 0.99) return [];
  const found: Beam[] = [];
  /** Angle where the light falls to one half, on one side of a maximum. */
  const half = (from: number, side: 1 | -1) => {
    for (let i = from; angle[i + side] !== undefined; i += side) {
      const [above, below] = [intensity[i], intensity[i + side]];
      if (below <= 0.5) {
        return angle[i] + ((above - 0.5) / (above - below)) * (angle[i + side] - angle[i]);
      }
    }
    return undefined;
  };
  const foot = (from: number, side: 1 | -1) => {
    let i = from;
    while (intensity[i + side] <= intensity[i]) i += side;
    return i;
  };
  intensity.forEach((v, i) => {
    if (v < 0.99 || v < (intensity[i - 1] ?? 0) || v <= (intensity[i + 1] ?? 0)) return;
    const [low, high] = [half(i, -1), half(i, 1)];
    found.push({
      angle: angle[i],
      width: low === undefined || high === undefined ? undefined : high - low,
      lobe: [foot(i, -1), foot(i, 1)],
    });
  });
  return found.sort((a, b) => Math.abs(a.angle) - Math.abs(b.angle));
}

interface Setting {
  value: number;
  onChange: (value: number) => void;
}

export function CountSlider(props: Setting) {
  const t = useTranslations("sims.array");
  return <Slider label={<Tex>N</Tex>} hint={t("count")} {...props} min={1} max={9} step={1} />;
}

export function SpacingSlider(props: Setting) {
  const t = useTranslations("sims.array");
  return (
    <Slider
      label={<Tex>d</Tex>}
      hint={t("spacing")}
      {...props}
      min={0.1}
      max={1.5}
      step={0.01}
      unit="λ"
    />
  );
}

export function PhaseSlider(props: Setting) {
  const t = useTranslations("sims.array");
  return (
    <Slider
      label={<Tex>{"\\varphi"}</Tex>}
      hint={t("phase")}
      {...props}
      min={-180}
      max={180}
      step={1}
      unit="°"
    />
  );
}
