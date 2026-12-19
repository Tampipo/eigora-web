"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Tex } from "@/components/ui/Tex";
import { Slider } from "@/components/ui/Slider";
import {
  BARRIER_DEFAULTS,
  BARRIER_RANGES,
  barrierRun,
  sanitizeKnob,
  type BarrierKnobs,
} from "@/lib/barrier-run";
import { publishBarrierResult } from "@/lib/barrier-results";
import { useDebouncedValue } from "@/lib/use-debounced";
import { useEvolveRun } from "@/lib/use-evolve-run";
import { useFixed } from "@/lib/use-fixed";

export interface BarrierScatteringProps {
  /** Starting knobs; anything left out comes from BARRIER_DEFAULTS. */
  initial?: Partial<BarrierKnobs>;
  /** Show the sliders. */
  controls?: boolean;
  /**
   * Read the knobs from the page URL (?E=&V0=&a=&sigma=) and write them back
   * as they change, so a setting can be shared as a link.
   */
  syncUrl?: boolean;
  nFrames?: number;
  height?: number;
  caption?: ReactNode;
}

const KEYS = ["E", "V0", "a", "sigma"] as const;
// Playback length, whatever the simulated time: tMax now ranges from about 6
// to 26 depending on the knobs, too wide a spread to play in real time.
const PLAYBACK_MS = 7000;

