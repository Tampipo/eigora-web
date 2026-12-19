// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// The course structure for the pages that follow the lesson template: what
// each page assumes, and where it leads. <Prerequisites> and <Bridge> read it,
// and scripts/check-course-pages.mjs checks the pages against it.
//
// Phase 1 covers three pages; the other modules join as they adopt the
// template, at which point this also becomes the dependency graph that
// replaces the tag filter.

import type { QM_MODULES } from "@/lib/qm-modules";
import type { Localized } from "@/lib/quiz";

export type QmModule = (typeof QM_MODULES)[number];

export interface CoursePage {
  /** Earlier modules this page builds on, linked by title. */
  requires: QmModule[];
  /** Background from outside the site (maths, earlier courses). */
  background: Localized[];
  /** The page this one prepares. */
  next: QmModule | null;
}

export const COURSE: Partial<Record<QmModule, CoursePage>> = {
  schrodinger: {
    requires: [],
    background: [
      {
        fr: "Algèbre linéaire : valeurs propres, vecteurs propres, produit scalaire",
        en: "Linear algebra: eigenvalues, eigenvectors, inner product",
      },
      {
        fr: "Nombres complexes : module, argument, exponentielle $e^{i\\theta}$",
        en: "Complex numbers: modulus, argument, the exponential $e^{i\\theta}$",
      },
    ],
    next: "well-bound-states",
  },
  "well-bound-states": {
    requires: ["schrodinger", "wavefunctions"],
    background: [
      {
        fr: "Équations différentielles linéaires d'ordre 2 à coefficients constants",
        en: "Second-order linear differential equations with constant coefficients",
      },
    ],
    next: "barrier",
  },
  barrier: {
    requires: ["well-bound-states", "harmonic"],
    background: [
      {
        fr: "Transformée de Fourier d'une gaussienne",
        en: "Fourier transform of a Gaussian",
      },
    ],
    next: "well-2d",
  },
};

export function coursePage(slug: string): CoursePage | null {
  return COURSE[slug as QmModule] ?? null;
}
