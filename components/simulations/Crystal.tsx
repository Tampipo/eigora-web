"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import { useCrystal, useCrystalWaves, useStructure } from "@/lib/use-em";
import { useFixed } from "@/lib/use-fixed";
import { WaveChain, share } from "./AntennaArray";
import { EwaldPlane, INCOMING, RECEIVED, transfer } from "./EwaldPlane";
import { Percent } from "./FieldApproximations";
import { FigureFrame } from "./FigureFrame";
import { useClock } from "./Phasors";
import { radians } from "./PlaneWaves";
import { Readouts } from "./Radiation";
import { Toggle, WaveFigure, WaveMap, type Direction } from "./WaveFigure";

// A small crystal lit by a plane wave: a square of atoms, each of which sends a
// small wave. The map shows their light only, without the incoming wave. Angles
// are in degrees here, from the z axis towards x.

const WIDE = { half_width: 9.375, half_depth: 15 };
export const SQUARE = { half_width: 15, half_depth: 15 };
/** Reach of the picture of reciprocal space, in units of 2 pi / a. */
export const EXTENT = 3.4;

export interface Lit {
  side: number;
  spacing: number;
  centred: boolean;
  incidence: number;
}

/** Everything drawn on the map of a crystal, for a direction the reader looks at. */
export function useLitCrystal(lit: Lit, direction: number, region: typeof WIDE) {
  const crystal = { ...lit, incidence: radians(lit.incidence) };
  const map = useCrystal({ ...crystal, ...region });
  const waves = useCrystalWaves({ ...crystal, direction: radians(direction) });
  const reach = 0.93 * Math.min(region.half_width, region.half_depth);
  // Clear of the atoms, whichever way the crystal is seen.
  const clear = Math.min(0.55 * reach, 0.75 * lit.side * lit.spacing + 0.6);
  const directions = useMemo<Direction[]>(
    () => [
      { angle: radians(lit.incidence), color: INCOMING, from: -reach, to: -clear },
      { angle: radians(direction), color: RECEIVED, from: clear, to: reach },
    ],
    [lit.incidence, direction, reach, clear],
  );
  return {
    waves,
    error: map.error ?? waves.error,
    map: {
      data: map.data,
      sources: map.data?.positions,
      directions,
      // The beams get brighter with the number of atoms that they cross.
      full: 0.4 * lit.side * (lit.centred ? 1.5 : 1),
    },
  };
}

const degreesTo = ({ x, z }: { x: number; z: number }) =>
  Math.round((Math.atan2(x, z) * 180) / Math.PI);

/** The light of a crystal, and what its atoms send in a direction to choose. */
export function LitCrystal({ caption }: { caption?: ReactNode }) {
  const fx = useFixed();
  const t = useTranslations("sims.crystal");
  const [lit, setLit] = useState<Lit>({ side: 5, spacing: 1.2, centred: false, incidence: 0 });
  const [direction, setDirection] = useState(40);
  const { map, waves, error } = useLitCrystal(lit, direction, WIDE);
  const { tick, onFrame } = useClock();
  const change = (part: Partial<Lit>) => setLit((v) => ({ ...v, ...part }));

  return (
    <WaveFigure
      id="lit-crystal"
      {...map}
      error={error}
      onPoint={(p) => setDirection(degreesTo(p))}
      onFrame={onFrame}
      label={t("canvas", { side: lit.side, incidence: lit.incidence, direction })}
      caption={caption}
      controls={
        <>
          <DirectionSlider value={direction} onChange={setDirection} />
          <IncidenceSlider value={lit.incidence} onChange={(incidence) => change({ incidence })} />
          <CellSlider value={lit.spacing} onChange={(spacing) => change({ spacing })} />
          <SideSlider value={lit.side} onChange={(side) => change({ side })} />
          <Readouts
            rows={[
              [t("received"), <Percent key="s" value={waves.data ? share(waves.data) : undefined} />],
              [t("atoms"), fx(lit.side ** 2, 0)],
            ]}
          />
        </>
      }
    >
      {waves.data && (
        <WaveChain
          data={waves.data}
          every={lit.side}
          name={t("each")}
          total={t("sum")}
          tick={tick}
        />
      )}
    </WaveFigure>
  );
}

