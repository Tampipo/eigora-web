// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

// The barrier simulation's last finished run, for the slider tasks on the same
// page to check against. Kept in the browser only, never sent anywhere.

import {
  BARRIER_DEFAULTS,
  sanitizeKnob,
  type BarrierKnobs,
} from "@/lib/barrier-run";

export interface BarrierResult {
  knobs: BarrierKnobs;
  /** T(E(k0)), plane wave at the packet's central energy. */
  planeT: number | null;
  /** <T(E)>, averaged over the packet. */
  packetT: number | null;
  /** Transmitted fraction measured at the end of the run. */
  measuredT: number;
}

const EVENT = "eigora:barrier-result";
let last: BarrierResult | null = null;

export function publishBarrierResult(result: BarrierResult) {
  last = result;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: result }));
}

export function lastBarrierResult(): BarrierResult | null {
  return last;
}

export function onBarrierResult(listener: (r: BarrierResult) => void): () => void {
  const handler = (e: Event) => listener((e as CustomEvent<BarrierResult>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

/** The knobs a shared link carries, as the simulation itself reads them. */
export function knobsFromUrl(): BarrierKnobs {
  const sp = new URLSearchParams(window.location.search);
  const knobs = { ...BARRIER_DEFAULTS };
  for (const key of Object.keys(knobs) as (keyof BarrierKnobs)[]) {
    const raw = sp.get(key);
    const value = raw === null ? NaN : Number(raw);
    if (Number.isFinite(value)) knobs[key] = sanitizeKnob(key, value);
  }
  return knobs;
}

export function sameKnobs(a: BarrierKnobs, b: BarrierKnobs): boolean {
  return a.E === b.E && a.V0 === b.V0 && a.a === b.a && a.sigma === b.sigma;
}
