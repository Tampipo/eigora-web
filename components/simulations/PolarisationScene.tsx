"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useTranslations } from "next-intl";

import type { ElementSchema, StageSchema } from "@/lib/api/schemas";
import { useFixed } from "@/lib/use-fixed";
import { COLORS } from "./plot-theme";
import { radians } from "./PlaneWaves";
import { LIGHT, PERIOD_MS, Toggle } from "./WaveFigure";

// Light through polarisers and plates, twice: the field all along the way, in a
// scene that can be turned, and its motion between two elements, seen by who
// receives it. The wall and the floor of the scene show E_x and E_y alone.
//
// The API gives the complex field between the elements. Along the way and in
// time it only turns: E(z, t) = Re[E exp(i(kz - wt))].

const WAVE = COLORS.series[0];
const SCENE = 280;
const HEIGHT = 460;

/** Where the scene is looked at from: around the vertical, then from above, in degrees. */
interface View {
  yaw: number;
  pitch: number;
}
const VIEWS = {
  oblique: { yaw: 32, pitch: 16 },
  side: { yaw: 0, pitch: 0 },
  front: { yaw: 90, pitch: 0 },
} satisfies Record<string, View>;
// Sizes in the scene, 1 being the largest component of the field.
const LENGTH = 6.5;
const WALL = 1.3;
const EYE = 15;

export interface PolarisationSceneProps {
  stages: StageSchema[] | undefined;
  elements: ElementSchema[];
  error?: Error | null;
  /** A polarisation to reach, dashed behind the last motion. */
  target?: Pick<StageSchema, "x" | "y">;
}

export function PolarisationScene({ stages, elements, error, target }: PolarisationSceneProps) {
  const fx = useFixed();
  const t = useTranslations("sims");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phase = useRef(0);
  const [width, setWidth] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [view, setView] = useState<View>(VIEWS.oblique);
  const held = useRef({ x: 0, y: 0 });

  // Readers who ask for less motion start on a still wave.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => setWidth(canvas.clientWidth));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  // While a request is running, the elements can be ahead of the light.
  const ready = stages?.length === elements.length + 1 ? stages : undefined;
  const names = ready?.map((s) => t(`polarisation.kind.${kindOf(s)}`));
  const intensities = ready?.map((s) => `I = ${fx(s.intensity, 2)}`);
  const summary = ready?.map((_, n) => `${names![n]}, ${intensities![n]}`).join(" → ");
  const labels = elements.map((e) => {
    const angle = `${Math.round(degrees(e.angle))}°`;
    if (e.kind === "polariser") return `${t("polarisation.polariser")} ${angle}`;
    const part = Math.round((2 * Math.PI) / (e.delay ?? Math.PI / 2));
    return `${t("polarisation.plate")} λ/${part} ${angle}`;
  });

  useEffect(() => {
    if (!ready || width === 0) return;
    let raf = 0;
    const start = performance.now() - phase.current * PERIOD_MS;
    const frame = (now: number) => {
      if (playing) phase.current = (((now - start) / PERIOD_MS) % 1 + 1) % 1;
      draw(canvasRef.current, width, phase.current, {
        view,
        stages: ready,
        elements,
        labels,
        names: names!,
        intensities: intensities!,
        target,
        faceOn: t("polarisation.faceOn"),
      });
      if (playing) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  });

  const turn = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const [dx, dy] = [e.clientX - held.current.x, e.clientY - held.current.y];
    held.current = { x: e.clientX, y: e.clientY };
    if (e.type === "pointerdown") return;
    setView(({ yaw, pitch }) => ({
      yaw: Math.min(90, Math.max(-60, yaw - 0.4 * dx)),
      pitch: Math.min(60, Math.max(0, pitch + 0.4 * dy)),
    }));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2 text-xs">
        {(["oblique", "side", "front"] as const).map((name) => (
          <Toggle key={name} pressed={view === VIEWS[name]} onClick={() => setView(VIEWS[name])}>
            {t(`polarisation.view.${name}`)}
          </Toggle>
        ))}
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="ml-auto rounded px-2 py-1 text-muted transition-colors hover:bg-surface hover:text-foreground"
        >
          {playing ? `❚❚ ${t("pause")}` : `▶ ${t("play")}`}
        </button>
      </div>
      <div className="relative" style={{ height: HEIGHT }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t("polarisation.canvas", { summary: summary ?? "" })}
          onPointerDown={turn}
          onPointerMove={turn}
          className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
        />
        {!ready && !stages && (
          <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm">
            {error ? (
              <span className="text-red-400">{error.message}</span>
            ) : (
              <span className="text-muted">{t("solving")}</span>
            )}
          </p>
        )}
      </div>
    </div>
  );
}

