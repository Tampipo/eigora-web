"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import type { ComplexSchema, LoopRequest, LoopResponse } from "@/lib/api/schemas";
import { useFixed } from "@/lib/use-fixed";
import { useLoop, useRadiation } from "@/lib/use-em";
import { Challenge, useChallenge } from "./Challenge";
import { Phasors, useClock } from "./Phasors";
import { CLOSE, FULL, Readouts, useFieldMap } from "./Radiation";
import { WaveFigure, WaveMap } from "./WaveFigure";

// A loop in the field of a dipole: the flux of B through it against the
// circulations of A and E around it, each computed on its own by the API.

/** Pulsation for a wavelength and a speed of light of 1. */
const OMEGA = 2 * Math.PI;
const FLUX = "\\omega\\,\\Phi_B";
const AROUND_A = "\\omega\\oint \\vec A\\cdot d\\vec\\ell";
const AROUND_E = "\\oint \\vec E\\cdot d\\vec\\ell";

const times = (k: number, { re, im }: ComplexSchema) => ({ re: k * re, im: k * im });
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

export function LoopFields({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims.loop");
  const { data, error } = useRadiation(CLOSE);
  const map = useFieldMap(data, "magnetic");
  const [centre, setCentre] = useState({ x: 0, z: 4 });
  const [width, setWidth] = useState(0.4);
  const [height, setHeight] = useState(1);
  const { tick, onFrame } = useClock();
  // The whole loop stays on the map, and away from the source.
  const loop = useMemo(
    () => ({
      x: clamp(centre.x, height / 2 - CLOSE.half_width, CLOSE.half_width - height / 2),
      z: clamp(centre.z, width / 2 + 0.1, CLOSE.depth - width / 2),
      width,
      height,
    }),
    [centre, width, height],
  );
  const values = useLoop(loop);

  return (
    <WaveFigure
      id="loop-fields"
      {...map}
      error={error ?? values.error}
      full={FULL}
      wire={0}
      loop={loop}
      onPoint={setCentre}
      onFrame={onFrame}
      label={t("canvas", { x: fx(loop.x, 1), z: fx(loop.z, 1) })}
      caption={caption}
      controls={
        <>
          <WidthSlider value={width} onChange={setWidth} />
          <Slider
            label={t("height")}
            value={height}
            onChange={setHeight}
            min={0.1}
            max={2.5}
            step={0.05}
            unit="λ"
          />
          {values.data && <Amplitudes values={values.data} />}
        </>
      }
    >
      {values.data && <Traces values={values.data} tick={tick} />}
    </WaveFigure>
  );
}

function WidthSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const t = useTranslations("sims.loop");
  return (
    <Slider
      label={t("width")}
      value={value}
      onChange={onChange}
      min={0.1}
      max={2.5}
      step={0.05}
      unit="λ"
    />
  );
}

function Amplitudes({ values: { flux, potential, electric } }: { values: LoopResponse }) {
  const fx = useFixed();
  const t = useTranslations("sims.loop");
  const amplitude = (k: number, v: ComplexSchema) => fx(k * Math.hypot(v.re, v.im), 3);
  return (
    <Readouts
      title={t("amplitudes")}
      rows={[
        [<Tex key="b">{FLUX}</Tex>, amplitude(OMEGA, flux)],
        [<Tex key="a">{AROUND_A}</Tex>, amplitude(OMEGA, potential)],
        [<Tex key="e">{AROUND_E}</Tex>, amplitude(1, electric)],
      ]}
    />
  );
}

function Traces({
  values: { flux, potential, electric },
  tick,
}: {
  values: LoopResponse;
  tick: ReturnType<typeof useClock>["tick"];
}) {
  return (
    <Phasors
      apart
      tick={tick}
      full={1.1 * Math.hypot(electric.re, electric.im) || 1}
      waves={[
        { ...times(OMEGA, flux), name: <Tex>{FLUX}</Tex>, under: true },
        { ...times(OMEGA, potential), name: <Tex>{AROUND_A}</Tex> },
      ]}
      total={{ ...electric, name: <Tex>{AROUND_E}</Tex> }}
    />
  );
}

// Widths where the circulation of E goes through a maximum, then vanishes, for
// a loop far enough from the source for the wave to be nearly plane.
const LEVELS = [
  { id: "most", best: 0.5, margin: 0.05 },
  { id: "none", best: 1, margin: 0.05 },
  { id: "again", best: 2, margin: 0.1, blind: true },
] as const;
const FIXED: Omit<LoopRequest, "width"> = { x: 0, z: 5, height: 1 };
const START = 0.2;

export function LoopChallenge() {
  const fx = useFixed();
  const t = useTranslations("sims.loop");
  const game = useChallenge(LEVELS.length);
  const [width, setWidth] = useState(START);
  const level = LEVELS[game.level];
  const loop = useMemo(() => ({ ...FIXED, width }), [width]);
  const { data, error } = useRadiation(CLOSE);
  const map = useFieldMap(data, "magnetic");
  const values = useLoop(loop);
  const { tick, onFrame } = useClock();
  const hidden = "blind" in level && game.verdicts === null;

  const move = (v: number) => {
    setWidth(v);
    game.clear();
  };
  const check = () =>
    game.judge([
      {
        name: t("challenge.name", { width: fx(width, 2) }),
        ok: Math.abs(width - level.best) < level.margin + 0.001,
        hint: t(`challenge.${level.id}.hint`),
      },
    ]);

  return (
    <Challenge
      title={t("challenge.title")}
      intro={t(`challenge.${level.id}.intro`)}
      done={t("challenge.done")}
      game={game}
      onCheck={check}
      onShow={() => move(level.best)}
      onNext={() => {
        game.next();
        setWidth(START);
      }}
      controls={
        <>
          <WidthSlider value={width} onChange={move} />
          {!hidden && values.data && <Amplitudes values={values.data} />}
        </>
      }
    >
      <WaveMap
        data={map.data}
        error={error ?? values.error}
        full={FULL}
        wire={0}
        loop={loop}
        onFrame={onFrame}
        label={t("canvas", { x: FIXED.x, z: FIXED.z })}
      />
      <div className="border-t border-border p-2">
        {hidden ? (
          <p className="p-6 text-center text-sm text-muted">{t("challenge.hidden")}</p>
        ) : (
          values.data && <Traces values={values.data} tick={tick} />
        )}
      </div>
    </Challenge>
  );
}
