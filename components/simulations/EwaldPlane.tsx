"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useEffect, useMemo, useRef, type PointerEvent } from "react";

import type { StructureResponse } from "@/lib/api/schemas";
import { COLORS } from "./plot-theme";
import { LIGHT_COLOURS } from "./WaveFigure";

// Reciprocal space, laid out like the map: z to the right, x up, in units of
// 2 pi / a. The API sends the light received for every q = k_d - k_i once; the
// circle of the directions allowed by the wavelength is then read from it.

export const INCOMING = COLORS.series[1];
export const RECEIVED = COLORS.series[2];

type Point = readonly [x: number, z: number];
const along = (angle: number, length: number): Point => [
  length * Math.sin(angle),
  length * Math.cos(angle),
];

/** Pixels per unit of the drawing, so that widths and letters are in pixels. */
const UNIT = 50;

/** The light received for one q, 1 when all the atoms are in phase. */
export function intensityAt({ q, intensity }: StructureResponse, [x, z]: Point) {
  const at = (v: number) => Math.round((v - q[0]) / (q[1] - q[0]));
  return intensity[at(x)]?.[at(z)] ?? 0;
}

/** q = k_d - k_i, in units of 2 pi / a, for a cell of side `spacing` wavelengths. */
export const transfer = (spacing: number, incidence: number, direction: number): Point => {
  const [i, d] = [along(incidence, spacing), along(direction, spacing)];
  return [d[0] - i[0], d[1] - i[1]];
};

export function EwaldPlane({
  data,
  spacing,
  incidence,
  direction,
  target,
  onIncidence,
  onDirection,
  label,
}: {
  data: StructureResponse;
  /** Side of a cell in wavelengths: the radius of the circle here. */
  spacing: number;
  incidence: number;
  direction: number;
  /** A spot to reach, circled. */
  target?: Point;
  onIncidence: (angle: number) => void;
  onDirection: (angle: number) => void;
  label: string;
}) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const held = useRef<"incidence" | "direction" | null>(null);
  const extent = data.q[data.q.length - 1];

  // The API sends squares of amplitudes: their root shows the weak light too.
  useEffect(() => {
    const n = data.q.length;
    const image = new ImageData(n, n);
    const pixels = new Uint32Array(image.data.buffer);
    data.intensity.forEach((row, i) =>
      row.forEach((v, j) => {
        pixels[(n - 1 - i) * n + j] =
          LIGHT_COLOURS[Math.round(Math.sqrt(Math.min(1, v)) * (LIGHT_COLOURS.length - 1))];
      }),
    );
    canvas.current?.getContext("2d")?.putImageData(image, 0, 0);
  }, [data]);

  const centre = along(incidence, -spacing);
  const q = transfer(spacing, incidence, direction);

  // The circle shines where it meets a spot.
  const shining = useMemo(() => {
    const steps = 360;
    return Array.from({ length: steps }, (_, n) => (2 * Math.PI * n) / steps)
      .map((angle) => ({ angle, light: intensityAt(data, transfer(spacing, incidence, angle)) }))
      .filter(({ light }) => light > 0.08);
  }, [data, spacing, incidence]);

  const place = ([x, z]: Point) => [z * UNIT, -x * UNIT] as const;
  const drag = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = extent * (1 - (2 * (e.clientY - box.top)) / box.height);
    const z = extent * ((2 * (e.clientX - box.left)) / box.width - 1);
    if (e.type === "pointerdown") {
      e.currentTarget.setPointerCapture(e.pointerId);
      const near = Math.hypot(x - centre[0], z - centre[1]) < Math.min(0.45, 0.6 * spacing);
      held.current = near ? "incidence" : "direction";
    } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (held.current === "incidence") onIncidence(Math.atan2(-x, -z));
    else onDirection(Math.atan2(x - centre[0], z - centre[1]));
  };

  const [cx, cy] = place(centre);
  const side = 2 * extent * UNIT;
  const whole = Math.floor(extent);
  const integers = Array.from({ length: 2 * whole + 1 }, (_, n) => n - whole);

  return (
    <div className="relative aspect-square overflow-hidden">
      <canvas
        ref={canvas}
        width={data.q.length}
        height={data.q.length}
        className="absolute inset-0 h-full w-full"
      />
      <svg
        viewBox={`${-side / 2} ${-side / 2} ${side} ${side}`}
        role="img"
        aria-label={label}
        onPointerDown={drag}
        onPointerMove={drag}
        className="absolute inset-0 h-full w-full cursor-move touch-none"
      >
        {integers.flatMap((m) =>
          integers.map((n) => (
            <circle
              key={`${m} ${n}`}
              cx={n * UNIT}
              cy={-m * UNIT}
              r={2}
              fill={m === 0 && n === 0 ? COLORS.reference : COLORS.faint}
            />
          )),
        )}
        <circle cx={cx} cy={cy} r={spacing * UNIT} fill="none" stroke={COLORS.muted} strokeWidth={1.5} />
        <Name at={[side / 2 - 14, -10]} index="z" />
        <Name at={[12, 16 - side / 2]} index="x" />
        <text x={9} y={17} fontSize={13} {...HALO}>
          G = 0
        </text>
        {shining.map(({ angle, light }) => {
          const [x, y] = place(along(angle, spacing));
          return (
            <circle key={angle} cx={cx + x} cy={cy + y} r={2 + 4 * light} fill={RECEIVED} opacity={0.35 + 0.65 * light} />
          );
        })}
        {target && (
          <circle
            cx={target[1] * UNIT}
            cy={-target[0] * UNIT}
            r={13}
            fill="none"
            stroke={COLORS.accent}
            strokeWidth={2.5}
          />
        )}
        <Vector from={[0, 0]} to={place(q)} color={COLORS.reference} name="q" dashed />
        <Vector from={[cx, cy]} to={[0, 0]} color={INCOMING} name="k" index="i" />
        <Vector from={[cx, cy]} to={place(q)} color={RECEIVED} name="k" index="d" />
        <circle cx={cx} cy={cy} r={7} fill={COLORS.reference} stroke={EDGE} strokeWidth={2} />
        <circle
          cx={place(q)[0]}
          cy={place(q)[1]}
          r={9}
          fill="none"
          stroke={RECEIVED}
          strokeWidth={2.5}
        />
      </svg>
    </div>
  );
}