const degrees = (radians: number) => (radians * 180) / Math.PI;

/** What the light would be called, from its two circular parts. */
export function kindOf({ intensity, left, right }: StageSchema) {
  if (intensity < 0.005) return "dark";
  const turn = (left - right) / intensity;
  if (Math.abs(turn) < 0.03) return "linear";
  if (Math.abs(turn) > 0.995) return turn > 0 ? "left" : "right";
  return turn > 0 ? "ellipticLeft" : "ellipticRight";
}

/** The two components when the wave has turned by `angle`. */
function fieldOf({ x, y }: Pick<StageSchema, "x" | "y">, angle: number) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return { x: x.re * c - x.im * s, y: y.re * c - y.im * s };
}

interface Picture {
  view: View;
  stages: StageSchema[];
  elements: ElementSchema[];
  labels: string[];
  names: string[];
  intensities: string[];
  target?: Pick<StageSchema, "x" | "y">;
  faceOn: string;
}

function draw(
  canvas: HTMLCanvasElement | null,
  width: number,
  phase: number,
  { view, stages, elements, labels, names, intensities, target, faceOn }: Picture,
) {
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const [pw, ph] = [Math.round(width * dpr), Math.round(HEIGHT * dpr)];
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, HEIGHT);
  const font = getComputedStyle(canvas).fontFamily;
  ctx.textAlign = "center";

  const waves = Math.max(1.25, 3 / stages.length); // wavelengths between two elements
  drawScene(ctx, width, phase, waves, font, { view, stages, elements, labels });

  const [left, right] = [46, 34];
  const step = (width - left - right) / stages.length;

  // Face on, as seen by who receives the light: x up, y to the left.
  ctx.font = `11px ${font}`;
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(faceOn, width / 2, SCENE + 4);
  const r = Math.min(48, step / 2.6);
  stages.forEach((stage, n) => {
    const [x0, y0] = [left + (n + 0.5) * step, SCENE + 74];
    const at = ({ x, y }: { x: number; y: number }) => [x0 - r * y, y0 - r * x] as const;
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(...at({ x: 1.1, y: 0 }));
    ctx.lineTo(...at({ x: -1.1, y: 0 }));
    ctx.moveTo(...at({ x: 0, y: 1.1 }));
    ctx.lineTo(...at({ x: 0, y: -1.1 }));
    ctx.stroke();
    if (n === 0) {
      ctx.fillStyle = COLORS.muted;
      ctx.font = "italic 13px serif";
      ctx.fillText("x", x0 + 14, y0 - r - 2);
      ctx.fillText("y", x0 - r - 12, y0 + 4);
      ctx.font = `11px ${font}`;
    }
    const path = (light: Pick<StageSchema, "x" | "y">) => {
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) ctx.lineTo(...at(fieldOf(light, (2 * Math.PI * i) / 72)));
      ctx.stroke();
    };
    if (target && n === stages.length - 1) {
      ctx.strokeStyle = COLORS.reference;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      path(target);
      ctx.setLineDash([]);
    }
    if (stage.intensity > 0.0005) {
      ctx.strokeStyle = WAVE;
      ctx.lineWidth = 2;
      path(stage);
      const now = at(fieldOf(stage, 2 * Math.PI * ((n + 1) * waves - phase)));
      ctx.strokeStyle = LIGHT;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(...now);
      ctx.stroke();
      ctx.fillStyle = LIGHT;
      ctx.beginPath();
      ctx.arc(...now, 4, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = COLORS.reference;
    names[n].split(" ").forEach((word, line) => ctx.fillText(word, x0, y0 + 66 + 13 * line));
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(intensities[n], x0, y0 + 66 + 13 * names[n].split(" ").length + 2);
  });
}

type Project = (x: number, y: number, z: number) => { at: [number, number]; depth: number };

