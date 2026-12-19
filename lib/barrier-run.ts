// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// Turns the four physical knobs of the barrier page into a solver request:
// where the packet starts, how long to run, and on which grid. Numerical setup
// only -- the evolution and every transmission figure come from the API.
//
// Atomic units (hbar = m = 1): E(k0) = k0^2 / 2, and the Gaussian packet of
// width sigma has momentum spread dk = 1 / (2 sigma).
//
// Checked against the API over the corners of BARRIER_RANGES (Dec. 2026): the
// measured transmitted fraction matches the packet-averaged <T(E)> to within
// 0.004, with less than 3e-4 of probability near the grid edges, and each run
// takes under half a second.

export interface BarrierKnobs {
  /** Energy at the packet's central wave number, E(k0). */
  E: number;
  /** Barrier height. */
  V0: number;
  /** Barrier width. */
  a: number;
  /** Spatial width of the packet. */
  sigma: number;
}

export const BARRIER_RANGES: Record<keyof BarrierKnobs, { min: number; max: number; step: number }> = {
  // E >= 2 keeps k0 >= 2 >= 4 dk for every sigma >= 1: below that, a visible
  // share of the packet has k near 0, never reaches the barrier in any
  // reasonable time, and the energy average itself stops being meaningful.
  E: { min: 2, max: 6, step: 0.05 },
  V0: { min: 1, max: 8, step: 0.1 },
  a: { min: 0.3, max: 2, step: 0.05 },
  sigma: { min: 1, max: 3, step: 0.05 },
};

export const BARRIER_DEFAULTS: BarrierKnobs = { E: 2, V0: 3, a: 1, sigma: 1 };

const N_POINTS = 2048; // the API's maximum

export function barrierRun({ E, V0, a, sigma }: BarrierKnobs) {
  const k0 = Math.sqrt(2 * E);
  const dk = 1 / (2 * sigma);
  // Fastest component worth tracking (3.5 dk out in the Gaussian tail).
  const vMax = k0 + 3.5 * dk;

  // Start clear of the barrier, by 4 sigma plus a margin.
  const x0 = -(a / 2 + 4 * sigma + 3);
  // Long enough for the centre of the transmitted lobe to sit well past the
  // barrier, with 30% extra for the slower components.
  const tMax = (1.3 * (Math.abs(x0) + a / 2 + 4 * sigma + 6)) / k0;

  // The FFT wraps anything reaching the grid edge, so the grid must hold the
  // fastest transmitted front on the right, and on the left the fastest
  // reflected front (it turns back at the barrier) or the packet's own tail.
  const wantMax = x0 + 4 * sigma + vMax * tMax + 2;
  const wantMin = Math.min(x0 - 4 * sigma, Math.abs(x0) - 4 * sigma - a - vMax * tMax) - 2;

  // Align the grid on the barrier: the solver puts V0 on every point with
  // |x| <= a/2, so a grid that ignores the edges gets the width wrong by up to
  // one spacing -- a 0.02 to 0.05 error in T for thin barriers. With dx = a/M
  // (M even) and the points at half-integer multiples of dx, exactly M points
  // fall inside, and the edges sit halfway between two of them.
  // M is rounded down, so dx only grows and the grid still covers [wantMin, wantMax].
  const dx0 = (wantMax - wantMin) / (N_POINTS - 1);
  const M = Math.max(2, 2 * Math.floor(a / dx0 / 2));
  const dx = a / M;
  const xMin = (Math.floor(wantMin / dx - 0.5) + 0.5) * dx;
  const xMax = xMin + (N_POINTS - 1) * dx;

  // Split-operator steps: the barrier's sharp edges feed components up to the
  // grid's Nyquist wave number pi/dx, whose kinetic phase per step is
  // (pi/dx)^2 dt / 2. Too large and the density picks up a point-to-point
  // ripple (6 to 12% of the peak at dt = 0.005 to 0.01 on this grid). With
  // dt = dx^2 that phase stays at pi^2/2 and the ripple below 0.05%.
  const dt = Math.round(Math.min(0.005, dx * dx) * 1e6) / 1e6;

  // What to draw: the barrier with room for both lobes, not the whole grid.
  // At tMax the lobe centres sit near +-(k0 tMax - |x0|) = +-(1.6 (a/2 + 4
  // sigma) + 8.7), whatever the energy, and each lobe has spread to
  // sigma(t) = sigma sqrt(1 + (t / 2 sigma^2)^2).
  const spread = sigma * Math.sqrt(1 + (tMax / (2 * sigma * sigma)) ** 2);
  const half = 1.6 * (a / 2 + 4 * sigma) + 8.7 + 3 * spread;

  return {
    params: { height: V0, width: a, x0: 0 },
    wavepacket: { x0, k0, sigma },
    tMax: Math.round(tMax * 1000) / 1000,
    dt,
    grid: { x_min: xMin, x_max: xMax, n_points: N_POINTS },
    view: [Math.max(xMin, -half), Math.min(xMax, half)] as [number, number],
  };
}

/** Clamp to the range and snap to the step, for values read from a URL. */
export function sanitizeKnob(key: keyof BarrierKnobs, raw: number): number {
  const { min, max, step } = BARRIER_RANGES[key];
  const clamped = Math.min(max, Math.max(min, raw));
  const snapped = min + Math.round((clamped - min) / step) * step;
  return Math.round(snapped * 1000) / 1000;
}
