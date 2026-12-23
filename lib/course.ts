// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// The course structure: which module builds on which. It drives the plan on
// the chapter index pages, the prerequisites box on each lesson, the reading
// paths on the "where to start" page, and the bridge to the next page.
//
// Each module declares only what it *directly* requires; what it unlocks is
// derived (the reverse edges), so the two can never disagree. Building the
// steps below throws on a cycle or an unknown module, which fails the build.

import { EM_MODULES } from "@/lib/em-modules";
import { QM_MODULES } from "@/lib/qm-modules";
import { STATPHYS_MODULES } from "@/lib/statphys-modules";
import type { Localized } from "@/lib/quiz";

export type QmModule = (typeof QM_MODULES)[number];
export type StatphysModule = (typeof STATPHYS_MODULES)[number];
export type EmModule = (typeof EM_MODULES)[number];
export type Chapter = "qm" | "statphys" | "em";
export type ModuleId = `qm/${QmModule}` | `statphys/${StatphysModule}` | `em/${EmModule}`;

export const CHAPTER_MODULES: Record<Chapter, readonly string[]> = {
  qm: QM_MODULES,
  statphys: STATPHYS_MODULES,
  em: EM_MODULES,
};

/** Direct prerequisites, following the reading order argued in qm-modules.ts
 *  and statphys-modules.ts. */
export const REQUIRES: Record<ModuleId, ModuleId[]> = {
  "qm/schrodinger": [],
  // The Born rule and collapse, which the eigen-decomposition already assumed.
  "qm/measurement": ["qm/schrodinger"],
  // Two-level system: diagonalised as in schrodinger, read as in measurement.
  "qm/maser": ["qm/measurement"],
  // psi(x) as the position-basis coefficients of that same decomposition.
  "qm/wavefunctions": ["qm/measurement"],
  // Eigenstates, superposition and wavepackets in a first 1D potential.
  "qm/harmonic": ["qm/wavefunctions"],
  // Parity and counting, on psi(x).
  "qm/well-bound-states": ["qm/wavefunctions"],
  // The unbound counterpart, reusing the wavepackets of harmonic.
  "qm/barrier": ["qm/well-bound-states", "qm/harmonic"],
  // Separability and degeneracy, starting from the 1D wells.
  "qm/well-2d": ["qm/well-bound-states"],
  // Builds straight on well-2d's separability and degeneracy.
  "qm/orbitals": ["qm/well-2d"],
  // A different formalism (no wavefunction), on the measurement postulates.
  "qm/spin": ["qm/measurement"],

  // The exact partition-function sum: the reference for the rest.
  "statphys/ensembles": [],
  // Two exactly summed systems side by side.
  "statphys/coexistence": ["statphys/ensembles"],
  // Where exact summation stops and sampling starts.
  "statphys/ising": ["statphys/ensembles"],
  // The same sampler, on a quantum gas.
  "statphys/monte-carlo": ["statphys/ising"],

  "em/light": [],
  "em/propagation": ["em/light"],
  "em/approximations": ["em/propagation"],
  "em/polarisation": ["em/light"],
  "em/maxwell": ["em/polarisation"],
  "em/radiation": ["em/maxwell", "em/approximations"],
  // The far pattern is where the plane waves of the slits come apart.
  "em/diffraction": ["em/propagation"],
  "em/array": ["em/radiation"],
  // Atoms are antennas whose delays are set by the light that reaches them.
  "em/crystal": ["em/array"],
};

export function chapterOf(id: ModuleId): Chapter {
  return id.split("/")[0] as Chapter;
}

export function slugOf(id: ModuleId): string {
  return id.split("/")[1];
}

export function unlocks(id: ModuleId): ModuleId[] {
  return (Object.keys(REQUIRES) as ModuleId[]).filter((m) => REQUIRES[m].includes(id));
}

/**
 * The modules of a chapter in steps: a module sits one step after the latest
 * of its prerequisites (within the chapter), so everything a module needs is
 * in an earlier step. Within a step, the chapter's reading order is kept.
 */
export function chapterSteps(chapter: Chapter): ModuleId[][] {
  const ids = CHAPTER_MODULES[chapter].map((slug) => `${chapter}/${slug}` as ModuleId);
  const depth = new Map<ModuleId, number>();
  const visiting = new Set<ModuleId>();

  const depthOf = (id: ModuleId): number => {
    const known = depth.get(id);
    if (known !== undefined) return known;
    if (!(id in REQUIRES)) throw new Error(`course: unknown module ${id}`);
    if (visiting.has(id)) throw new Error(`course: dependency cycle through ${id}`);
    visiting.add(id);
    const inChapter = REQUIRES[id].filter((r) => {
      if (!(r in REQUIRES)) throw new Error(`course: ${id} requires unknown ${r}`);
      return chapterOf(r) === chapter;
    });
    const d = inChapter.length === 0 ? 0 : 1 + Math.max(...inChapter.map(depthOf));
    visiting.delete(id);
    depth.set(id, d);
    return d;
  };

  const steps: ModuleId[][] = [];
  for (const id of ids) {
    const d = depthOf(id);
    (steps[d] ??= []).push(id);
  }
  return steps;
}