/** Places a point of the scene in the picture, with everything as large as it can be. */
function cameraOf({ yaw, pitch }: View, width: number, top: number): Project {
  const [cy, sy] = [Math.cos(radians(yaw)), Math.sin(radians(yaw))];
  const [cp, sp] = [Math.cos(radians(pitch)), Math.sin(radians(pitch))];
  // z goes right, x up and y towards the viewer before turning.
  const see = (x: number, y: number, z: number) => {
    const along = z - LENGTH / 2;
    const near = along * sy + y * cy;
    const depth = near * cp + x * sp;
    const size = EYE / (EYE - depth);
    return { u: (along * cy - y * sy) * size, v: (near * sp - x * cp) * size, depth };
  };
  const corners = [-WALL, WALL].flatMap((x) =>
    [-WALL, WALL].flatMap((y) => [0, LENGTH].map((z) => see(x, y, z))),
  );
  const [us, vs] = [corners.map((c) => c.u), corners.map((c) => c.v)];
  const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  const [side, bottom] = [24, 26];
  const scale = Math.min((width - 2 * side) / (u1 - u0), (SCENE - top - bottom) / (v1 - v0));
  const [cx, middle] = [width / 2, (top + SCENE - bottom) / 2];
  return (x, y, z) => {
    const { u, v, depth } = see(x, y, z);
    return {
      at: [cx + scale * (u - (u0 + u1) / 2), middle + scale * (v - (v0 + v1) / 2)],
      depth,
    };
  };
}

