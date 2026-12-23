"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from "react";
import { useTranslations } from "next-intl";

import { COLORS } from "./plot-theme";
import { PlotLegend } from "./PlotLegend";

// The field at one point: an arrow that turns, and its height drawn against
// time. The complex amplitudes come from the API. The real axis points up, so
// that the height of the arrow is the field at that instant.

export interface Phasor {
  /** Not needed in a chain. */
  name?: ReactNode;
  re: number;
  im: number;
  /** Drawn wide and pale, for a line that another one should cover. */
  under?: boolean;
}

type Tick = (phase: number) => void;

const [W, T1] = [520, 505];
/** Arrows of a chain are short: give them a larger dial. */
const LARGE = 12;
const PERIODS = 2;
export const WAVE_LINES = [COLORS.series[2], COLORS.series[3]];
const TOTAL = COLORS.reference;
const PALE = "rgba(232,235,242,0.4)";
const lineOf = ({ under }: Phasor, n: number) => (under ? PALE : WAVE_LINES[n]);

/** What links the arrows to the animated map: give `onFrame` to the map. */
export function useClock() {
  const tick = useRef<Tick>(() => {});
  const onFrame = useCallback<Tick>((phase) => tick.current(phase), []);
  return { tick, onFrame };
}

export function Phasors({
  waves,
  total,
  full,
  tick,
  apart,
  chain,
}: {
  /** The waves added at this point, drawn tip to tail. */
  waves: Phasor[];
  total: Phasor;
  /** Amplitude that fills the dial. */
  full: number;
  tick: RefObject<Tick>;
  /** Quantities to compare, not to add: every arrow starts from the centre. */
  apart?: boolean;
  /**
   * Many waves of the same kind: the colour changes every `every` arrows, the
   * legend names them all at once, and only their sum is drawn against time.
   */
  chain?: { every: number; name: ReactNode };
}) {
  const t = useTranslations("sims.phasors");
  const dial = useRef<SVGGElement | null>(null);
  const dot = useRef<SVGCircleElement | null>(null);
  const link = useRef<SVGLineElement | null>(null);
  const last = useRef(0);
  const RADIUS = waves.length > LARGE ? 112 : 72;
  const [CX, CY] = [RADIUS + 13, RADIUS + 13];
  const [T0, H] = [CX + RADIUS + 48, 2 * CY];
  const scale = RADIUS / full;
  const { re, im } = total;

  useEffect(() => {
    // Moves what turns by hand: a React render per picture would be wasteful.
    const move: Tick = (phase) => {
      last.current = phase;
      const [c, s] = [Math.cos(2 * Math.PI * phase), Math.sin(2 * Math.PI * phase)];
      const y = String(CY - scale * (re * c + im * s));
      const at = String(T0 + (phase / PERIODS) * (T1 - T0));
      dial.current?.setAttribute("transform", `rotate(${360 * phase} ${CX} ${CY})`);
      dot.current?.setAttribute("cx", at);
      dot.current?.setAttribute("cy", y);
      link.current?.setAttribute("x1", String(CX - scale * (im * c - re * s)));
      link.current?.setAttribute("x2", at);
      link.current?.setAttribute("y1", y);
      link.current?.setAttribute("y2", y);
    };
    tick.current = move;
    move(last.current);
  }, [tick, scale, re, im, CX, CY, T0]);

  const trace = (p: Phasor) =>
    Array.from({ length: 121 }, (_, n) => {
      const angle = (2 * Math.PI * PERIODS * n) / 120;
      const value = p.re * Math.cos(angle) + p.im * Math.sin(angle);
      return `${(T0 + ((T1 - T0) * n) / 120).toFixed(1)},${(CY - scale * value).toFixed(1)}`;
    }).join(" ");
  const place = ({ re, im }: { re: number; im: number }) =>
    [CX - scale * im, CY - scale * re] as const;

  const starts = waves.map((_, n) =>
    waves.slice(0, apart ? 0 : n).reduce((sum, w) => ({ re: sum.re + w.re, im: sum.im + w.im }), {
      re: 0,
      im: 0,
    }),
  );

  return (
    <div>
      <PlotLegend
        items={[
          ...(chain ? [{ name: chain.name, re: 0, im: 0 } as Phasor] : waves).map((w, n) => ({
            name: w.name,
            style: `${w.under ? 6 : 2}px solid ${lineOf(w, n)}`,
          })),
          { name: total.name, style: `3px solid ${TOTAL}` },
        ]}
      />
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("label")} className="w-full">
        <circle cx={CX} cy={CY} r={RADIUS} fill="none" stroke={COLORS.grid} />
        <line x1={CX} x2={CX} y1={CY - RADIUS} y2={CY + RADIUS} stroke={COLORS.grid} />
        <line x1={CX - RADIUS} x2={T1} y1={CY} y2={CY} stroke={COLORS.axis} />
        <line x1={T0} x2={T0} y1={CY - RADIUS} y2={CY + RADIUS} stroke={COLORS.axis} />
        {!apart && (
          <text x={T0 - 6} y={CY - RADIUS + 8} fontSize={11} fill={COLORS.muted} textAnchor="end">
            E(t)
          </text>
        )}
        <text x={T1} y={H - 4} fontSize={11} fill={COLORS.muted} textAnchor="end">
          {t("time", { count: PERIODS })}
        </text>
        {(chain ? [] : waves).map((w, n) => (
          <polyline
            key={n}
            points={trace(w)}
            fill="none"
            stroke={lineOf(w, n)}
            strokeWidth={w.under ? 6 : 1.4}
          />
        ))}
        <polyline points={trace(total)} fill="none" stroke={TOTAL} strokeWidth={2.4} />
        <line ref={link} stroke={COLORS.faint} strokeDasharray="4 4" />
        <g ref={dial}>
          {waves.map((w, n) => (
            <Arrow
              key={n}
              from={place(starts[n])}
              to={place({ re: starts[n].re + w.re, im: starts[n].im + w.im })}
              color={chain ? WAVE_LINES[Math.floor(n / chain.every) % 2] : lineOf(w, n)}
              width={w.under ? 6 : 2}
            />
          ))}
          <Arrow from={[CX, CY]} to={place(total)} color={TOTAL} width={3} />
        </g>
        <circle ref={dot} r={4.5} fill={TOTAL} />
      </svg>
    </div>
  );
}

function Arrow({
  from: [x1, y1],
  to: [x2, y2],
  color,
  width,
}: {
  from: readonly [number, number];
  to: readonly [number, number];
  color: string;
  width: number;
}) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  // Too short for a head: many of these, tip to tail, still draw a line.
  if (length < 4) return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} />;
  const head = Math.min(9, length / 2);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const [bx, by] = [x2 - head * ux, y2 - head * uy];
  const wing = head / 2.4;
  return (
    <>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} />
      <polygon
        points={`${x2},${y2} ${bx - wing * uy},${by + wing * ux} ${bx + wing * uy},${by - wing * ux}`}
        fill={color}
      />
    </>
  );
}