/** The same crystal next to its reciprocal lattice, with the vectors to move. */
export function EwaldCrystal({ caption }: { caption?: ReactNode }) {
  const t = useTranslations("sims.crystal");
  const [lit, setLit] = useState<Lit>({ side: 5, spacing: 1.2, centred: false, incidence: 0 });
  const [direction, setDirection] = useState(40);
  const change = (part: Partial<Lit>) => setLit((v) => ({ ...v, ...part }));
  const { tick, onFrame } = useClock();
  const { waves, error, picture } = useEwald(lit, direction, {
    onIncidence: (incidence) => change({ incidence }),
    onDirection: setDirection,
    onFrame,
  });

  return (
    <FigureFrame
      id="ewald"
      caption={caption}
      error={error}
      controls={
        <>
          <p className="text-xs leading-relaxed text-muted">{t("drag")}</p>
          <DirectionSlider value={direction} onChange={setDirection} />
          <IncidenceSlider value={lit.incidence} onChange={(incidence) => change({ incidence })} />
          <CellSlider value={lit.spacing} onChange={(spacing) => change({ spacing })} />
          <SideSlider value={lit.side} onChange={(side) => change({ side })} />
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted">{t("cell")}</span>
            <Toggle pressed={!lit.centred} onClick={() => change({ centred: false })}>
              {t("simple")}
            </Toggle>
            <Toggle pressed={lit.centred} onClick={() => change({ centred: true })}>
              {t("centred")}
            </Toggle>
          </div>
          <Transfer spacing={lit.spacing} incidence={lit.incidence} direction={direction}>
            {waves.data ? share(waves.data) : undefined}
          </Transfer>
        </>
      }
    >
      {picture}
      <div className="border-t border-border p-2">
        {waves.data && (
          <WaveChain
            data={waves.data}
            every={lit.side}
            name={t("each")}
            total={t("sum")}
            tick={tick}
          />
        )}
      </div>
    </FigureFrame>
  );
}

/** Reciprocal space and the map side by side, on the same directions. */
export function useEwald(
  lit: Lit,
  direction: number,
  {
    target,
    onIncidence,
    onDirection,
    onFrame,
  }: {
    target?: readonly [number, number];
    onIncidence: (degrees: number) => void;
    onDirection: (degrees: number) => void;
    onFrame?: (phase: number) => void;
  },
) {
  const t = useTranslations("sims.crystal");
  const structure = useStructure({ side: lit.side, centred: lit.centred, extent: EXTENT });
  const { map, waves, error } = useLitCrystal(lit, direction, SQUARE);
  const inDegrees = (set: (degrees: number) => void) => (angle: number) =>
    set(Math.round((angle * 180) / Math.PI));
  const label = t("canvas", { side: lit.side, incidence: lit.incidence, direction });

  return {
    waves,
    error: error ?? structure.error,
    picture: (
      // On a phone, the margins leave room to scroll past two pictures that catch the finger.
      <div className="grid grid-cols-1 max-sm:px-8 sm:grid-cols-2">
        <div className="min-w-0 border-b border-border sm:border-b-0 sm:border-r">
          <p className="border-b border-border px-4 py-2 text-xs leading-6 text-muted">
            {t("reciprocal")}
          </p>
          {structure.data && (
            <EwaldPlane
              data={structure.data}
              spacing={lit.spacing}
              incidence={radians(lit.incidence)}
              direction={radians(direction)}
              target={target}
              onIncidence={inDegrees(onIncidence)}
              onDirection={inDegrees(onDirection)}
              label={t("ewaldCanvas", { incidence: lit.incidence, direction })}
            />
          )}
        </div>
        <WaveMap
          {...map}
          square
          start="intensity"
          onPoint={(p) => onDirection(degreesTo(p))}
          onFrame={onFrame}
          label={label}
        />
      </div>
    ),
  };
}

/** Components of q, and the light received there. */
function Transfer({
  spacing,
  incidence,
  direction,
  children,
}: {
  spacing: number;
  incidence: number;
  direction: number;
  children?: number;
}) {
  const fx = useFixed();
  const t = useTranslations("sims.crystal");
  const [x, z] = transfer(spacing, radians(incidence), radians(direction));
  return (
    <Readouts
      rows={[
        [<Tex key="x">{"q_x\\,a/2\\pi"}</Tex>, fx(x, 2)],
        [<Tex key="z">{"q_z\\,a/2\\pi"}</Tex>, fx(z, 2)],
        [t("received"), <Percent key="s" value={children} />],
      ]}
    />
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

export function CellSlider(props: Setting) {
  const t = useTranslations("sims.crystal");
  return (
    <Slider label={<Tex>a</Tex>} hint={t("spacing")} {...props} min={0.3} max={1.6} step={0.01} unit="λ" />
  );
}

function SideSlider(props: Setting) {
  const t = useTranslations("sims.crystal");
  return <Slider label={<Tex>N</Tex>} hint={t("side")} {...props} min={1} max={7} step={1} />;
}
