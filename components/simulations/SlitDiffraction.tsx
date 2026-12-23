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

import { Plot } from "@/components/ui/Plot";
import { Slider } from "@/components/ui/Slider";
import { Tex } from "@/components/ui/Tex";
import type { PatternSchema, PropagationResponse } from "@/lib/api/schemas";
import { useFixed } from "@/lib/use-fixed";
import { usePropagation } from "@/lib/use-em";
import { COLORS, PLOT_CONFIG, axis, baseLayout } from "./plot-theme";

// A plane wave through slits, and a screen that can be moved behind them.
//
// The API sends the complex amplitude E(x, z) once per setting of the slits.
// Everything that moves afterwards only reads it: the wave at time t is
// re cos(wt) + im sin(wt), the light on the screen is |E|^2 in one column. That
// is why the screen follows the pointer without a single request.
//
// Lengths are in wavelengths.

export interface SlitKnobs {
  slits: number;
  width: number;
  spacing: number;
}

const HALF_WIDTH = 10;
const DEPTH = 25;
/** Time shown for one oscillation of the wave. */
const PERIOD_MS = 1600;

const LIGHT = "rgb(255 160 120)";
const MYSTERY_FILL = "rgba(232,235,242,0.22)";

export interface SlitDiffractionProps {
  initial?: Partial<SlitKnobs>;
  caption?: ReactNode;
}

