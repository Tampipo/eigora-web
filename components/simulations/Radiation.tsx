"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Plot } from "@/components/ui/Plot";
import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import type {
  RadiationPatternSchema,
  RadiationProfileSchema,
  RadiationResponse,
} from "@/lib/api/schemas";
import { useFixed } from "@/lib/use-fixed";
import { useRadiation } from "@/lib/use-em";
import { Percent } from "./FieldApproximations";
import { Phasors, useClock } from "./Phasors";
import { PlotLegend } from "./PlotLegend";
import { COLORS, PLOT_CONFIG, axis, baseLayout } from "./plot-theme";
import { radians } from "./PlaneWaves";
import { Toggle, WaveFigure, fieldAt } from "./WaveFigure";

// The potential and the fields around a source along x: a dipole, or a wire.
// The unit is the electric field far away on the z axis, times the distance in
// wavelengths. omega A, E and B are then of the same size far from the source.

const FIELDS = { potential: "\\omega A_x", electric_x: "E_x", electric_z: "E_z", magnetic: "B_y" };
type FieldName = keyof typeof FIELDS;

/** Region of the figures that look close to the source, and of the wider one. */
export const CLOSE = { half_width: 2.5, depth: 8 };
export const WIDE = { half_width: 5, depth: 16 };
/** Amplitude drawn with the brightest colour: the one two wavelengths away. */
export const FULL = 0.5;

const size = ({ re, im }: { re: number; im: number }) => Math.hypot(re, im);
const valueAt = (data: RadiationResponse, name: FieldName, point: { x: number; z: number }) =>
  fieldAt({ x: data.x, z: data.z, field: data[name] }, point);

/** The sample closest to a point. The field is infinite on the source: stay off it. */
const nearest = ({ x, z }: { x: number; z: number }) =>
  Math.hypot(x, z) < 0.1
    ? { x: 0, z: 0.1 }
    : { x: Math.round(10 * x) / 10, z: Math.round(10 * z) / 10 };

/** The map of one of the fields, and the buttons that choose which. */
export function useFieldMap(data: RadiationResponse | null, start: FieldName) {
  const t = useTranslations("sims");
  const [shown, setShown] = useState(start);
  const map = useMemo(
    () => data && { x: data.x, z: data.z, field: data[shown] },
    [data, shown],
  );
  const toolbar = (
    <>
      <span className="text-muted">{t("approx.map")}</span>
      {(Object.keys(FIELDS) as FieldName[]).map((name) => (
        <Toggle key={name} pressed={shown === name} onClick={() => setShown(name)}>
          <Tex>{FIELDS[name]}</Tex>
        </Toggle>
      ))}
    </>
  );
  return { data: map, toolbar };
}