const EDGE = "rgba(13,16,24,0.85)";
const HALO = {
  fill: COLORS.reference,
  stroke: EDGE,
  strokeWidth: 4,
  paintOrder: "stroke",
  fontFamily: "serif",
} as const;

/** Name of an axis. */
function Name({ at: [x, y], index }: { at: readonly [number, number]; index: string }) {
  return (
    <text x={x} y={y} fontSize={16} fontStyle="italic" textAnchor="middle" {...HALO}>
      q
      <tspan fontSize={11} dy={4}>
        {index}
      </tspan>
    </text>
  );
}

function Vector({
  from: [x1, y1],
  to: [x2, y2],
  color,
  name,
  index,
  dashed,
}: {
  from: readonly [number, number];
  to: readonly [number, number];
  color: string;
  name: string;
  index?: string;
  dashed?: boolean;
}) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 6) return null;
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const head = Math.min(11, length / 2);
  const [bx, by] = [x2 - head * ux, y2 - head * uy];
  const wing = head / 2.4;
  const line = { x1, y1, x2: bx, y2: by };
  return (
    <>
      <line {...line} stroke={EDGE} strokeWidth={6} />
      <line {...line} stroke={color} strokeWidth={2.5} strokeDasharray={dashed ? "5 4" : undefined} />
      <polygon
        points={`${x2},${y2} ${bx - wing * uy},${by + wing * ux} ${bx + wing * uy},${by - wing * ux}`}
        fill={color}
        stroke={EDGE}
        strokeWidth={0.8}
      />
      {length > 34 && (
        <text
          x={(x1 + x2) / 2 - 13 * uy}
          y={(y1 + y2) / 2 + 13 * ux}
          {...HALO}
          fill={color}
          fontSize={17}
          fontStyle="italic"
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {name}
          {index && (
            <tspan fontSize={12} dy={5}>
              {index}
            </tspan>
          )}
        </text>
      )}
    </>
  );
}
