"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";

import type { ComplexFieldSchema, LoopRequest } from "@/lib/api/schemas";
import { cn } from "@/lib/cn";
import { FigureFrame } from "./FigureFrame";
import { COLORS } from "./plot-theme";

// The animated map shared by the electromagnetism pages.
//
// The API sends one complex amplitude E(x, z) per setting. Everything that
// moves afterwards only reads it: the wave at time t is re cos(wt) + im sin(wt),
// the light on a screen is |E|^2 in one column. That is why a screen follows
// the pointer without a single request. Lengths are in wavelengths.

export interface WaveData {
  x: number[];
  z: number[];
  field: ComplexFieldSchema;
}

type View = "wave" | "intensity";

interface Overlay {
  /** Centre and width of each opening of the plate at z = 0. */
  openings?: [number, number][];
  /** For each z, width of the spot, drawn as a dashed outline. */
  spot?: (number | null)[];
  /** A screen, with the light it receives, 1 being its brightest point. Not drawn off the map. */
  screen?: { z: number; light: number[] };
  /** A point the reader looks at. */
  probe?: { x: number; z: number };
  /** Where each wave goes: an arrow at its angle from the z axis, in radians. */
  directions?: Direction[];
  /** A rectangle the reader follows counterclockwise. */
  loop?: LoopRequest;
  /** Length of a wire along x at the origin, drawn as a dot when it is 0. */
  wire?: number;
  /** Small sources, drawn as dots: antennas, or atoms. */
  sources?: { x: number; z: number }[];
}

export interface Direction {
  angle: number;
  color: string;
  /** Name of the angle, written next to it. */
  label?: string;
  /** Where the arrow starts and ends, from the origin. A start below 0 is a wave arriving. */
  from?: number;
  to?: number;
}

export interface WaveMapProps extends Overlay {
  data: WaveData | null;
  error?: Error | null;
  /** What the picture shows, for screen readers. */
  label: string;
  /** The reader pressed or dragged there. */
  onPoint?: (point: { x: number; z: number }) => void;
  /** Amplitude drawn with the brightest colour. */
  full?: number;
  /** Called with the phase of each picture, from 0 to 1. Must be stable. */
  onFrame?: (phase: number) => void;
  /** Unit of the lengths, a wavelength unless said otherwise. */
  unit?: string;
  /** What the map shows at first. */
  start?: View;
}

/** Time shown for one oscillation of the wave. */
export const PERIOD_MS = 1600;
export const LIGHT = "rgb(255 160 120)";

/** The light received on a screen at this distance, read from the map. */
export function useScreen(data: WaveData | null, distance: number) {
  return useMemo(() => {
    if (!data) return null;
    const step = data.z[1] - data.z[0];
    const column = Math.min(
      data.z.length - 1,
      Math.max(0, Math.round((distance - data.z[0]) / step)),
    );
    const received = data.x.map(
      (_, i) => data.field.re[i][column] ** 2 + data.field.im[i][column] ** 2,
    );
    const brightest = Math.max(...received);
    return { column, z: data.z[column], received, light: received.map((v) => v / brightest) };
  }, [data, distance]);
}

/** The complex amplitude at the sample closest to a point. */
export function fieldAt(data: WaveData, { x, z }: { x: number; z: number }) {
  const nearest = (axis: number[], v: number) =>
    Math.min(axis.length - 1, Math.max(0, Math.round((v - axis[0]) / (axis[1] - axis[0]))));
  const [i, j] = [nearest(data.x, x), nearest(data.z, z)];
  return { re: data.field.re[i][j], im: data.field.im[i][j] };
}

/** A framed map with its controls on the right, and room for a plot below. */
export function WaveFigure({
  id,
  controls,
  toolbar,
  caption,
  children,
  ...map
}: Omit<WaveMapProps, "view" | "playing"> & {
  id: string;
  controls: ReactNode;
  /** A row of buttons above the map. */
  toolbar?: ReactNode;
  caption?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <FigureFrame
      id={id}
      controls={controls}
      caption={caption}
      error={map.data ? map.error : null}
    >
      {toolbar && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2 text-xs">
          {toolbar}
        </div>
      )}
      <WaveMap {...map} />
      {children && <div className="border-t border-border p-2">{children}</div>}
    </FigureFrame>
  );
}