/** Numbers read on a figure, under its sliders. */
export function Readouts({ title, rows }: { title?: ReactNode; rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t border-border pt-3 text-xs text-muted">
      {title && <dt className="col-span-2">{title}</dt>}
      {rows.map(([name, value], n) => (
        <div key={n} className="contents">
          <dt>{name}</dt>
          <dd className="text-right font-mono tabular-nums text-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A, E and B at a point that can be moved around a dipole. */
export function ThreeFields({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims.radiation");
  const { data, error } = useRadiation(CLOSE);
  const map = useFieldMap(data, "electric_x");
  const [point, setPoint] = useState({ x: 0, z: 5 });
  const { tick, onFrame } = useClock();
  const values = data && {
    potential: valueAt(data, "potential", point),
    electric_x: valueAt(data, "electric_x", point),
    electric_z: valueAt(data, "electric_z", point),
    magnetic: valueAt(data, "magnetic", point),
  };
  const phasor = (name: FieldName) => ({ ...values![name], name: <Tex>{FIELDS[name]}</Tex> });

  return (
    <WaveFigure
      id="three-fields"
      {...map}
      error={error}
      full={FULL}
      wire={0}
      probe={point}
      onPoint={(p) => setPoint(nearest(p))}
      onFrame={onFrame}
      label={t("pointCanvas", { x: fx(point.x, 1), z: fx(point.z, 1) })}
      caption={caption}
      controls={
        <>
          <p className="text-xs leading-relaxed text-muted">{t("drag")}</p>
          {values && (
            <Readouts
              title={t("amplitudes", { r: fx(size({ re: point.x, im: point.z }), 1) })}
              rows={(Object.keys(FIELDS) as FieldName[]).map((name) => [
                <Tex key={name}>{FIELDS[name]}</Tex>,
                fx(size(values[name]), 2),
              ])}
            />
          )}
        </>
      }
    >
      {values && (
        <Phasors
          apart
          tick={tick}
          full={1.1 * Math.max(...Object.values(values).map(size)) || 1}
          waves={[{ ...phasor("magnetic"), under: true }, phasor("potential")]}
          total={phasor("electric_x")}
        />
      )}
    </WaveFigure>
  );
}

/** Where the wave of a dipole looks like a plane wave, to a chosen precision. */
export function NearAndFar({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims.radiation");
  const { data, error } = useRadiation(WIDE);
  const map = useFieldMap(data, "electric_x");
  const [point, setPoint] = useState({ x: 2, z: 4 });
  const [allowed, setAllowed] = useState(5);
  const plane = useMemo(() => data && planeZone(data, allowed / 100), [data, allowed]);
  const gap = data && fieldAt({ ...data, field: { re: data.gap, im: data.gap } }, point).re;
  const amplitude = (name: FieldName) => (data ? size(valueAt(data, name, point)) : 0);

  return (
    <WaveFigure
      id="near-and-far"
      {...map}
      error={error}
      full={FULL}
      wire={0}
      spot={plane ?? undefined}
      probe={point}
      onPoint={(p) => setPoint(nearest(p))}
      label={t("pointCanvas", { x: fx(point.x, 1), z: fx(point.z, 1) })}
      caption={caption}
      controls={
        <>
          <Slider
            label={t("allowed")}
            value={allowed}
            onChange={setAllowed}
            min={2}
            max={20}
            step={1}
            unit="%"
          />
          {data && (
            <Readouts
              title={t("atPoint")}
              rows={[
                [t("distance"), `${fx(size({ re: point.x, im: point.z }), 1)} λ`],
                [
                  <Tex key="e">{"|\\vec E|"}</Tex>,
                  fx(Math.hypot(amplitude("electric_x"), amplitude("electric_z")), 2),
                ],
                [<Tex key="b">{"|\\vec B|"}</Tex>, fx(amplitude("magnetic"), 2)],
                [t("gap"), <Percent key="gap" value={gap ?? undefined} />],
              ]}
            />
          )}
        </>
      }
    >
      {data && <DecayPlot {...data.ahead} />}
    </WaveFigure>
  );
}

/** For each z, width around the z axis where the gap stays below a limit. */
function planeZone({ x, z, gap }: RadiationResponse, limit: number) {
  const middle = (x.length - 1) / 2;
  return z.map((_, j) => {
    for (let i = middle; i < x.length; i++) {
      if (gap[i][j] <= limit) continue;
      if (i === middle) return null;
      const [below, above] = [gap[i - 1][j], gap[i][j]];
      return 2 * (x[i - 1] + ((limit - below) / (above - below)) * (x[i] - x[i - 1]));
    }
    return null;
  });
}

const DECAY = { E: COLORS.series[0], B: COLORS.series[1] };

/** Both fields straight ahead of the source, on two logarithmic axes. */
function DecayPlot({ r, electric, magnetic }: RadiationProfileSchema) {
  const t = useTranslations("sims.radiation");
  const line = (y: number[], color: string, dash?: "dot") => ({
    x: r,
    y,
    type: "scatter" as const,
    mode: "lines" as const,
    line: { color, width: 2, dash },
    hoverinfo: "skip" as const,
  });
  return (
    <>
      <PlotLegend
        items={[
          { name: <Tex>{"|\\vec E|"}</Tex>, style: `2px solid ${DECAY.E}` },
          { name: <Tex>{"|\\vec B|"}</Tex>, style: `2px solid ${DECAY.B}` },
          { name: t("law"), style: `2px dotted ${COLORS.reference}` },
        ]}
      />
      <Plot
        data={[
          line(electric, DECAY.E),
          line(magnetic, DECAY.B),
          line(r.map((v) => 1 / v), COLORS.reference, "dot"),
        ]}
        layout={baseLayout("decay", 220, {
          margin: { t: 10, r: 14, b: 40, l: 52 },
          showlegend: false,
          xaxis: axis(t("ahead"), {
            type: "log",
            range: [Math.log10(r[0]), Math.log10(WIDE.depth)],
            tickvals: [0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10],
          }),
          yaxis: axis(t("amplitude"), {
            type: "log",
            range: [-1.3, 3.6],
            tickvals: [0.1, 1, 10, 100, 1000],
          }),
        })}
        config={PLOT_CONFIG}
        useResizeHandler
        style={{ width: "100%", height: 220 }}
      />
    </>
  );
}

/** A wire that carries the same current everywhere, against a dipole. */
export function WireRadiation({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims.radiation");
  const [length, setLength] = useState(2);
  const { data, error } = useRadiation({ ...WIDE, length });
  const map = useFieldMap(data, "electric_x");
  const dark = data ? darkDirection(data.pattern) : undefined;
  const directions = useMemo(
    () => (dark === undefined ? undefined : [{ angle: radians(dark), color: DARK, label: "θ" }]),
    [dark],
  );
  return (
    <WaveFigure
      id="wire-radiation"
      {...map}
      error={error}
      full={FULL}
      wire={length}
      directions={directions}
      label={t("wireCanvas", { length: fx(length, 2) })}
      caption={caption}
      controls={
        <>
          <LengthSlider value={length} onChange={setLength} />
          {data && (
            <Readouts
              rows={[
                [t("worst"), <Percent key="gap" value={worstGap(data.pattern)} />],
                [t("dark"), dark === undefined ? t("none") : `${fx(dark, 0)}°`],
              ]}
            />
          )}
        </>
      }
    >
      {data && <PatternPlot id="wire-pattern" pattern={data.pattern} target={dark} />}
    </WaveFigure>
  );
}

export function LengthSlider({
  value,
  onChange,
}: {
  value: number;
  onChange: (length: number) => void;
}) {
  const t = useTranslations("sims.radiation");
  return (
    <Slider
      label={<Tex>L</Tex>}
      hint={t("length")}
      value={value}
      onChange={onChange}
      min={0}
      max={2.5}
      step={0.01}
      unit="λ"
    />
  );
}

/** Largest gap between the two patterns, 1 being the most a dipole sends. */
export const worstGap = ({ exact, dipole }: RadiationPatternSchema) =>
  Math.max(...exact.map((v, i) => Math.abs(v - dipole[i])));

/** Colour of the direction that receives nothing, on the map and on the pattern. */
export const DARK = COLORS.series[1];

/** First direction from the z axis where the light vanishes, in degrees. */
function darkDirection({ angle, exact }: RadiationPatternSchema) {
  const ahead = (angle.length - 1) / 2;
  const at = exact.findIndex((v, i) => i > ahead && v <= exact[i - 1] && v < exact[i + 1]);
  return at < 0 ? undefined : (angle[at] * 180) / Math.PI;
}

// On the logarithmic scale, the radius loses a quarter each time the light is
// divided by ten: the centre is one ten-thousandth of the maximum.
const DECADES = 4;
const logarithmic = (v: number) => Math.max(0, 1 + Math.log10(Math.max(v, 1e-9)) / DECADES);

const PALE = "rgba(232,235,242,0.4)";

/** Light sent in each direction by a wire and by a dipole. */
export function PatternPlot({
  pattern,
  ...plot
}: {
  id: string;
  pattern: RadiationPatternSchema;
  target?: number;
}) {
  const t = useTranslations("sims.radiation");
  return (
    <PolarPlot
      {...plot}
      curves={[
        { angle: pattern.angle, light: pattern.dipole, name: t("dipole"), color: PALE, width: 6 },
        {
          angle: pattern.angle,
          light: pattern.exact,
          name: t("wire"),
          color: COLORS.series[0],
          width: 2,
        },
      ]}
    />
  );
}

/** Light sent in each direction, laid out like the map: z to the right, x up. */
export function PolarPlot({
  id,
  curves,
  target,
}: {
  id: string;
  /** Angles are from the z axis, in radians. */
  curves: { angle: number[]; light: number[]; name: string; color: string; width: number }[];
  /** A direction to point at, in degrees. */
  target?: number;
}) {
  const t = useTranslations("sims.radiation");
  const [log, setLog] = useState(false);
  const radius = (light: number[]) => (log ? light.map(logarithmic) : light);
  const line = (r: number[], angles: number[], look: { color: string; width: number; dash?: "dash" }) => ({
    r,
    theta: angles,
    type: "scatterpolar" as const,
    mode: "lines" as const,
    line: look,
    hoverinfo: "skip" as const,
  });
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 px-2 pb-1 text-xs">
        <span className="text-muted">{t("scale")}</span>
        <Toggle pressed={!log} onClick={() => setLog(false)}>
          {t("linear")}
        </Toggle>
        <Toggle pressed={log} onClick={() => setLog(true)}>
          {t("log")}
        </Toggle>
        {log && <span className="text-muted">{t("circles")}</span>}
      </div>
      {curves.length > 1 && (
        <PlotLegend
          items={curves.map(({ name, color, width }) => ({
            name,
            style: `${width}px solid ${color}`,
          }))}
        />
      )}
      <Plot
        data={[
          ...curves.map(({ angle, light, color, width }) =>
            line(
              radius(light),
              angle.map((v) => (v * 180) / Math.PI),
              { color, width },
            ),
          ),
          ...(target === undefined
            ? []
            : [line([0, 1], [target, target], { color: DARK, width: 2, dash: "dash" })]),
        ]}
        layout={baseLayout(id, 280, {
          margin: { t: 24, r: 40, b: 24, l: 40 },
          showlegend: false,
          polar: {
            sector: [-90, 90],
            bgcolor: "rgba(0,0,0,0)",
            radialaxis: axis(undefined, {
              range: [0, 1.01],
              tickvals: log ? [0.25, 0.5, 0.75, 1] : [0.5, 1],
              showticklabels: false,
            }),
            angularaxis: axis(undefined, {
              tickvals: [-90, -60, -30, 0, 30, 60, 90],
              ticktext: ["−90°", "−60°", "−30°", "z", "30°", "60°", "90°"],
            }),
          },
        })}
        config={PLOT_CONFIG}
        useResizeHandler
        style={{ width: "100%", height: 280 }}
      />
    </>
  );
}