export function SlitDiffraction({ initial, caption }: SlitDiffractionProps) {
  const fx = useFixed();
  const t = useTranslations("sims");
  const [knobs, setKnobs] = useState<SlitKnobs>({ slits: 2, width: 1, spacing: 3, ...initial });
  const [distance, setDistance] = useState(DEPTH);
  const [view, setView] = useState<"wave" | "intensity">("wave");
  const [playing, setPlaying] = useState(true);
  const { data, error, stale } = usePropagation({
    ...knobs,
    half_width: HALF_WIDTH,
    depth: DEPTH,
  });

  // Readers who ask for less motion start on a still wave.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  /** Light received along the screen, 1 being its brightest point. */
  const onScreen = useMemo(() => {
    if (!data) return null;
    const column = Math.min(
      data.z.length - 1,
      Math.max(0, Math.round(distance / data.z[0]) - 1),
    );
    const light = data.x.map(
      (_, i) => data.field.re[i][column] ** 2 + data.field.im[i][column] ** 2,
    );
    const brightest = Math.max(...light);
    return { z: data.z[column], light: light.map((v) => v / brightest) };
  }, [data, distance]);

  const lit = (knobs.slits - 1) * knobs.spacing + knobs.width;

  return (
    <figure
      id="slit-diffraction"
      className="not-prose my-10 scroll-mt-20 overflow-hidden rounded-xl border border-border bg-surface/40 shadow-card"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2 text-xs">
        {(["wave", "intensity"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className={
              "rounded px-2 py-1 transition-colors " +
              (view === v
                ? "bg-accent/15 text-foreground"
                : "text-muted hover:bg-surface hover:text-foreground")
            }
          >
            {t(`slits.view.${v}`)}
          </button>
        ))}
        {view === "wave" && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="ml-auto rounded px-2 py-1 text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            {playing ? `❚❚ ${t("pause")}` : `▶ ${t("play")}`}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px]">
        <div className="min-w-0">
          <div className="relative aspect-[8/5]">
            {data && onScreen && (
              <WaveCanvas
                data={data}
                knobs={knobs}
                view={view}
                playing={playing}
                screen={onScreen}
                onMove={setDistance}
                label={t("slits.canvas", {
                  slits: knobs.slits,
                  width: fx(knobs.width, 1),
                  spacing: fx(knobs.spacing, 1),
                  z: fx(onScreen.z, 1),
                })}
              />
            )}
            {!data && (
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm">
                {error ? (
                  <span className="text-red-400">{error.message}</span>
                ) : (
                  <span className="text-muted">{t("solving")}</span>
                )}
              </div>
            )}
          </div>
          <div className="border-t border-border p-2">
            {data && onScreen && (
              <PatternPlot
                id="slit-diffraction"
                pattern={data.pattern}
                screen={{
                  sine: data.x.map((x) => x / Math.hypot(x, onScreen.z)),
                  light: onScreen.light,
                  name: t("slits.onScreen", { z: fx(onScreen.z, 1) }),
                }}
              />
            )}
          </div>
        </div>

        <div className="space-y-3.5 border-t border-border p-4 lg:border-l lg:border-t-0">
          <Slider
            label={<Tex>{"z"}</Tex>}
            hint={t("slits.screen")}
            value={distance}
            onChange={setDistance}
            min={0.5}
            max={DEPTH}
            step={0.1}
            unit=" λ"
            format={(v) => fx(v, 1)}
          />
          <SlitSliders knobs={knobs} onChange={setKnobs} />
          <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted">
            {t.rich("slits.far", {
              l: () => <Tex>{"L^2/\\lambda"}</Tex>,
              value: () => (
                <span className="font-mono tabular-nums text-foreground">{fx(lit ** 2, 0)} λ</span>
              ),
            })}
          </p>
          {error && data && <p className="text-xs text-red-400">{error.message}</p>}
          <p className="text-xs text-faint" aria-live="polite">
            {stale && !error ? t("updating") : "\u00a0"}
          </p>
        </div>
      </div>

      {caption && (
        <figcaption className="border-t border-border px-4 py-2 text-xs text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Number, width and spacing. The slits cannot overlap: one pushes the other. */
export function SlitSliders({
  knobs,
  onChange,
}: {
  knobs: SlitKnobs;
  onChange: (knobs: SlitKnobs) => void;
}) {
  const fx = useFixed();
  const t = useTranslations("sims");
  const one = (v: number) => fx(v, 1);
  return (
    <>
      <Slider
        label={<Tex>{"N"}</Tex>}
        hint={t("slits.count")}
        value={knobs.slits}
        onChange={(slits) => onChange({ ...knobs, slits })}
        min={1}
        max={6}
        step={1}
      />
      <Slider
        label={<Tex>{"a"}</Tex>}
        hint={t("slits.width")}
        value={knobs.width}
        onChange={(width) =>
          onChange({ ...knobs, width, spacing: Math.max(knobs.spacing, width) })
        }
        min={0.5}
        max={2.5}
        step={0.1}
        unit=" λ"
        format={one}
      />
      <Slider
        label={<Tex>{"d"}</Tex>}
        hint={t("slits.spacing")}
        value={knobs.spacing}
        onChange={(spacing) =>
          onChange({ ...knobs, spacing, width: Math.min(knobs.width, spacing) })
        }
        min={1}
        max={3.5}
        step={0.1}
        unit=" λ"
        format={one}
        disabled={knobs.slits === 1}
      />
    </>
  );
}

/**
 * Light sent in each direction, against sin(theta): on that axis the peaks of
 * a grating are evenly spaced.
 */
export function PatternPlot({
  id,
  pattern,
  screen,
  mystery,
  height = 230,
}: {
  id: string;
  pattern: PatternSchema;
  screen?: { sine: number[]; light: number[]; name: string };
  /** A pattern to reproduce, drawn as a filled area behind the curves. */
  mystery?: PatternSchema;
  height?: number;
}) {
  const t = useTranslations("sims");
  const sine = useMemo(() => pattern.angle.map(Math.sin), [pattern]);
  const degrees = useMemo(() => pattern.angle.map((v) => (v * 180) / Math.PI), [pattern]);
  const hover = "sin θ = %{x:.2f} (%{customdata:.0f}°)<extra></extra>";
  const line = { x: sine, customdata: degrees, type: "scatter" as const, mode: "lines" as const };

  // Outside the plot, where it can wrap: on a phone Plotly's own legend lands
  // on the curves.
  const legend = [
    ...(mystery ? [{ name: t("slits.mystery"), style: `6px solid ${MYSTERY_FILL}` }] : []),
    { name: t("slits.oneSlit"), style: `2px dashed ${COLORS.muted}` },
    {
      name: mystery ? t("slits.yours") : t("slits.farAway"),
      style: `2px solid ${COLORS.series[0]}`,
    },
    ...(screen ? [{ name: screen.name, style: `2px solid ${LIGHT}` }] : []),
  ];

  return (
    <>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 px-2 pt-1 text-[11px] text-muted">
        {legend.map(({ name, style }) => (
          <li key={name} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="inline-block w-5" style={{ borderTop: style }} />
            {name}
          </li>
        ))}
      </ul>
      <Plot
        data={[
          ...(mystery
            ? [
                {
                  ...line,
                  y: mystery.intensity,
                  line: { color: COLORS.reference, width: 1 },
                  fill: "tozeroy" as const,
                  fillcolor: MYSTERY_FILL,
                  hovertemplate: hover,
                },
              ]
            : []),
          {
            ...line,
            y: pattern.envelope,
            line: { color: COLORS.muted, width: 1.4, dash: "dash" as const },
            hoverinfo: "skip" as const,
          },
          {
            ...line,
            y: pattern.intensity,
            line: { color: COLORS.series[0], width: 2.2 },
            hovertemplate: hover,
          },
          ...(screen
            ? [
                {
                  x: screen.sine,
                  y: screen.light,
                  type: "scatter" as const,
                  mode: "lines" as const,
                  line: { color: LIGHT, width: 1.8 },
                  hoverinfo: "skip" as const,
                },
              ]
            : []),
        ]}
        layout={baseLayout(id, height, {
          margin: { t: 10, r: 14, b: 40, l: 44 },
          showlegend: false,
          xaxis: axis("sin θ", { range: [-1, 1], dtick: 0.25 }),
          yaxis: axis(t("slits.intensity"), { range: [0, 1.05], dtick: 0.5 }),
        })}
        config={PLOT_CONFIG}
        useResizeHandler
        style={{ width: "100%", height }}
      />
    </>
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
const LIGHT_COLOURS = palette((s) => {
  const v = s ** 0.8;
  return v < 0.6 ? mix(DARK, BLUE, v / 0.6) : mix(BLUE, WHITE, (v - 0.6) / 0.4);
});

function WaveCanvas({
  data,
  knobs,
  view,
  playing,
  screen,
  onMove,
  label,
}: {
  data: PropagationResponse;
  knobs: SlitKnobs;
  view: "wave" | "intensity";
  playing: boolean;
  screen: { z: number; light: number[] };
  onMove: (z: number) => void;
  label: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phase = useRef(0);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() =>
      setSize({ w: canvas.clientWidth, h: canvas.clientHeight }),
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  // One pixel per sample, x upwards; the browser stretches it to the figure.
  const map = useMemo(() => {
    const [nx, nz] = [data.x.length, data.z.length];
    const re = new Float32Array(nx * nz);
    const im = new Float32Array(nx * nz);
    for (let i = 0; i < nx; i++) {
      re.set(data.field.re[nx - 1 - i], i * nz);
      im.set(data.field.im[nx - 1 - i], i * nz);
    }
    const canvas = document.createElement("canvas");
    canvas.width = nz;
    canvas.height = nx;
    const image = new ImageData(nz, nx);
    return { re, im, canvas, image, pixels: new Uint32Array(image.data.buffer) };
  }, [data]);

  const moving = playing && view === "wave";

  useEffect(() => {
    if (size.w === 0) return;
    let raf = 0;
    const start = performance.now() - phase.current * PERIOD_MS;
    const frame = (now: number) => {
      if (moving) phase.current = (((now - start) / PERIOD_MS) % 1 + 1) % 1;
      paintMap(map, view, 2 * Math.PI * phase.current);
      draw(canvasRef.current, size, map.canvas, knobs, screen);
      if (moving) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [map, view, moving, size, knobs, screen]);

  const drag = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { left, scale } = frameOf(size);
    const z = (e.clientX - e.currentTarget.getBoundingClientRect().left - left) / scale;
    onMove(Math.min(DEPTH, Math.max(0.5, z)));
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      onPointerDown={drag}
      onPointerMove={drag}
      className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y"
    />
  );
}

function paintMap(
  { re, im, canvas, image, pixels }: {
    re: Float32Array;
    im: Float32Array;
    canvas: HTMLCanvasElement;
    image: ImageData;
    pixels: Uint32Array;
  },
  view: "wave" | "intensity",
  phase: number,
) {
  const top = LEVELS - 1;
  if (view === "wave") {
    const c = (Math.cos(phase) * top) / 2;
    const s = (Math.sin(phase) * top) / 2;
    for (let i = 0; i < pixels.length; i++) {
      const level = top / 2 + re[i] * c + im[i] * s;
      pixels[i] = WAVE_COLOURS[level < 0 ? 0 : level > top ? top : Math.round(level)];
    }
  } else {
    for (let i = 0; i < pixels.length; i++) {
      const level = Math.hypot(re[i], im[i]) * top;
      pixels[i] = LIGHT_COLOURS[level > top ? top : Math.round(level)];
    }
  }
  canvas.getContext("2d")?.putImageData(image, 0, 0);
}

/** Where the map sits in the figure, with the same scale along x and z. */
function frameOf({ w, h }: { w: number; h: number }) {
  const [left, top, bottom] = [40, 12, 34];
  const scale = Math.min((h - top - bottom) / (2 * HALF_WIDTH), (w - left - 70) / DEPTH);
  return { left, top, scale, width: DEPTH * scale, height: 2 * HALF_WIDTH * scale };
}

function draw(
  canvas: HTMLCanvasElement | null,
  size: { w: number; h: number },
  map: HTMLCanvasElement,
  knobs: SlitKnobs,
  screen: { z: number; light: number[] },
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

  const { left, top, scale, width, height } = frameOf(size);
  const toX = (z: number) => left + z * scale;
  const toY = (x: number) => top + (HALF_WIDTH - x) * scale;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(map, left, top, width, height);

  // The opaque plate, with its openings.
  ctx.fillStyle = COLORS.muted;
  const plate = 5;
  let above = HALF_WIDTH;
  for (let n = knobs.slits - 1; n >= 0; n--) {
    const centre = (n - (knobs.slits - 1) / 2) * knobs.spacing;
    ctx.fillRect(left - plate, toY(above), plate, toY(centre + knobs.width / 2) - toY(above));
    above = centre - knobs.width / 2;
  }
  ctx.fillRect(left - plate, toY(above), plate, toY(-HALF_WIDTH) - toY(above));

  // The screen, seen from the side.
  ctx.strokeStyle = LIGHT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(toX(screen.z), top);
  ctx.lineTo(toX(screen.z), top + height);
  ctx.stroke();
  ctx.fillStyle = LIGHT;
  ctx.beginPath();
  ctx.arc(toX(screen.z), top + height, 6, 0, 2 * Math.PI);
  ctx.fill();

  // What it shows: the fringes as the eye sees them, then their profile.
  const strip = { x: left + width + 14, w: 14 };
  const curve = { x: strip.x + strip.w + 8, w: 0 };
  curve.w = Math.max(20, size.w - curve.x - 12);
  const n = screen.light.length;
  const fringes = ctx.createLinearGradient(0, top + height, 0, top);
  screen.light.forEach((v, i) =>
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
  screen.light.forEach((v, i) => {
    const point = [curve.x + v * curve.w, top + height * (1 - i / (n - 1))] as const;
    if (i === 0) ctx.moveTo(...point);
    else ctx.lineTo(...point);
  });
  ctx.stroke();

  ctx.fillStyle = COLORS.muted;
  // Canvas fonts do not read CSS variables: resolve the site's mono font here.
  const mono = getComputedStyle(canvas).getPropertyValue("--font-geist-mono") || "monospace";
  ctx.font = `10px ${mono}, monospace`;
  ctx.textAlign = "center";
  for (let z = 0; z <= DEPTH; z += 5) ctx.fillText(String(z), toX(z), top + height + 18);
  ctx.fillText("z / λ", left + width / 2, top + height + 31);
  ctx.textAlign = "right";
  for (let x = -HALF_WIDTH; x <= HALF_WIDTH; x += 5) {
    ctx.fillText(String(x).replace("-", "−"), left - 9, toY(x) + 3);
  }
  ctx.save();
  ctx.translate(10, top + height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "center";
  ctx.fillText("x / λ", 0, 0);
  ctx.restore();
}
