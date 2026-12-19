"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Tex } from "@/components/ui/Tex";
import type { DiscreteEvolutionRequest } from "@/lib/api/schemas";
import { useDiscreteEvolution } from "@/lib/discrete-evolution";
import { useDecimal, useFixed, type Fixed } from "@/lib/use-fixed";

// Two states, one coupling. H = [[0, -Delta], [-Delta, 0]] in the {|L>, |R>}
// basis, index 0 being L. E_0 is set to zero, since a common diagonal shifts
// both levels together and only a global phase comes of it. Eigenvalues are
// then -Delta and +Delta, ascending, so the API's coefficients arrive as
// (c_S, c_A) in that order, the symmetric combination being the one tunneling
// pushes *down*.
//
// Delta is fixed rather than exposed. It is the only scale in the problem, so
// it sets the unit of time and nothing else: rescaling Delta rescales t by the
// same factor, and since the run spans one full recurrence 2*pi/Delta, every
// frame drawn is identical for any Delta. A control for it would relabel the
// clock and move not one pixel. Read t below in units of hbar/Delta.
const DELTA = 1;
const T_MAX = (2 * Math.PI) / DELTA;

const MS_PER_TIME_UNIT = 200;
const SPEED_STOPS = [0.25, 0.5, 1, 2] as const;

const RE_COLOR = "rgb(124 160 255)";
const IM_COLOR = "rgb(170 141 255)";
const LEFT_COLOR = "rgb(255 160 120)";
const RIGHT_COLOR = "rgb(124 160 255)";
const SYM_COLOR = "rgb(120 220 180)";
const ANTI_COLOR = "rgb(232 160 210)";
const ARROW_COLOR = "rgb(232 235 242)";
const GRID_COLOR = "rgb(35 41 54)";
const AXIS_COLOR = "rgb(52 60 77)";
const MUTED_COLOR = "rgb(143 152 169)";
const FAINT_COLOR = "rgb(99 108 126)";

const MONO = "var(--font-geist-mono), ui-monospace, monospace";
const TAU = 2 * Math.PI;

// psi(0) = |R>, the nitrogen definitely on one side. There is no control for
// this: the eigenstates are the only other preparations worth naming, and
// starting from one of those makes every curve on the figure a flat line, an
// eigenstate having nothing to do but collect a phase. The point of the module
// is the state that *does* move.
const INITIAL_STATE = { re: [0, 1] };

export interface AmmoniaInversionProps {
  nFrames?: number;
  caption?: ReactNode;
}