/** A button of a figure's toolbar that stays pressed. */
export function Toggle({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "rounded px-2 py-1 transition-colors",
        pressed
          ? "bg-accent/15 text-foreground"
          : "text-muted hover:bg-surface hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/** The map alone, with its play button and the choice of what it shows. */
export function WaveMap(props: WaveMapProps) {
  const t = useTranslations("sims");
  const [view, setView] = useState<View>(props.start ?? "wave");
  const [playing, setPlaying] = useState(true);

  // Readers who ask for less motion start on a still wave.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2 text-xs">
        {(["wave", "intensity"] as const).map((v) => (
          <Toggle key={v} pressed={view === v} onClick={() => setView(v)}>
            {t(`wave.${v}`)}
          </Toggle>
        ))}
        {(view === "wave" || props.onFrame) && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="ml-auto rounded px-2 py-1 text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            {playing ? `❚❚ ${t("pause")}` : `▶ ${t("play")}`}
          </button>
        )}
      </div>
      <div className="relative aspect-[8/5]">
        {props.data ? (
          <WaveCanvas {...props} data={props.data} view={view} playing={playing} />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm">
            {props.error ? (
              <span className="text-red-400">{props.error.message}</span>
            ) : (
              <span className="text-muted">{t("solving")}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Colour scales, from the darkest amplitude to the brightest. The exponent
// lifts the weak field far from the slits, which a linear scale would hide.
type Rgb = [number, number, number];
const DARK: Rgb = [13, 16, 24];
const BLUE: Rgb = [124, 160, 255];
const ORANGE: Rgb = [255, 160, 120];
const WHITE: Rgb = [240, 244, 255];
const LEVELS = 512;

function mix(a: Rgb, b: Rgb, s: number): Rgb {
  return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * s) as Rgb;
}

function palette(colour: (level: number) => Rgb): Uint32Array {
  const bytes = new Uint8ClampedArray(4 * LEVELS);
  for (let i = 0; i < LEVELS; i++) bytes.set([...colour(i / (LEVELS - 1)), 255], 4 * i);
  return new Uint32Array(bytes.buffer);
}

const WAVE_COLOURS = palette((s) => {
  const v = 2 * s - 1;
  return mix(DARK, v > 0 ? BLUE : ORANGE, Math.abs(v) ** 0.55);
});
export const LIGHT_COLOURS = palette((s) => {
  const v = s ** 0.8;
  return v < 0.6 ? mix(DARK, BLUE, v / 0.6) : mix(BLUE, WHITE, (v - 0.6) / 0.4);
});

function WaveCanvas({
  data,
  view,
  playing,
  label,
  onPoint,
  full = 1,
  onFrame,
  unit = "λ",
  ...overlay
}: WaveMapProps & { data: WaveData; view: View; playing: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phase = useRef(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { openings, spot, screen, probe, directions, loop, wire, sources } = overlay;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() =>
      setSize({ w: canvas.clientWidth, h: canvas.clientHeight }),
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  // One pixel per sample, x upwards; the browser stretches it to the figure. It
  // blends colours, not fields, which shows as grain on a map of few samples:
  // these get more pixels, with the field in between.
  const map = useMemo(() => {
    const finer = Math.max(1, Math.round(240 / data.x.length));
    const nx = (data.x.length - 1) * finer + 1;
    const nz = (data.z.length - 1) * finer + 1;
    const re = refine(data.field.re, finer);
    const im = refine(data.field.im, finer);
    const canvas = document.createElement("canvas");
    canvas.width = nz;
    canvas.height = nx;
    const image = new ImageData(nz, nx);
    return { re, im, canvas, image, pixels: new Uint32Array(image.data.buffer) };
  }, [data]);

  // The light does not change with time, but what follows the clock does.
  const moving = playing && (view === "wave" || onFrame !== undefined);

  useEffect(() => {
    if (size.w === 0) return;
    let raf = 0;
    const start = performance.now() - phase.current * PERIOD_MS;
    const frame = (now: number) => {
      if (moving) phase.current = (((now - start) / PERIOD_MS) % 1 + 1) % 1;
      paintMap(map, view, 2 * Math.PI * phase.current, full);
      draw(canvasRef.current, size, map.canvas, data, {
        openings,
        spot,
        screen,
        probe,
        directions,
        loop,
        wire,
        sources,
      }, unit);
      onFrame?.(phase.current);
      if (moving) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [
    map,
    data,
    view,
    moving,
    size,
    full,
    onFrame,
    openings,
    spot,
    screen,
    probe,
    directions,
    loop,
    wire,
    sources,
    unit,
  ]);

  const drag = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!onPoint) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { left, top, scale, half, start, end } = frameOf(size, data, screen !== undefined);
    const box = e.currentTarget.getBoundingClientRect();
    onPoint({
      x: Math.min(half, Math.max(-half, half - (e.clientY - box.top - top) / scale)),
      z: Math.min(end, Math.max(start, start + (e.clientX - box.left - left) / scale)),
    });
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      onPointerDown={drag}
      onPointerMove={drag}
      className={cn(
        "absolute inset-0 h-full w-full",
        onPoint && (screen ? "cursor-ew-resize touch-pan-y" : "cursor-move touch-none"),
      )}
    />
  );
}

/** Values between the samples, `finer` times closer, first row last. */
function refine(rows: number[][], finer: number) {
  const nx = (rows.length - 1) * finer + 1;
  const nz = (rows[0].length - 1) * finer + 1;
  const out = new Float32Array(nx * nz);
  for (let i = 0; i < nx; i++) {
    const [row, u] = [Math.floor(i / finer), (i % finer) / finer];
    const below = rows[row];
    const above = u > 0 ? rows[row + 1] : below;
    for (let j = 0, at = (nx - 1 - i) * nz; j < nz; j++, at++) {
      const [k, v] = [Math.floor(j / finer), (j % finer) / finer];
      const l = v > 0 ? k + 1 : k;
      out[at] =
        (1 - u) * ((1 - v) * below[k] + v * below[l]) + u * ((1 - v) * above[k] + v * above[l]);
    }
  }
  return out;
}

function paintMap(
  { re, im, canvas, image, pixels }: {
    re: Float32Array;
    im: Float32Array;
    canvas: HTMLCanvasElement;
    image: ImageData;
    pixels: Uint32Array;
  },
  view: View,
  phase: number,
  full: number,
) {
  const top = LEVELS - 1;
  if (view === "wave") {
    const c = (Math.cos(phase) * top) / 2 / full;
    const s = (Math.sin(phase) * top) / 2 / full;
    for (let i = 0; i < pixels.length; i++) {
      const level = top / 2 + re[i] * c + im[i] * s;
      pixels[i] = WAVE_COLOURS[level < 0 ? 0 : level > top ? top : Math.round(level)];
    }
  } else {
    for (let i = 0; i < pixels.length; i++) {
      const level = (Math.hypot(re[i], im[i]) / full) * top;
      pixels[i] = LIGHT_COLOURS[level > top ? top : Math.round(level)];
    }
  }
  canvas.getContext("2d")?.putImageData(image, 0, 0);
}

/** Where the map sits in the figure, with the same scale along x and z. */
function frameOf({ w, h }: { w: number; h: number }, data: WaveData, profile: boolean) {
  const [left, top, bottom] = [40, 12, 34];
  const half = data.x[data.x.length - 1];
  // The first sample may be just behind the plate, which is at 0.
  const start = Math.min(0, data.z[0]);
  const end = data.z[data.z.length - 1];
  const depth = end - start;
  const right = profile ? 70 : 12;
  const scale = Math.min((h - top - bottom) / (2 * half), (w - left - right) / depth);
  return { left, top, scale, half, start, end, width: depth * scale, height: 2 * half * scale };
}

function draw(
  canvas: HTMLCanvasElement | null,
  size: { w: number; h: number },
  map: HTMLCanvasElement,
  data: WaveData,
  { openings, spot, screen, probe, directions, loop, wire, sources }: Overlay,
  unit: string,
) {
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const [pw, ph] = [Math.round(size.w * dpr), Math.round(size.h * dpr)];
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size.w, size.h);

  const { left, top, scale, half, start, end, width, height } = frameOf(
    size,
    data,
    screen !== undefined,
  );
  const toX = (z: number) => left + (z - start) * scale;
  const toY = (x: number) => top + (half - x) * scale;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(map, left, top, width, height);

  if (openings) {
    // The opaque plate: what the openings leave, from top to bottom.
    ctx.fillStyle = COLORS.muted;
    const plate = 5;
    let above = half;
    for (const [centre, opening] of [...openings].sort((p, q) => q[0] - p[0])) {
      ctx.fillRect(left - plate, toY(above), plate, toY(centre + opening / 2) - toY(above));
      above = centre - opening / 2;
    }
    ctx.fillRect(left - plate, toY(above), plate, toY(-half) - toY(above));
  }

  if (spot) {
    ctx.strokeStyle = "rgba(240,244,255,0.85)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    for (const side of [1, -1]) {
      ctx.beginPath();
      spot.forEach((v, j) => {
        if (v !== null) ctx.lineTo(toX(data.z[j]), toY((side * v) / 2));
      });
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  if (probe) {
    const ring = new Path2D();
    ring.arc(toX(probe.z), toY(probe.x), 7, 0, 2 * Math.PI);
    strokeOver(ctx, ring, COLORS.reference, 2);
  }

  if (wire !== undefined) {
    const line = new Path2D();
    line.moveTo(left, toY(wire / 2));
    line.lineTo(left, toY(-wire / 2));
    ctx.lineCap = "round";
    strokeOver(ctx, line, COLORS.accent, 7);
    ctx.lineCap = "butt";
  }

  if (loop) drawLoop(ctx, toX(loop.z), toY(loop.x), loop.width * scale, loop.height * scale);

  if (sources) {
    const dots = new Path2D();
    const radius = Math.min(4, Math.max(1.6, 0.16 * scale));
    for (const { x, z } of sources) {
      dots.moveTo(toX(z) + radius, toY(x));
      dots.arc(toX(z), toY(x), radius, 0, 2 * Math.PI);
    }
    strokeOver(ctx, dots, COLORS.accent, 2);
    ctx.fillStyle = COLORS.accent;
    ctx.fill(dots);
  }

  if (directions) drawDirections(ctx, directions, { x: toX(0), y: toY(0), scale });

  if (screen && screen.z <= end) drawScreen(ctx, size, { left, top, width, height, at: toX(screen.z) }, screen.light);

  ctx.fillStyle = COLORS.muted;
  // Canvas fonts do not read CSS variables: resolve the site's mono font here.
  const mono = getComputedStyle(canvas).getPropertyValue("--font-geist-mono") || "monospace";
  ctx.font = `10px ${mono}, monospace`;
  ctx.textAlign = "center";
  const step = end > 12 ? 5 : 2;
  const mark = (v: number) => String(v).replace("-", "−");
  for (let z = step * Math.ceil(start / step); z <= end; z += step) {
    ctx.fillText(mark(z), toX(z), top + height + 18);
  }
  ctx.fillText(`z / ${unit}`, left + width / 2, top + height + 31);
  ctx.textAlign = "right";
  for (let x = -step * Math.floor(half / step); x <= half; x += step) {
    ctx.fillText(mark(x), left - 9, toY(x) + 3);
  }
  ctx.save();
  ctx.translate(10, top + height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "center";
  ctx.fillText(`x / ${unit}`, 0, 0);
  ctx.restore();
}

const EDGE = "rgba(13,16,24,0.85)";

/** A line with a dark edge, readable on any colour of the map. */
function strokeOver(
  ctx: CanvasRenderingContext2D,
  path: Path2D,
  color: string,
  width: number,
) {
  ctx.lineWidth = width + 4;
  ctx.strokeStyle = EDGE;
  ctx.stroke(path);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke(path);
}

/** A rectangle around a point, with the way it is followed on each side. */
function drawLoop(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const path = new Path2D();
  path.rect(x - w / 2, y - h / 2, w, h);
  const s = Math.min(1, w / 24, h / 24);
  // Middle of each side, and the direction there; y goes down on a canvas.
  for (const [ux, uy] of [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ]) {
    const [mx, my] = [x - (uy * w) / 2, y + (ux * h) / 2];
    for (const side of [1, -1]) {
      path.moveTo(mx + 5 * s * ux, my + 5 * s * uy);
      path.lineTo(mx + s * (6 * side * uy - 4 * ux), my + s * (6 * side * ux - 4 * uy));
    }
  }
  strokeOver(ctx, path, COLORS.reference, 2);
}

/** Arrows from the origin, unless they say otherwise, and their angle with the z axis. */
function drawDirections(
  ctx: CanvasRenderingContext2D,
  directions: Direction[],
  { x, y, scale }: { x: number; y: number; scale: number },
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (directions.some(({ from }) => from === undefined)) {
    const zAxis = new Path2D();
    zAxis.moveTo(x, y);
    zAxis.lineTo(x + 1.15 * 3 * scale, y);
    strokeOver(ctx, zAxis, COLORS.reference, 1);
  }

  for (const { angle, color, label, from = 0, to = 3 } of directions) {
    const length = 3 * scale;
    const at = (r: number, a: number) => [x + r * Math.cos(a), y - r * Math.sin(a)] as const;
    const tip = at(to * scale, angle);
    const arrow = new Path2D();
    arrow.moveTo(...at(from * scale, angle));
    arrow.lineTo(...tip);
    for (const side of [2.65, -2.65]) {
      arrow.moveTo(...tip);
      arrow.lineTo(tip[0] + 10 * Math.cos(angle + side), tip[1] - 10 * Math.sin(angle + side));
    }
    strokeOver(ctx, arrow, color, 2.5);
    // Below 8 degrees there is no room for a name.
    if (!label || Math.abs(angle) < 0.14) continue;
    const arc = new Path2D();
    arc.arc(x, y, 0.55 * length, 0, -angle, angle > 0);
    strokeOver(ctx, arc, COLORS.reference, 1.2);
    // Beyond the tips when the arrows are too close to the axis.
    const [lx, ly] = at((Math.abs(angle) < 0.45 ? 1.25 : 0.78) * length, angle / 2);
    ctx.font = "italic 16px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = EDGE;
    ctx.strokeText(label, lx, ly);
    ctx.fillStyle = COLORS.reference;
    ctx.fillText(label, lx, ly);
  }
  ctx.restore();
}

function drawScreen(
  ctx: CanvasRenderingContext2D,
  size: { w: number },
  { left, top, width, height, at }: Record<"left" | "top" | "width" | "height" | "at", number>,
  light: number[],
) {
  // The screen, seen from the side.
  ctx.strokeStyle = LIGHT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(at, top);
  ctx.lineTo(at, top + height);
  ctx.stroke();
  ctx.fillStyle = LIGHT;
  ctx.beginPath();
  ctx.arc(at, top + height, 6, 0, 2 * Math.PI);
  ctx.fill();

  // What it shows: the fringes as the eye sees them, then their profile.
  const strip = { x: left + width + 14, w: 14 };
  const curve = { x: strip.x + strip.w + 8, w: 0 };
  curve.w = Math.max(20, size.w - curve.x - 12);
  const n = light.length;
  const fringes = ctx.createLinearGradient(0, top + height, 0, top);
  light.forEach((v, i) =>
    fringes.addColorStop(i / (n - 1), `rgb(${mix(DARK, ORANGE, v).join(" ")})`),
  );
  ctx.fillStyle = fringes;
  ctx.fillRect(strip.x, top, strip.w, height);
  ctx.strokeStyle = COLORS.axis;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(curve.x, top);
  ctx.lineTo(curve.x, top + height);
  ctx.stroke();
  ctx.strokeStyle = LIGHT;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  light.forEach((v, i) => {
    const point = [curve.x + v * curve.w, top + height * (1 - i / (n - 1))] as const;
    if (i === 0) ctx.moveTo(...point);
    else ctx.lineTo(...point);
  });
  ctx.stroke();
}