/** The field along the way, with E_x on the wall behind and E_y on the floor. */
function drawScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  phase: number,
  waves: number,
  font: string,
  { view, stages, elements, labels }: Pick<Picture, "view" | "stages" | "elements" | "labels">,
) {
  const project = cameraOf(view, width, elements.length > 0 ? 40 : 18);
  const stageLength = LENGTH / stages.length;
  const line = (points: [number, number, number][], color: string, thickness: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...project(...p).at);
    ctx.stroke();
  };
  const write = (text: string, x: number, y: number, z: number, [dx, dy] = [0, 0]) => {
    const [u, v] = project(x, y, z).at;
    ctx.fillText(text, u + dx, v + dy);
  };

  // The wall behind the light and the floor below it, ruled every half wavelength.
  ctx.lineCap = "round";
  for (const [x, y] of [[WALL, -WALL], [-WALL, WALL]]) {
    ctx.beginPath();
    for (const z of [0, LENGTH]) ctx.lineTo(...project(-WALL, -WALL, z).at);
    for (const z of [LENGTH, 0]) ctx.lineTo(...project(x, y, z).at);
    ctx.fillStyle = "rgba(143,152,169,0.07)";
    ctx.fill();
    const rules = Math.round(2 * waves * stages.length);
    for (let i = 0; i <= rules; i++) {
      const z = (LENGTH * i) / rules;
      line([[-WALL, -WALL, z], [x, y, z]], COLORS.grid, 1);
    }
  }
  line([[0, -WALL, 0], [0, -WALL, LENGTH]], COLORS.axis, 1);
  line([[-WALL, 0, 0], [-WALL, 0, LENGTH]], COLORS.axis, 1);
  // Seen from the end, the axes are drawn there: the light would hide them.
  const faceOn = view.yaw > 75;
  const start = faceOn ? LENGTH : 0;
  line([[0, 0, start], [WALL, 0, start]], COLORS.muted, 1);
  line([[0, 0, start], [0, WALL, start]], COLORS.muted, 1);
  ctx.fillStyle = COLORS.muted;
  ctx.font = "italic 13px serif";
  write("x", WALL, 0, start, [0, -5]);
  write("y", 0, WALL, start, [-8, 6]);

  // Planes across the way separate the stages: the farthest is drawn first.
  const order = stages.map((_, n) => n);
  if (view.yaw < 0) order.reverse();
  for (const n of order) {
    const stage = stages[n];
    const samples = Math.round(waves * 32);
    const points = Array.from({ length: samples + 1 }, (_, i) => {
      const along = n + i / samples;
      const field = fieldOf(stage, 2 * Math.PI * (along * waves - phase));
      return { ...field, z: along * stageLength };
    });
    const lit = stage.intensity > 0.0005;
    if (lit) {
      const shadow = "rgba(143,152,169,0.8)";
      line(points.map((p) => [p.x, -WALL, p.z]), shadow, 1.5);
      line(points.map((p) => [-WALL, p.y, p.z]), shadow, 1.5);
    }

    // Short pieces from back to front: what is nearer than the axis is thicker
    // and brighter, and covers what is behind.
    const pieces: { depth: number; draw: () => void }[] = [];
    points.slice(1).forEach((p, i) => {
      const before = points[i];
      const foot = project(0, 0, p.z);
      pieces.push({
        depth: foot.depth,
        draw: () => line([[0, 0, before.z], [0, 0, p.z]], COLORS.muted, 1.2),
      });
      if (!lit) return;
      const tip = project(p.x, p.y, p.z);
      const near = Math.min(1, Math.max(0, (1 + tip.depth - foot.depth) / 2));
      if (i % 3 === 0) {
        pieces.push({
          depth: (tip.depth + foot.depth) / 2,
          draw: () => line([[0, 0, p.z], [p.x, p.y, p.z]], shade(near, 0.45), 1),
        });
      }
      pieces.push({
        depth: tip.depth,
        draw: () =>
          line([[before.x, before.y, before.z], [p.x, p.y, p.z]], shade(near, 1), 1.4 + 2.6 * near),
      });
    });
    pieces.sort((p, q) => p.depth - q.depth).forEach((p) => p.draw());

    const end = (n + 1) * stageLength;
    const element = elements[n];
    if (element) {
      drawElement(ctx, element, (x, y) => project(1.12 * x, 1.12 * y, end).at);
      ctx.fillStyle = COLORS.reference;
      ctx.font = `11px ${font}`;
      // Two lines when the elements are close to each other.
      const [name, ...rest] = labels[n].split(/ (?=[^ ]*$)/);
      write(name, 1.12, 0, end, [0, -20]);
      write(rest.join(" "), 1.12, 0, end, [0, -7]);
    }
    if (lit) {
      // The field at the end of the stage: the one the dial below follows.
      const { x, y } = points[samples];
      line([[0, 0, end], [x, y, end]], LIGHT, 2.5);
      ctx.fillStyle = LIGHT;
      ctx.beginPath();
      ctx.arc(...project(x, y, end).at, 4, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  ctx.fillStyle = COLORS.muted;
  if (faceOn) return;
  ctx.font = "italic 13px serif";
  write("z", 0, 0, LENGTH, [14, 4]);
  ctx.font = "italic 15px serif";
  write("E", WALL, -WALL, LENGTH, [-4, -6]);
  write("E", -WALL, WALL, LENGTH, [2, 15]);
  ctx.font = "italic 11px serif";
  write("x", WALL, -WALL, LENGTH, [5, -3]);
  write("y", -WALL, WALL, LENGTH, [11, 18]);
}

/** The colour of the wave, darker behind the axis (0) than in front of it (1). */
const shade = (near: number, alpha: number) =>
  `rgba(${[
    [58, 176],
    [78, 200],
    [138, 255],
  ]
    .map(([far, close]) => Math.round(far + (close - far) * near))
    .join(",")},${alpha})`;

/** A round element across the light, with its axis. */
function drawElement(
  ctx: CanvasRenderingContext2D,
  { kind, angle }: ElementSchema,
  place: (x: number, y: number) => readonly [number, number],
) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const a = (2 * Math.PI * i) / 60;
    ctx.lineTo(...place(Math.cos(a), Math.sin(a)));
  }
  ctx.fillStyle = kind === "polariser" ? "rgba(143,152,169,0.28)" : "rgba(120,220,180,0.22)";
  ctx.fill();
  ctx.strokeStyle = kind === "polariser" ? COLORS.muted : COLORS.series[2];
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Chords along the axis: many for a polariser, one for a plate.
  const chords = kind === "polariser" ? [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75] : [0];
  for (const offset of chords) {
    const half = Math.sqrt(1 - offset ** 2);
    ctx.lineWidth = offset === 0 ? 2.2 : 0.8;
    ctx.beginPath();
    ctx.moveTo(...place(half * c - offset * s, half * s + offset * c));
    ctx.lineTo(...place(-half * c - offset * s, -half * s + offset * c));
    ctx.stroke();
  }
}