// Fail at import, hence at build time, rather than on a visitor's page.
chapterSteps("qm");
chapterSteps("statphys");
chapterSteps("em");

/** Extra data for the pages that follow the lesson template. */
export interface TemplatePage {
  /** Background from outside the site (maths, earlier courses). */
  background: Localized[];
  /** The page this one prepares, along the phase-1 chain. */
  next: ModuleId | null;
}

export const TEMPLATE_PAGES: Partial<Record<ModuleId, TemplatePage>> = {
  "qm/schrodinger": {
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
    next: "qm/well-bound-states",
  },
  "qm/well-bound-states": {
    background: [
      {
        fr: "Équations différentielles linéaires d'ordre 2 à coefficients constants",
        en: "Second-order linear differential equations with constant coefficients",
      },
    ],
    next: "qm/barrier",
  },
  "qm/barrier": {
    background: [
      {
        fr: "Transformée de Fourier d'une gaussienne",
        en: "Fourier transform of a Gaussian",
      },
    ],
    next: "qm/well-2d",
  },
  "em/light": {
    background: [
      {
        fr: "Nombres complexes : module, argument, exponentielle",
        en: "Complex numbers: modulus, argument, exponential",
      },
    ],
    next: "em/propagation",
  },
  "em/propagation": {
    background: [
      {
        fr: "Transformée de Fourier : écrire une fonction comme une somme d'exponentielles",
        en: "Fourier transform: writing a function as a sum of exponentials",
      },
    ],
    next: "em/approximations",
  },
  "em/approximations": {
    background: [
      {
        fr: "Développement limité d'une racine carrée",
        en: "Expansion of a square root",
      },
    ],
    next: "em/diffraction",
  },
  "em/polarisation": {
    background: [
      {
        fr: "Projection d'un vecteur, matrice de rotation",
        en: "Projection of a vector, rotation matrix",
      },
    ],
    next: "em/maxwell",
  },
  "em/maxwell": {
    background: [
      {
        fr: "Flux d'un champ à travers une surface, circulation le long d'une boucle",
        en: "Flux of a field through a surface, circulation around a loop",
      },
      {
        fr: "Divergence, rotationnel et gradient",
        en: "Divergence, curl and gradient",
      },
    ],
    next: "em/radiation",
  },
  "em/radiation": {
    background: [
      {
        fr: "Transformée de Fourier d'une porte",
        en: "Fourier transform of a rectangular function",
      },
    ],
    next: "em/array",
  },
  "em/diffraction": {
    background: [
      {
        fr: "Interférences de deux ondes : différence de marche et phase",
        en: "Interference of two waves: path difference and phase",
      },
      {
        fr: "Transformée de Fourier d'une porte",
        en: "Fourier transform of a rectangular function",
      },
    ],
    next: "em/crystal",
  },
  "em/array": {
    background: [
      {
        fr: "Interférences de deux ondes : différence de marche et phase",
        en: "Interference of two waves: path difference and phase",
      },
      {
        fr: "Somme d'une suite géométrique",
        en: "Sum of a geometric series",
      },
    ],
    next: "em/crystal",
  },
  "em/crystal": {
    background: [
      {
        fr: "Produit scalaire, différence de deux vecteurs",
        en: "Dot product, difference of two vectors",
      },
    ],
    next: null,
  },
};

/** Reading paths for the "where to start" page. A proposal, to be validated. */
export interface ReadingPath {
  id: string;
  title: Localized;
  audience: Localized;
  modules: ModuleId[];
}

export const READING_PATHS: ReadingPath[] = [
  {
    id: "l3",
    title: { fr: "Parcours L3 : les bases", en: "Undergraduate path: the basics" },
    audience: {
      fr: "Premier cours de mécanique quantique : postulats, fonctions d'onde et potentiels à une dimension.",
      en: "A first quantum mechanics course: postulates, wave functions and one-dimensional potentials.",
    },
    modules: [
      "qm/schrodinger",
      "qm/measurement",
      "qm/wavefunctions",
      "qm/harmonic",
      "qm/well-bound-states",
      "qm/barrier",
      "qm/well-2d",
    ],
  },
  {
    id: "m1",
    title: { fr: "Parcours M1 : approfondir", en: "Graduate path: going further" },
    audience: {
      fr: "Après un premier cours : systèmes à deux niveaux, spin, orbitales, puis physique statistique.",
      en: "After a first course: two-level systems, spin, orbitals, then statistical physics.",
    },
    modules: [
      "qm/maser",
      "qm/spin",
      "qm/orbitals",
      "statphys/ensembles",
      "statphys/coexistence",
      "statphys/ising",
      "statphys/monte-carlo",
    ],
  },
];

/** Every module listed in a path, followed by what it requires that is missing
 *  from the path and earlier in it: a path must be readable in its order. */
export function pathGaps(path: ReadingPath): { module: ModuleId; missing: ModuleId[] }[] {
  return path.modules.map((m, i) => ({
    module: m,
    missing: REQUIRES[m].filter((r) => !path.modules.slice(0, i).includes(r)),
  }));
}