export function AmmoniaInversion({
  nFrames = 180,
  caption,
}: AmmoniaInversionProps) {
  // Fixed, so this resolves to one pair of requests for the life of the page:
  // fetched once, cached, never refetched. psi(t) returns to itself after
  // T_MAX, and the beat in P_R has half that period, so the run closes on a
  // whole number of both and loops without a seam.
  const base = useMemo(
    () => ({
      hamiltonian: { re: [[0, -DELTA], [-DELTA, 0]] },
      state: INITIAL_STATE,
      t_max: T_MAX,
      n_frames: nFrames,
    }),
    [nFrames],
  );

  // The API projects psi(t) onto one reference per run, and the two
  // configurations are two different references, so two runs. Both carry the
  // same coefficients (c_S, c_A) in the energy eigenbasis; only `overlap`
  // differs, giving <L|psi(t)> and <R|psi(t)> respectively. Nothing on this
  // figure is computed here: every amplitude below arrives from the solver.
  const reqL = useMemo<DiscreteEvolutionRequest>(
    () => ({ ...base, reference: { re: [1, 0] } }),
    [base],
  );
  const reqR = useMemo<DiscreteEvolutionRequest>(
    () => ({ ...base, reference: { re: [0, 1] } }),
    [base],
  );

  const t = useTranslations("sims");
  const fx = useFixed();
  const labels = useMemo<CanvasLabels>(
    () => ({
      left: t("ammonia.left"),
      right: t("ammonia.right"),
      configuration: t("ammonia.configuration"),
      energy: t("ammonia.energy"),
      constant: t("ammonia.constant"),
      fx,
    }),
    [t, fx],
  );
  const { data, dataKey, error, loading } = useDiscreteEvolution(reqL);
  const { data: data2, dataKey: dataKey2, error: error2 } =
    useDiscreteEvolution(reqR);

  // Both runs change together on every click, and they land in either order.
  // Their frame counts always match, so length is no help in telling a fresh
  // response from a leftover: only the key each one came back under says
  // whether the two halves describe the same state. Until both agree with what
  // was just asked for, the previous complete pair stays on screen.
  const pairKey = `${JSON.stringify(reqL)}|${JSON.stringify(reqR)}`;
  const paired =
    dataKey === JSON.stringify(reqL) && dataKey2 === JSON.stringify(reqR);
  const shown = useRef<Series | null>(null);

  const fresh = useMemo(() => {
    if (!paired || !data || !data2) return null;
    const n = data.times.length;
    if (n === 0 || data2.overlap?.re.length !== n) return null;

    const o1 = data.overlap;
    const o2 = data2.overlap;
    if (!o1 || !o2) return null;

    const out = {
      times: data.times,
      // The solver's own eigenvalues, not the E_0 -/+ Delta this figure assumed
      // when it built H. Everything downstream that names an energy or a
      // period reads them from here, so the labels state what came back
      // rather than what was asked for.
      energies: data.energies,
      // <L|psi(t)> and <R|psi(t)>: the state read in the configuration basis.
      aLre: Float64Array.from(o1.re),
      aLim: Float64Array.from(o1.im ?? new Array<number>(n).fill(0)),
      aRre: Float64Array.from(o2.re),
      aRim: Float64Array.from(o2.im ?? new Array<number>(n).fill(0)),
      // |c_S|^2 and |c_A|^2 straight off the eigenbasis coefficients, which
      // arrive ascending in energy: index 0 is E_0 - Delta, the symmetric state.
      pS: new Float64Array(n),
      pA: new Float64Array(n),
      pL: new Float64Array(n),
      pR: new Float64Array(n),
    };

    for (let t = 0; t < n; t++) {
      const { re, im } = data.coefficients[t];
      const symRe = re[0] ?? 0;
      const symIm = im?.[0] ?? 0;
      const antiRe = re[1] ?? 0;
      const antiIm = im?.[1] ?? 0;
      out.pS[t] = symRe * symRe + symIm * symIm;
      out.pA[t] = antiRe * antiRe + antiIm * antiIm;
      out.pL[t] = out.aLre[t] ** 2 + out.aLim[t] ** 2;
      out.pR[t] = out.aRre[t] ** 2 + out.aRim[t] ** 2;
    }
    return out;
  }, [paired, data, data2]);

  if (fresh) shown.current = fresh;
  const series = fresh ?? shown.current;

  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);

  // A click lands on a run of a different length whenever A moved with it, and
  // an index left over from the old run would point past the end of the new
  // one. Restarting is also the honest reading: it is a different experiment.
  useEffect(() => {
    setFrameIdx(0);
  }, [pairKey]);

  useEffect(() => {
    if (!series || !playing) return;
    const count = series.times.length;
    if (count < 2) return;
    const stepMs = (series.times[1] - series.times[0]) * MS_PER_TIME_UNIT;
    let last = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const advance = Math.floor(((now - last) * speed) / stepMs);
      if (advance > 0) {
        last = now;
        setFrameIdx((i) => (i + advance) % count);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [series, playing, speed]);

  const frame = series ? Math.min(frameIdx, series.times.length - 1) : 0;

  const stateRef = useRef<HTMLCanvasElement | null>(null);
  const probRef = useRef<HTMLCanvasElement | null>(null);

  const latest = useRef({ series, frame, labels });
  latest.current = { series, frame, labels };

  useEffect(() => {
    if (!series) return;
    drawState(stateRef.current, series, frame, labels);
    drawProbabilities(probRef.current, series, frame, labels);
  }, [series, frame, labels]);

  useEffect(() => {
    const s = stateRef.current;
    const p = probRef.current;
    if (!s || !p) return;
    const observer = new ResizeObserver(() => {
      sizeCanvas(s);
      sizeCanvas(p);
      const cur = latest.current;
      if (cur.series) {
        drawState(s, cur.series, cur.frame, cur.labels);
        drawProbabilities(p, cur.series, cur.frame, cur.labels);
      }
    });
    observer.observe(s);
    observer.observe(p);
    sizeCanvas(s);
    sizeCanvas(p);
    return () => observer.disconnect();
  }, []);

  const failure = error ?? error2;
  const lastFrame = Math.max(0, (series?.times.length ?? 0) - 1);
  const tNow = series?.times[frame] ?? 0;

  // Both read off the solver's eigenvalues rather than the Delta this figure
  // sent. The splitting is E_A - E_S, which is 2*Delta for the H above, and P_R
  // beats at that difference: one full flip and back takes 2*pi/gap.
  const gap = series ? series.energies[1] - series.energies[0] : 0;
  const flipPeriod = gap > 0 ? TAU / gap : 0;

  return (
    <figure className="not-prose my-10 overflow-hidden rounded-xl border border-border bg-surface/40 shadow-card">
      {/* Nothing to tune: psi(0) is fixed and Delta only names the clock. What is
          worth stating is the setup itself, so it reads as a caption rather
          than as a control panel with the knobs greyed out. */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-b border-border px-4 py-2.5 text-[11px] text-muted">
        <Tex className="normal-case">{`\\hat H = \\begin{pmatrix} 0 & -\\Delta \\\\ -\\Delta & 0 \\end{pmatrix}`}</Tex>
        <span className="text-border">·</span>
        <Tex className="normal-case">{`\\psi(0) = |R\\rangle`}</Tex>
        <span className="text-border">·</span>
        <span className="text-faint">
          {t.rich("ammonia.units", {
            t: () => <Tex className="normal-case">{`t`}</Tex>,
            unit: () => <Tex className="normal-case">{`\\hbar/\\Delta`}</Tex>,
          })}
        </span>
      </div>

      <div className="relative" style={{ height: 168 }}>
        <canvas
          ref={stateRef}
          className="block h-full w-full"
          aria-label={t("ammonia.stateCanvas")}
        />
        {!series && !failure && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted">
            <span className="inline-flex items-center gap-2">
              <Spinner /> {t("solving")}
            </span>
          </div>
        )}
        {failure && (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-red-400">
            {failure.message}
          </div>
        )}
      </div>

      <div className="relative border-t border-border" style={{ height: 208 }}>
        <canvas
          ref={probRef}
          className="block h-full w-full"
          aria-label={t("ammonia.probCanvas")}
        />
      </div>

      <div className="border-t border-border">
        <input
          type="range"
          min={0}
          max={lastFrame}
          step={1}
          value={frame}
          disabled={!series}
          onChange={(e) => {
            setPlaying(false);
            setFrameIdx(Number(e.target.value));
          }}
          className="ui-slider block w-full"
          aria-label={t("seek")}
          aria-valuetext={`t = ${fx(tNow, 2)}`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/40 px-4 py-2 text-xs text-muted">
        <div className="flex items-center gap-0.5">
          <IconButton onClick={() => setFrameIdx(0)} disabled={!series} label={t("jumpStart")}>
            ⏮
          </IconButton>
          <IconButton
            onClick={() => setPlaying((p) => !p)}
            disabled={!series}
            label={playing ? t("pause") : t("play")}
            primary
          >
            {playing ? "⏸" : "▶"}
          </IconButton>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
          <span>
            t = <span className="text-foreground">{fx(tNow, 2)}</span>
          </span>
          <span className="text-border">·</span>
          <span>
            {t("ammonia.gap")} <span className="text-foreground">{fx(gap, 2)}</span>
          </span>
          <span className="text-border">·</span>
          <span>
            {t("ammonia.flipPeriod")}{" "}
            <span className="text-foreground">{fx(flipPeriod, 2)}</span>
          </span>
          {loading && <Spinner />}
        </div>

        <SpeedControl value={speed} onChange={setSpeed} />
      </div>

      {caption && (
        <figcaption className="border-t border-border px-4 py-2 text-xs text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

// ── Data ────────────────────────────────────────────────────────────────────

interface Series {
  times: number[];
  /** Eigenvalues of H, ascending, exactly as the solver returned them. */
  energies: number[];
  aLre: Float64Array;
  aLim: Float64Array;
  aRre: Float64Array;
  aRim: Float64Array;
  pS: Float64Array;
  pA: Float64Array;
  pL: Float64Array;
  pR: Float64Array;
}

// ── Canvas ──────────────────────────────────────────────────────────────────

/** Text drawn on the canvases, in the reader's language. */
interface CanvasLabels {
  left: string;
  right: string;
  configuration: string;
  energy: string;
  constant: string;
  fx: Fixed;
}

function sizeCanvas(canvas: HTMLCanvasElement) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * The state itself: two complex numbers, nothing more.
 *
 * A two-level system has no wavefunction over space. psi(t) *is* the pair
 * (<L|psi>, <R|psi>), so it is drawn as the pair, L on the left. Each amplitude is an arrow
 * in its own complex plane, with the length of that arrow squared written
 * underneath as the probability of finding the nitrogen on that side. Watch
 * one arrow shorten as the other lengthens: that is the molecule flipping.
 */
function drawState(
  canvas: HTMLCanvasElement | null,
  s: Series,
  frame: number,
  labels: CanvasLabels,
) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const rect = canvas.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  const cells = [
    {
      re: s.aLre[frame],
      im: s.aLim[frame],
      p: s.pL[frame],
      label: "⟨L|ψ(t)⟩",
      sub: labels.left,
      color: LEFT_COLOR,
    },
    {
      re: s.aRre[frame],
      im: s.aRim[frame],
      p: s.pR[frame],
      label: "⟨R|ψ(t)⟩",
      sub: labels.right,
      color: RIGHT_COLOR,
    },
  ];

  const half = w / 2;
  cells.forEach((cell, i) => {
    const cx = half * (i + 0.5);
    const cy = h / 2 - 6;
    const radius = Math.min(h * 0.30, 46);

    ctx.font = `600 11px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillStyle = cell.color;
    ctx.fillText(cell.label, cx, 20);
    ctx.font = `10px ${MONO}`;
    ctx.fillStyle = FAINT_COLOR;
    ctx.fillText(cell.sub, cx, 34);

    // Unit circle: every amplitude of this normalised state lives inside it,
    // so the two arrows share one scale and can be compared directly.
    ctx.lineWidth = 1;
    ctx.strokeStyle = GRID_COLOR;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.stroke();

    const tipX = cx + cell.re * radius;
    const tipY = cy - cell.im * radius;

    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = RE_COLOR;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tipX, cy);
    ctx.stroke();
    ctx.strokeStyle = IM_COLOR;
    ctx.beginPath();
    ctx.moveTo(tipX, cy);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.setLineDash([]);

    drawArrow(ctx, cx, cy, tipX, tipY, cell.color);

    ctx.font = `600 11px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillStyle = MUTED_COLOR;
    ctx.fillText(`|·|² = ${labels.fx(cell.p, 3)}`, cx, h - 8);
  });

  ctx.strokeStyle = AXIS_COLOR;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(half, 10);
  ctx.lineTo(half, h - 22);
  ctx.stroke();
}

/**
 * The two questions, one above the other.
 *
 * Top, with the room: "which side is the nitrogen on". P_L and P_R trade
 * places at 2*Delta/hbar, the molecule inverting. That is the only thing on
 * this figure that moves, so it gets the time axis.
 *
 * Bottom, as a strip: "what energy would a measurement return". |c_S|^2 and
 * |c_A|^2 are constants of the motion, and plotting two flat lines against time
 * would spend half the figure saying nothing. They still earn their place,
 * because they change with the *preparation*: a half-and-half pair for |R>,
 * all-or-nothing for either eigenstate.
 */
function drawProbabilities(
  canvas: HTMLCanvasElement | null,
  s: Series,
  frame: number,
  labels: CanvasLabels,
) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const rect = canvas.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  const stripH = 62;
  const traceH = h - stripH;

  drawProbPanel(ctx, {
    y: 0,
    height: traceH,
    width: w,
    title: labels.configuration,
    fx: labels.fx,
    frame,
    times: s.times,
    curves: [
      { values: s.pL, color: LEFT_COLOR, name: { base: "P", sub: "L" } },
      { values: s.pR, color: RIGHT_COLOR, name: { base: "P", sub: "R" } },
    ],
  });

  ctx.strokeStyle = AXIS_COLOR;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, traceH);
  ctx.lineTo(w - 10, traceH);
  ctx.stroke();

  drawEnergyStrip(ctx, {
    y: traceH,
    width: w,
    pS: s.pS[frame],
    pA: s.pA[frame],
    energies: s.energies,
    labels,
  });
}

/**
 * |c_S|^2 and |c_A|^2 as two horizontal bars sharing one 0-to-1 track.
 *
 * Flat in time by construction, so they are stated rather than plotted, with
 * the energy of each level written alongside, the pair of numbers a photon
 * has to bridge.
 */
function drawEnergyStrip(
  ctx: CanvasRenderingContext2D,
  spec: {
    y: number;
    width: number;
    pS: number;
    pA: number;
    energies: number[];
    labels: CanvasLabels;
  },
) {
  const { y, width, energies, labels } = spec;
  const padL = 10;

  ctx.font = `600 10px ${MONO}`;
  ctx.textAlign = "left";
  ctx.fillStyle = MUTED_COLOR;
  ctx.fillText(labels.energy, padL, y + 14);
  ctx.font = `9px ${MONO}`;
  ctx.fillStyle = FAINT_COLOR;
  ctx.textAlign = "right";
  ctx.fillText(labels.constant, width - padL, y + 14);

  const rows = [
    {
      p: spec.pS,
      color: SYM_COLOR,
      name: { base: "|c", sub: "S", tail: "|²" },
      energy: `E = ${labels.fx(energies[0] ?? 0, 2)}`,
    },
    {
      p: spec.pA,
      color: ANTI_COLOR,
      name: { base: "|c", sub: "A", tail: "|²" },
      energy: `E = ${labels.fx(energies[1] ?? 0, 2)}`,
    },
  ];

  const labelW = 42;
  const energyW = 52;
  const trackX = padL + labelW;
  const trackW = Math.max(60, width - trackX - padL - energyW - 34);
  const rowH = 15;
  const top = y + 24;

  rows.forEach((row, i) => {
    const ry = top + i * (rowH + 4);

    ctx.font = `10px ${MONO}`;
    ctx.fillStyle = row.color;
    fillSubscripted(ctx, row.name, padL, ry + 11);

    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 1;
    ctx.strokeRect(trackX, ry, trackW, rowH);

    ctx.fillStyle = row.color;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(trackX, ry, row.p * trackW, rowH);
    ctx.globalAlpha = 1;

    ctx.font = `10px ${MONO}`;
    ctx.textAlign = "left";
    ctx.fillStyle = MUTED_COLOR;
    ctx.fillText(labels.fx(row.p, 2), trackX + trackW + 6, ry + 11);

    ctx.textAlign = "right";
    ctx.fillStyle = FAINT_COLOR;
    ctx.fillText(row.energy, width - padL, ry + 11);
  });
}

interface PanelSpec {
  y: number;
  height: number;
  width: number;
  title: string;
  frame: number;
  times: number[];
  curves: { values: Float64Array; color: string; name: Subscripted }[];
  fx: Fixed;
}

function drawProbPanel(ctx: CanvasRenderingContext2D, spec: PanelSpec) {
  const { y, height, width, frame, times, curves } = spec;
  const padL = 10;
  const barW = 46;
  const gap = 12;
  const padTop = 22;
  const padBottom = 16;
  const plotTop = y + padTop;
  const plotH = height - padTop - padBottom;

  ctx.font = `600 10px ${MONO}`;
  ctx.textAlign = "left";
  ctx.fillStyle = MUTED_COLOR;
  ctx.fillText(spec.title, padL, y + 14);

  // Current values as bars on the left, so the panel reads while paused.
  const barX = padL;
  curves.forEach((curve, i) => {
    const v = curve.values[frame];
    const x = barX + i * (barW / 2 + 4);
    const bw = barW / 2 - 4;
    const bh = Math.max(1, v * plotH);
    ctx.fillStyle = curve.color;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x, plotTop + plotH - bh, bw, bh);
    ctx.globalAlpha = 1;
    ctx.font = `9px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillStyle = FAINT_COLOR;
    ctx.fillText(spec.fx(v, 2), x + bw / 2, plotTop + plotH + 12);
  });

  // Frame for the bars: full height is probability 1.
  ctx.strokeStyle = GRID_COLOR;
  ctx.lineWidth = 1;
  ctx.strokeRect(barX - 1, plotTop, barW, plotH);

  const traceX = barX + barW + gap;
  const traceW = Math.max(40, width - traceX - padL - 34);

  // 0 and 1 guides: a flat line at 0.5 is only meaningful against them.
  ctx.strokeStyle = GRID_COLOR;
  for (const level of [0, 0.5, 1]) {
    const py = plotTop + plotH - level * plotH;
    ctx.setLineDash(level === 0.5 ? [2, 3] : []);
    ctx.beginPath();
    ctx.moveTo(traceX, py);
    ctx.lineTo(traceX + traceW, py);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  const atX = (i: number) => traceX + (i / (times.length - 1)) * traceW;
  const atY = (v: number) => plotTop + plotH - v * plotH;

  for (const curve of curves) {
    ctx.strokeStyle = curve.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < times.length; i++) {
      const px = atX(i);
      const py = atY(curve.values[i]);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  const playX = atX(frame);
  ctx.strokeStyle = AXIS_COLOR;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(playX, plotTop);
  ctx.lineTo(playX, plotTop + plotH);
  ctx.stroke();

  for (const curve of curves) {
    ctx.fillStyle = curve.color;
    ctx.beginPath();
    ctx.arc(playX, atY(curve.values[frame]), 2.5, 0, TAU);
    ctx.fill();

    // Name the curve at its own final height, so the two never collide.
    ctx.font = `9px ${MONO}`;
    fillSubscripted(
      ctx,
      curve.name,
      traceX + traceW + 4,
      atY(curve.values[times.length - 1]) + 3,
    );
  }
}

/** A canvas label with one subscript, such as P_L or |c_S|². */
interface Subscripted {
  base: string;
  sub: string;
  tail?: string;
}

/**
 * Draw a Subscripted label left-aligned at (x, y) in the current font.
 *
 * Unicode has no subscript capitals, so the subscript is drawn by hand: the
 * same font at four fifths of the size, dropped by a third of the line.
 */
function fillSubscripted(
  ctx: CanvasRenderingContext2D,
  label: Subscripted,
  x: number,
  y: number,
) {
  const font = ctx.font;
  const size = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 10);
  ctx.textAlign = "left";
  ctx.fillText(label.base, x, y);
  let cursor = x + ctx.measureText(label.base).width;
  ctx.font = font.replace(/\d+(?:\.\d+)?px/, `${Math.round(size * 0.8)}px`);
  ctx.fillText(label.sub, cursor, y + size * 0.3);
  cursor += ctx.measureText(label.sub).width;
  ctx.font = font;
  if (label.tail) ctx.fillText(label.tail, cursor, y);
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  const length = Math.hypot(x1 - x0, y1 - y0);
  if (length < 5) {
    // A vanished amplitude still deserves a mark, or the dial reads as broken.
    ctx.fillStyle = ARROW_COLOR;
    ctx.beginPath();
    ctx.arc(x0, y0, 2.5, 0, TAU);
    ctx.fill();
    return;
  }
  const ux = (x1 - x0) / length;
  const uy = (y1 - y0) / length;
  const head = 7;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - head * ux + 0.45 * head * uy, y1 - head * uy - 0.45 * head * ux);
  ctx.lineTo(x1 - head * ux - 0.45 * head * uy, y1 - head * uy + 0.45 * head * ux);
  ctx.closePath();
  ctx.fill();
}

// ── Chrome ──────────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <span
      aria-hidden
      className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-muted border-t-foreground"
    />
  );
}

function IconButton({
  children,
  onClick,
  disabled,
  label,
  primary,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  label: string;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={
        "inline-flex h-7 w-7 items-center justify-center rounded transition-colors " +
        (primary
          ? "text-foreground hover:bg-surface disabled:opacity-40"
          : "text-muted hover:bg-surface hover:text-foreground disabled:opacity-30")
      }
    >
      {children}
    </button>
  );
}

function SpeedControl({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const dec = useDecimal();
  return (
    <div className="flex items-center gap-0.5">
      {SPEED_STOPS.map((stop) => (
        <button
          key={stop}
          type="button"
          onClick={() => onChange(stop)}
          className={
            "rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums transition-colors " +
            (stop === value
              ? "bg-surface text-foreground"
              : "text-muted hover:text-foreground")
          }
          aria-pressed={stop === value}
        >
          {dec(stop)}×
        </button>
      ))}
    </div>
  );
}
