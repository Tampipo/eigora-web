"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import type { ElementSchema } from "@/lib/api/schemas";
import { usePolarisation } from "@/lib/use-em";
import { FigureFrame } from "./FigureFrame";
import { PolarisationScene } from "./PolarisationScene";
import { radians } from "./PlaneWaves";

// The figures of the page on polarisation: light made from two perpendicular
// oscillations, then light through polarisers.

const NONE: ElementSchema[] = [];

/** Two perpendicular oscillations, and the motion they make together. */
export function TwoOscillations({ caption }: { caption?: ReactNode }) {
  const t = useTranslations("sims.polarisation");
  const [x, setX] = useState(1);
  const [y, setY] = useState(0.6);
  const [delay, setDelay] = useState(0);
  const { data, error } = usePolarisation({ light: { x, y, delay: radians(delay) } });
  return (
    <FigureFrame
      id="two-oscillations"
      caption={caption}
      error={data ? error : null}
      controls={
        <>
          <Slider label={<Tex>{"E_x"}</Tex>} hint={t("alongX")} value={x} onChange={setX} min={0} max={1} step={0.05} />
          <Slider label={<Tex>{"E_y"}</Tex>} hint={t("alongY")} value={y} onChange={setY} min={0} max={1} step={0.05} />
          <Slider
            label={<Tex>{"\\delta"}</Tex>}
            hint={t("delay")}
            value={delay}
            onChange={setDelay}
            min={-180}
            max={180}
            step={5}
            unit="°"
          />
        </>
      }
    >
      <PolarisationScene stages={data?.stages} elements={NONE} error={error} />
    </FigureFrame>
  );
}

/** Light along x through two polarisers, and a third one that can be taken out. */
export function Polarisers({ caption }: { caption?: ReactNode }) {
  const t = useTranslations("sims.polarisation");
  const [middle, setMiddle] = useState(false);
  const [first, setFirst] = useState(45);
  const [last, setLast] = useState(90);
  const elements: ElementSchema[] = [
    ...(middle ? [{ kind: "polariser" as const, angle: radians(first) }] : []),
    { kind: "polariser", angle: radians(last) },
  ];
  const { data, error } = usePolarisation({ elements });
  return (
    <FigureFrame
      id="polarisers"
      caption={caption}
      error={data ? error : null}
      controls={
        <>
          <AngleSlider name="\beta" hint={t("last")} value={last} onChange={setLast} />
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={middle}
              onChange={(e) => setMiddle(e.target.checked)}
              className="accent-accent"
            />
            {t("addMiddle")}
          </label>
          <AngleSlider
            name="\alpha"
            hint={t("middle")}
            value={first}
            onChange={setFirst}
            disabled={!middle}
          />
        </>
      }
    >
      <PolarisationScene stages={data?.stages} elements={elements} error={error} />
    </FigureFrame>
  );
}

/** The axis of an element, in degrees from x towards y. */
export function AngleSlider({
  name,
  hint,
  value,
  onChange,
  disabled,
}: {
  name: string;
  hint: string;
  value: number;
  onChange: (degrees: number) => void;
  disabled?: boolean;
}) {
  return (
    <Slider
      label={<Tex>{name}</Tex>}
      hint={hint}
      value={value}
      onChange={onChange}
      min={-90}
      max={90}
      step={5}
      unit="°"
      disabled={disabled}
    />
  );
}