export function BarrierScattering({
  initial,
  controls = true,
  syncUrl = true,
  nFrames = 110,
  height = 320,
  caption,
}: BarrierScatteringProps) {
  const fx = useFixed();
  const t = useTranslations("barrierSim");
  const defaults = useMemo<BarrierKnobs>(
    () => ({ ...BARRIER_DEFAULTS, ...initial }),
    // The MDX passes a fresh object literal on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(initial ?? {})],
  );
  const [knobs, setKnobs] = useState<BarrierKnobs>(defaults);
  const [replays, setReplays] = useState(0);
  const [copied, setCopied] = useState(false);
  // Only write to the URL once the reader has moved something: a plain visit
  // keeps a clean address.
  const touched = useRef(false);

  // Read the URL once, after hydration (the static HTML has the defaults).
  useEffect(() => {
    if (!syncUrl) return;
    const sp = new URLSearchParams(window.location.search);
    const next = { ...defaults };
    let found = false;
    for (const key of KEYS) {
      const raw = sp.get(key);
      if (raw === null) continue;
      const value = Number(raw);
      if (!Number.isFinite(value)) continue;
      next[key] = sanitizeKnob(key, value);
      found = true;
    }
    if (found) setKnobs(next);
  }, [syncUrl, defaults]);

  const debounced = useDebouncedValue(knobs, 400);

  useEffect(() => {
    if (!syncUrl || !touched.current) return;
    window.history.replaceState(window.history.state, "", linkFor(debounced, defaults));
  }, [debounced, defaults, syncUrl]);

  const setKnob = (key: keyof BarrierKnobs) => (value: number) => {
    touched.current = true;
    setKnobs((k) => ({ ...k, [key]: value }));
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(linkFor(knobs, null));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard refused (insecure context, permissions): the address bar
      // already holds the link, so there is nothing else to do.
    }
  };

  const hints: Record<keyof BarrierKnobs, { tex: string; hint: string }> = {
    E: { tex: "E(k_0)", hint: t("hint.E") },
    V0: { tex: "V_0", hint: t("hint.V0") },
    a: { tex: "a", hint: t("hint.a") },
    sigma: { tex: "\\sigma", hint: t("hint.sigma") },
  };

  return (
    <figure
      id="barrier-simulation"
      className="not-prose my-10 scroll-mt-20 overflow-hidden rounded-xl border border-border bg-surface/40 shadow-card"
    >
      <BarrierScatteringRun
        key={`${replays}:${JSON.stringify(debounced)}`}
        knobs={debounced}
        nFrames={nFrames}
        height={height}
        onReplay={() => setReplays((r) => r + 1)}
      />

      {controls && (
        <div className="border-t border-border px-4 py-3">
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {KEYS.map((key) => (
              <Slider
                key={key}
                label={<Tex>{hints[key].tex}</Tex>}
                hint={hints[key].hint}
                value={knobs[key]}
                onChange={setKnob(key)}
                min={BARRIER_RANGES[key].min}
                max={BARRIER_RANGES[key].max}
                step={BARRIER_RANGES[key].step}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-baseline gap-1">
              <Tex>{`E(k_0)/V_0`}</Tex> ={" "}
              <span className="font-mono tabular-nums text-foreground">
                {fx((knobs.E / knobs.V0), 2)}
              </span>
              <span>({knobs.E < knobs.V0 ? t("below") : t("above")})</span>
            </span>
            <span className="ml-auto flex gap-1">
              <button
                type="button"
                onClick={() => {
                  touched.current = true;
                  setKnobs(defaults);
                }}
                className="rounded px-2 py-1 transition-colors hover:bg-surface hover:text-foreground"
              >
                {t("reset")}
              </button>
              {syncUrl && (
                <button
                  type="button"
                  onClick={copyLink}
                  aria-live="polite"
                  className="rounded px-2 py-1 transition-colors hover:bg-surface hover:text-foreground"
                >
                  {copied ? `✓ ${t("copied")}` : t("copyLink")}
                </button>
              )}
            </span>
          </div>
        </div>
      )}

      {caption && (
        <figcaption className="border-t border-border px-4 py-2 text-xs text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** The current page with the knobs as query parameters; defaults are left out. */
function linkFor(knobs: BarrierKnobs, defaults: BarrierKnobs | null): string {
  const url = new URL(window.location.href);
  const allDefault = defaults !== null && KEYS.every((k) => knobs[k] === defaults[k]);
  for (const key of KEYS) {
    if (allDefault) url.searchParams.delete(key);
    else url.searchParams.set(key, String(knobs[key]));
  }
  return url.toString();
}

function BarrierScatteringRun({
  knobs,
  nFrames,
  height,
  onReplay,
}: {
  knobs: BarrierKnobs;
  nFrames: number;
  height: number;
  onReplay: () => void;
}) {
  const fx = useFixed();
  const t = useTranslations("barrierSim");
  const descriptionId = useId();
  const run = useMemo(() => barrierRun(knobs), [knobs]);
  const { metadata, framesRef, bufferedCount, status, error } = useEvolveRun({
    potential: { type: "barrier", params: run.params },
    wavepacket: run.wavepacket,
    tMax: run.tMax,
    dt: run.dt,
    nFrames,
    grid: run.grid,
  });

  const xLeft = -knobs.a / 2;
  const xRight = knobs.a / 2;

  // Index split points (barrier edges) and the drawn window, once per grid,
  // so each frame only needs two trapezoidal sums.
  const bounds = useMemo(() => {
    if (!metadata) return null;
    const x = metadata.x;
    let leftIdx = 0;
    while (leftIdx < x.length && x[leftIdx] < xLeft) leftIdx++;
    let rightIdx = x.length - 1;
    while (rightIdx >= 0 && x[rightIdx] > xRight) rightIdx--;
    let viewLo = 0;
    while (viewLo < x.length - 1 && x[viewLo] < run.view[0]) viewLo++;
    let viewHi = x.length - 1;
    while (viewHi > 0 && x[viewHi] > run.view[1]) viewHi--;
    return { leftIdx, rightIdx, viewLo, viewHi };
  }, [metadata, xLeft, xRight, run.view]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [frameIdx, setFrameIdx] = useState(0);
  const labels = useMemo(
    () => ({ reflected: t("reflected"), transmitted: t("transmitted") }),
    [t],
  );

  useEffect(() => {
    if (!metadata || bufferedCount === 0) return;
    const frameDurationMs = PLAYBACK_MS / Math.max(1, metadata.n_frames - 1);
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - last;
      const advance = Math.floor(elapsed / frameDurationMs);
      if (advance > 0) {
        last = now;
        // Cap at bufferedCount - 1 (what we actually have), never at
        // metadata.n_frames - 1: if the two ever disagree, falling back to
        // the smaller one would snap playback backward once it reaches the
        // true end, then advance forward and snap back again -- an
        // infinite loop right at the finish.
        setFrameIdx((i) => Math.min(i + advance, bufferedCount - 1));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [metadata, bufferedCount, status]);

  useEffect(() => {
    if (!metadata || !bounds) return;
    draw(canvasRef.current, metadata, framesRef.current, frameIdx, bounds, labels);
  }, [metadata, bounds, framesRef, frameIdx, labels]);

  // Latest draw inputs by ref so the ResizeObserver below can be created
  // once (on mount) instead of being torn down and recreated on every
  // animation tick -- ResizeObserver.observe() fires once immediately, so
  // depending on frameIdx meant a full resize-observer churn ~60 times/sec.
  const latestRef = useRef({ metadata, bounds, frameIdx, labels });
  latestRef.current = { metadata, bounds, frameIdx, labels };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => {
      sizeCanvas(canvas);
      const { metadata, bounds, frameIdx, labels } = latestRef.current;
      if (metadata && bounds) {
        draw(canvas, metadata, framesRef.current, frameIdx, bounds, labels);
      }
    });
    observer.observe(canvas);
    sizeCanvas(canvas);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const frame = framesRef.current[Math.min(frameIdx, framesRef.current.length - 1)];
  // Fractions over the whole solver grid, not just the drawn window.
  const fractions =
    frame && bounds && metadata
      ? {
          reflected: trapz(frame.probability_density, metadata.x, 0, bounds.leftIdx),
          transmitted: trapz(
            frame.probability_density,
            metadata.x,
            bounds.rightIdx,
            metadata.x.length - 1,
          ),
        }
      : null;

  const isFinished = status === "ready" && frameIdx >= bufferedCount - 1;
  const packetT = metadata?.predicted_transmission ?? null;
  // The API names this field mean_energy_transmission, but it is T at the
  // single energy E(k0) = k0^2/2 -- not T(<E>), and not an average.
  const planeT = metadata?.mean_energy_transmission ?? null;

  // Hand the finished run to the slider tasks on the page (once per run).
  const measuredT = isFinished && fractions ? fractions.transmitted : null;
  useEffect(() => {
    if (measuredT === null) return;
    publishBarrierResult({ knobs, planeT, packetT, measuredT });
  }, [measuredT, knobs, planeT, packetT]);

  const description = t("description", {
    E: knobs.E,
    V0: knobs.V0,
    a: knobs.a,
    sigma: knobs.sigma,
    plane: planeT !== null ? fx(planeT, 3) : "–",
    packet: packetT !== null ? fx(packetT, 3) : "–",
    measured:
      isFinished && fractions ? fx(fractions.transmitted, 3) : t("running"),
  });

  return (
    <>
      <div className="relative" style={{ height }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t("canvasLabel")}
          aria-describedby={descriptionId}
          className="block h-full w-full"
        />
        <p id={descriptionId} className="sr-only">
          {description}
        </p>
        {status === "connecting" && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted">
            <span className="inline-flex items-center gap-2">
              <Spinner /> {t("connecting")}
            </span>
          </div>
        )}
        {status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-red-400">
            {error?.message ?? t("failed")}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border bg-surface/40 px-4 py-3 text-xs">
        <Readout label={t("reflected")} side="←" color="rgb(255,170,110)" value={fractions?.reflected} />
        <Readout label={t("transmitted")} side="→" color="rgb(124,160,255)" value={fractions?.transmitted} />
        <button
          type="button"
          onClick={onReplay}
          className="ml-auto rounded px-2 py-1 text-muted transition-colors hover:bg-surface hover:text-foreground"
        >
          ↻ {t("replay")}
        </button>
      </div>

      {(planeT !== null || packetT !== null) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-4 py-2 text-xs text-muted">
          {planeT !== null && (
            <span className="inline-flex items-baseline gap-1">
              <Tex>{`T(E(k_0))`}</Tex> ({t("planeWave")}) ={" "}
              <span className="font-mono text-foreground">{fx(planeT, 3)}</span>
            </span>
          )}
          {packetT !== null && (
            <span className="inline-flex items-baseline gap-1">
              <Tex>{`\\langle T(E)\\rangle`}</Tex> ({t("packetAveraged")}) ={" "}
              <span className="font-mono text-foreground">{fx(packetT, 3)}</span>
            </span>
          )}
          <span className="inline-flex items-baseline gap-1">
            <Tex>{`T`}</Tex> ({t("measured")}) ={" "}
            <span className="font-mono text-foreground">
              {isFinished && fractions ? fx(fractions.transmitted, 3) : "…"}
            </span>
          </span>
        </div>
      )}
    </>
  );
}

function Readout({
  label,
  side,
  color,
  value,
}: {
  label: string;
  side: string;
  color: string;
  value?: number;
}) {
  const fx = useFixed();
  return (
    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-muted">
      <span
        aria-hidden
        className="inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span aria-hidden>{side}</span>
      {label} = <span className="text-foreground">{value !== undefined ? fx(value, 3) : "–"}</span>
    </span>
  );
}

function Spinner() {
  return (
    <span
      aria-hidden
      className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-muted border-t-foreground"
    />
  );
}

function trapz(y: number[], x: number[], start: number, end: number): number {
  let sum = 0;
  for (let i = start; i < end; i++) {
    sum += ((y[i] + y[i + 1]) / 2) * (x[i + 1] - x[i]);
  }
  return sum;
}

function sizeCanvas(canvas: HTMLCanvasElement) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function draw(
  canvas: HTMLCanvasElement | null,
  metadata: { x: number[] },
  frames: { probability_density: number[] }[],
  frameIdx: number,
  bounds: { leftIdx: number; rightIdx: number; viewLo: number; viewHi: number },
  labels: { reflected: string; transmitted: string },
) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  const x = metadata.x;
  const { viewLo, viewHi } = bounds;
  const xMin = x[viewLo];
  const xMax = x[viewHi];
  const xToPx = (v: number) => ((v - xMin) / (xMax - xMin)) * w;
  const xLeftPx = xToPx(x[bounds.leftIdx]);
  const xRightPx = xToPx(x[bounds.rightIdx]);

  // Static background zones
  ctx.fillStyle = "rgba(255,170,110,0.07)";
  ctx.fillRect(0, 0, xLeftPx, h);
  ctx.fillStyle = "rgba(124,160,255,0.07)";
  ctx.fillRect(xRightPx, 0, w - xRightPx, h);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(xLeftPx, 0, xRightPx - xLeftPx, h);

  ctx.fillStyle = "rgba(200,205,215,0.55)";
  ctx.font = '600 10px var(--font-geist-mono), ui-monospace, monospace';
  ctx.textAlign = "left";
  ctx.fillText(`← ${labels.reflected}`, 8, 14);
  ctx.textAlign = "right";
  ctx.fillText(`${labels.transmitted} →`, w - 8, 14);

  const frame = frames[Math.min(frameIdx, frames.length - 1)];
  if (!frame) return;
  const prob = frame.probability_density;

  const padTop = 24;
  const probArea = h - padTop - 10;

  // One shared vertical scale across the whole grid, so the two sides are
  // directly comparable: the transmitted lobe really is a fraction of the
  // reflected one. Scaling each side independently would be a lie.
  let pMax = 0;
  for (const p of prob) if (p > pMax) pMax = p;
  const toY = (p: number) => padTop + probArea - (p / (pMax || 1)) * probArea;

  const drawSegment = (
    startIdx: number,
    endIdx: number,
    stroke: string,
    fillNear: string,
    fillFar: string,
  ) => {
    if (endIdx <= startIdx) return;

    const gradient = ctx.createLinearGradient(0, padTop, 0, padTop + probArea);
    gradient.addColorStop(0, fillNear);
    gradient.addColorStop(1, fillFar);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(xToPx(x[startIdx]), padTop + probArea);
    for (let k = startIdx; k <= endIdx; k++) ctx.lineTo(xToPx(x[k]), toY(prob[k]));
    ctx.lineTo(xToPx(x[endIdx]), padTop + probArea);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.75;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let k = startIdx; k <= endIdx; k++) {
      const px = xToPx(x[k]);
      const py = toY(prob[k]);
      if (k === startIdx) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };

  drawSegment(
    viewLo,
    bounds.leftIdx,
    "rgba(255,170,110,0.95)",
    "rgba(255,170,110,0.45)",
    "rgba(255,170,110,0.03)",
  );
  drawSegment(
    bounds.rightIdx,
    viewHi,
    "rgba(124,160,255,0.98)",
    "rgba(124,160,255,0.55)",
    "rgba(124,160,255,0.03)",
  );
}
