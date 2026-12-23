"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Fragment, useMemo, useRef, type PointerEvent } from "react";

import type { StructureResponse } from "@/lib/api/schemas";
import { COLORS } from "./plot-theme";

// Reciprocal space, laid out like the map of the crystal: z to the right, x up, in
// units of 2 pi / a. The API sends the light received for every q = k_d - k_i once;
// the points that the circle lights are then read from it.

export const INCOMING = COLORS.series[1];
const RECEIVED = COLORS.series[2];

type Point = readonly [x: number, z: number];
const along = (angle: number, length: number): Point => [
  length * Math.sin(angle),
  length * Math.cos(angle),
];

/** Pixels per unit of the drawing, so that widths and letters are in pixels. */
const UNIT = 50;
/** Reach of the drawing: the largest circle fits, whichever way the light comes. */
const EXTENT = 4.4;
const WHOLE = Math.floor(EXTENT);
const INTEGERS = Array.from({ length: 2 * WHOLE + 1 }, (_, n) => n - WHOLE);

/** The light received for one q, 1 when all the atoms are in phase. */
function intensityAt({ q, intensity }: StructureResponse, [x, z]: Point) {
  // The API sends q from -1 to 1: it is the same every 2, even with a centred cell.
  const at = (v: number) => Math.round((v - 2 * Math.round(v / 2) - q[0]) / (q[1] - q[0]));
  return intensity[at(x)][at(z)];
}

/** q = k_d - k_i, in units of 2 pi / a, for vectors of length `radius` = a / wavelength. */
export const transfer = (radius: number, incidence: number, direction: number): Point => {
  const [i, d] = [along(incidence, radius), along(direction, radius)];
  return [d[0] - i[0], d[1] - i[1]];
};

export function EwaldPlane({
  data,
  radius,
  incidence,
  direction,
  target,
  onIncidence,
  onDirection,
  label,
}: {
  data: StructureResponse;
  /** Of the circle: side of a cell in wavelengths. */
  radius: number;
  incidence: number;
  direction: number;
  /** A point to reach, circled. */
  target?: Point;
  onIncidence: (angle: number) => void;
  onDirection: (angle: number) => void;
  label: string;
}) {
  const held = useRef<"incidence" | "direction" | null>(null);
  const centre = along(incidence, -radius);
  const q = transfer(radius, incidence, direction);

  /** The most light that the circle finds next to each point. */
  const lit = useMemo(() => {
    const most = new Map<string, number>();
    const steps = 720;
    for (let n = 0; n < steps; n++) {
      const at = transfer(radius, incidence, (2 * Math.PI * n) / steps);
      const key = at.map(Math.round).join();
      most.set(key, Math.max(most.get(key) ?? 0, intensityAt(data, at)));
    }
    return most;
  }, [data, radius, incidence]);

  const place = ([x, z]: Point) => [z * UNIT, -x * UNIT] as const;
  const drag = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = EXTENT * (1 - (2 * (e.clientY - box.top)) / box.height);
    const z = EXTENT * ((2 * (e.clientX - box.left)) / box.width - 1);
    if (e.type === "pointerdown") {
      e.currentTarget.setPointerCapture(e.pointerId);
      const near = Math.hypot(x - centre[0], z - centre[1]) < Math.min(0.45, 0.6 * radius);
      held.current = near ? "incidence" : "direction";
    } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (held.current === "incidence") onIncidence(Math.atan2(-x, -z));
    else onDirection(Math.atan2(x - centre[0], z - centre[1]));
  };

  const [cx, cy] = place(centre);
  const [qx, qy] = place(q);
  const side = 2 * EXTENT * UNIT;

  return (
    <svg
      viewBox={`${-side / 2} ${-side / 2} ${side} ${side}`}
      role="img"
      aria-label={label}
      onPointerDown={drag}
      onPointerMove={drag}
      className="h-full w-full cursor-move touch-none"
    >
      {INTEGERS.flatMap((m) =>
        INTEGERS.map((n) => {
          // With an atom at the centre of the cells, half of the points send nothing.
          if (intensityAt(data, [m, n]) < 0.5) return null;
          const light = lit.get(`${m},${n}`) ?? 0;
          const at = { cx: n * UNIT, cy: -m * UNIT };
          return (
            <Fragment key={`${m} ${n}`}>
              <circle {...at} r={2.5} fill={COLORS.muted} />
              {light > 0.1 && <circle {...at} r={3 + 4 * light} fill={RECEIVED} opacity={light} />}
            </Fragment>
          );
        }),
      )}
      <circle
        cx={cx}
        cy={cy}
        r={radius * UNIT}
        fill="none"
        stroke={COLORS.reference}
        strokeWidth={1.5}
        strokeDasharray="5 4"
      />
      <text x={10} y={18} fontSize={13} {...HALO}>
        G = 0
      </text>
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
      <Vector from={[0, 0]} to={[qx, qy]} color={COLORS.reference} name="q" dashed />
      <Vector from={[cx, cy]} to={[0, 0]} color={INCOMING} name="k" index="i" />
      <Vector from={[cx, cy]} to={[qx, qy]} color={RECEIVED} name="k" index="d" />
      <circle cx={cx} cy={cy} r={5} fill={COLORS.reference} />
    </svg>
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
