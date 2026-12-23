"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import { useCrystal, useCrystalWaves, useStructure } from "@/lib/use-em";
import { share } from "./AntennaArray";
import { EwaldPlane, INCOMING } from "./EwaldPlane";
import { Percent } from "./FieldApproximations";
import { FigureFrame } from "./FigureFrame";
import { radians } from "./PlaneWaves";
import { Readouts } from "./Radiation";
import { Toggle, WaveFigure } from "./WaveFigure";

// A small crystal lit by a plane wave: a square of atoms, each of which sends a
// small wave. Lengths are in units of the side a of a cell, so that the atoms stay
// in place when the wavelength changes; the API takes them in wavelengths. Angles
// are in degrees here, from the z axis towards x.

/** What the map shows, in units of a. */
const REGION = { half_width: 6.25, half_depth: 10 };
const SIDE = 5;

/** The light that a crystal sends around it. */
export function LitCrystal({ caption }: { caption?: ReactNode }) {
  const t = useTranslations("sims.crystal");
  const [wavelength, setWavelength] = useState(0.8);
  const [incidence, setIncidence] = useState(0);
  const [side, setSide] = useState(SIDE);
  const { data, error } = useCrystal({
    side,
    centred: false,
    spacing: 1 / wavelength,
    incidence: radians(incidence),
    half_width: REGION.half_width / wavelength,
    half_depth: REGION.half_depth / wavelength,
  });
  const map = useMemo(() => {
    if (!data) return null;
    // Read from the answer: the slider may already be further.
    const cell = REGION.half_depth / data.z[data.z.length - 1];
    const scaled = (values: number[]) => values.map((v) => v * cell);
    return {
      data: { ...data, x: scaled(data.x), z: scaled(data.z) },
      sources: data.positions.map(({ x, z }) => ({ x: x * cell, z: z * cell })),
      // The beams get brighter with the number of atoms that they cross.
      full: 1.1 * cell * Math.sqrt(data.positions.length),
    };
  }, [data]);
  const directions = useMemo(
    () => [{ angle: radians(incidence), color: INCOMING, from: -9, to: -5.5 }],
    [incidence],
  );

  return (
    <WaveFigure
      id="lit-crystal"
      data={null}
      {...map}
      error={error}
      directions={directions}
      unit="a"
      start="intensity"
      label={t("canvas", { side, incidence })}
      caption={caption}
      controls={
        <>
          <WavelengthSlider value={wavelength} onChange={setWavelength} />
          <IncidenceSlider value={incidence} onChange={setIncidence} />
          <Slider
            label={<Tex>N</Tex>}
            hint={t("side")}
            value={side}
            onChange={setSide}
            min={1}
            max={7}
            step={1}
          />
        </>
      }
    />
  );
}

/** The circle of the directions that a wavelength allows, on the reciprocal lattice. */
export function EwaldCrystal({ caption }: { caption?: ReactNode }) {
  const t = useTranslations("sims.crystal");
  const [setting, setSetting] = useState({ wavelength: 0.8, incidence: 0, direction: 40 });
  const [centred, setCentred] = useState(false);
  const { wavelength, incidence, direction } = setting;
  const change = (part: Partial<EwaldSetting>) => setSetting((s) => ({ ...s, ...part }));
  const waves = useCrystalWaves({
    side: SIDE,
    centred,
    spacing: 1 / wavelength,
    incidence: radians(incidence),
    direction: radians(direction),
  });

  return (
    <FigureFrame
      id="ewald"
      caption={caption}
      error={waves.error}
      controls={
        <>
          <WavelengthSlider value={wavelength} onChange={(v) => change({ wavelength: v })} />
          <DirectionSlider value={direction} onChange={(v) => change({ direction: v })} />
          <IncidenceSlider value={incidence} onChange={(v) => change({ incidence: v })} />
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted">{t("cell")}</span>
            <Toggle pressed={!centred} onClick={() => setCentred(false)}>
              {t("simple")}
            </Toggle>
            <Toggle pressed={centred} onClick={() => setCentred(true)}>
              {t("centred")}
            </Toggle>
          </div>
          <Readouts
            rows={[
              [t("received"), <Percent key="s" value={waves.data ? share(waves.data) : undefined} />],
            ]}
          />
        </>
      }
    >
      <Ewald {...setting} centred={centred} onChange={change} />
    </FigureFrame>
  );
}

export interface EwaldSetting {
  /** In units of the side of a cell. */
  wavelength: number;
  incidence: number;
  direction: number;
}

/** The drawing alone, whose arrows can be dragged. */
export function Ewald({
  wavelength,
  incidence,
  direction,
  centred = false,
  target,
  onChange,
}: EwaldSetting & {
  centred?: boolean;
  target?: readonly [number, number];
  onChange: (part: Partial<EwaldSetting>) => void;
}) {
  const t = useTranslations("sims.crystal");
  const { data, error } = useStructure({ side: SIDE, centred, extent: 1 });
  const degrees = (angle: number) => Math.round((angle * 180) / Math.PI);
  if (error) return <p className="p-6 text-center text-sm text-red-400">{error.message}</p>;
  return (
    // On a phone, the margins leave room to scroll past a picture that catches the finger.
    <div className="aspect-square max-sm:px-8">
      {data && (
        <EwaldPlane
          data={data}
          radius={1 / wavelength}
          incidence={radians(incidence)}
          direction={radians(direction)}
          target={target}
          onIncidence={(angle) => onChange({ incidence: degrees(angle) })}
          onDirection={(angle) => onChange({ direction: degrees(angle) })}
          label={t("ewaldCanvas", { incidence, direction })}
        />
      )}
    </div>
  );
}

interface Setting {
  value: number;
  onChange: (value: number) => void;
}

const ANGLES = { min: -180, max: 180, step: 1, unit: "°" };

export function DirectionSlider(props: Setting) {
  const t = useTranslations("sims.crystal");
  return (
    <Slider label={<Tex>{"\\theta_d"}</Tex>} hint={t("direction")} {...ANGLES} {...props} />
  );
}

export function IncidenceSlider(props: Setting) {
  const t = useTranslations("sims.crystal");
  return (
    <Slider label={<Tex>{"\\theta_i"}</Tex>} hint={t("incidence")} {...ANGLES} {...props} />
  );
}

export function WavelengthSlider(props: Setting) {
  const t = useTranslations("sims.crystal");
  return (
    <Slider
      label={<Tex>{"\\lambda"}</Tex>}
      hint={t("wavelength")}
      {...props}
      min={0.5}
      max={2.5}
      step={0.01}
      unit="a"
    />
  );
}
