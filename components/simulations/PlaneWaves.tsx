"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import type { WaveSchema } from "@/lib/api/schemas";
import { useFixed } from "@/lib/use-fixed";
import { useWaves } from "@/lib/use-em";
import { COLORS } from "./plot-theme";
import { Phasors, WAVE_LINES, useClock } from "./Phasors";
import { WaveFigure, fieldAt } from "./WaveFigure";

// One plane wave, or two that cross, and the field at a point the reader
// chooses. Lengths are in wavelengths, angles in degrees on the sliders.

/** The region shown by the figures of the page on light. */
export const REGION = { half_width: 5, depth: 16 };
/** Amplitude drawn with the brightest colour, and filling the dial. */
export const FULL = 2;

export const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function OneWave({ caption }: { caption?: ReactNode }) {
  const [angle, setAngle] = useState(20);
  const [amplitude, setAmplitude] = useState(1);
  const [phase, setPhase] = useState(0);
  return (
    <Crossing
      id="one-wave"
      waves={[{ angle: radians(angle), amplitude, phase: radians(phase) }]}
      caption={caption}
      controls={
        <>
          <AngleSlider value={angle} onChange={setAngle} min={-90} />
          <WaveSliders
            amplitude={amplitude}
            phase={phase}
            onAmplitude={setAmplitude}
            onPhase={setPhase}
          />
        </>
      }
    />
  );
}

export function TwoWaves({ caption }: { caption?: ReactNode }) {
  const [angle, setAngle] = useState(15);
  const [amplitude, setAmplitude] = useState(1);
  const [phase, setPhase] = useState(0);
  return (
    <Crossing
      id="two-waves"
      waves={[
        { angle: radians(angle) },
        { angle: -radians(angle), amplitude, phase: radians(phase) },
      ]}
      caption={caption}
      controls={
        <>
          <AngleSlider value={angle} onChange={setAngle} min={0} both />
          <WaveSliders
            index="2"
            amplitude={amplitude}
            phase={phase}
            onAmplitude={setAmplitude}
            onPhase={setPhase}
          />
        </>
      }
    />
  );
}

function Crossing({
  id,
  waves,
  caption,
  controls,
}: {
  id: string;
  waves: WaveSchema[];
  caption?: ReactNode;
  controls: ReactNode;
}) {
  const fx = useFixed();
  const t = useTranslations("sims.light");
  const [point, setPoint] = useState({ x: 0, z: 8 });
  const { tick, onFrame } = useClock();
  const total = useWaves({ ...REGION, waves });
  // Alone, to know what each one brings to the point.
  const first = useWaves({ ...REGION, waves: waves.slice(0, 1) });
  const second = useWaves({ ...REGION, waves: waves.slice(-1) });
  const alone = waves.length > 1 ? [first.data, second.data] : [];
  const parts = alone.flatMap((data) => (data ? [fieldAt(data, point)] : []));
  const sum = total.data && fieldAt(total.data, point);

  return (
    <WaveFigure
      id={id}
      data={total.data}
      error={total.error}
      full={FULL}
      probe={point}
      onPoint={setPoint}
      directions={waves.map(({ angle }, n) => ({
        angle,
        color: waves.length > 1 ? WAVE_LINES[n] : COLORS.reference,
        label: "θ",
      }))}
      onFrame={onFrame}
      label={t("canvas", { count: waves.length, x: fx(point.x, 1), z: fx(point.z, 1) })}
      caption={caption}
      controls={
        <>
          {controls}
          {sum && (
            <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t border-border pt-3 text-xs text-muted">
              <dt className="col-span-2">{t("intensityAt")}</dt>
              {parts.map((p, n) => (
                <Intensity key={n} name={t("alone", { n: n + 1 })} value={p.re ** 2 + p.im ** 2} />
              ))}
              <Intensity
                name={waves.length > 1 ? t("together") : t("wave")}
                value={sum.re ** 2 + sum.im ** 2}
              />
            </dl>
          )}
        </>
      }
    >
      {sum && (
        <Phasors
          tick={tick}
          full={FULL}
          waves={parts.map((p, n) => ({ ...p, name: t("alone", { n: n + 1 }) }))}
          total={{ ...sum, name: waves.length > 1 ? t("sum") : t("wave") }}
        />
      )}
    </WaveFigure>
  );
}

function Intensity({ name, value }: { name: string; value: number }) {
  const fx = useFixed();
  return (
    <>
      <dt>{name}</dt>
      <dd className="text-right font-mono tabular-nums text-foreground">{fx(value, 2)}</dd>
    </>
  );
}

function AngleSlider({
  value,
  onChange,
  min,
  both,
}: {
  value: number;
  onChange: (degrees: number) => void;
  min: number;
  /** The second wave comes from the opposite angle. */
  both?: boolean;
}) {
  const t = useTranslations("sims.light");
  return (
    <Slider
      label={<Tex>{both ? "\\pm\\theta" : "\\theta"}</Tex>}
      hint={both ? t("directions") : t("direction")}
      value={value}
      onChange={onChange}
      min={min}
      max={90}
      step={1}
      unit="°"
    />
  );
}

/** Amplitude, and phase in degrees, of the wave the reader controls. */
export function WaveSliders({
  index,
  amplitude,
  phase,
  onAmplitude,
  onPhase,
}: {
  index?: string;
  amplitude: number;
  phase: number;
  onAmplitude: (v: number) => void;
  onPhase: (v: number) => void;
}) {
  const t = useTranslations("sims.light");
  const mark = index ? `_${index}` : "";
  return (
    <>
      <Slider
        label={<Tex>{`A${mark}`}</Tex>}
        hint={t("amplitude")}
        value={amplitude}
        onChange={onAmplitude}
        min={0}
        max={1.5}
        step={0.05}
      />
      <Slider
        label={<Tex>{`\\varphi${mark}`}</Tex>}
        hint={t("phase")}
        value={phase}
        onChange={onPhase}
        min={-180}
        max={180}
        step={5}
        unit="°"
      />
    </>
  );
}
