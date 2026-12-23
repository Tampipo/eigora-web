// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// The printable one-page summary of each chapter. It copies nothing: for each
// module it names display equations by a fragment of their LaTeX, and
// summaryFormulas() pulls them out of the module's own MDX, in the reader's
// language, at build time. Edit a page and its sheet follows; remove an
// equation the sheet relies on and the build fails instead of printing a
// stale formula.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Chapter, ModuleId } from "@/lib/course";
import { CHAPTER_MODULES, slugOf } from "@/lib/course";

/** For each module, fragments identifying the equations to show, in order. */
export const SUMMARY_PICKS: Record<ModuleId, string[]> = {
  "qm/schrodinger": ["|\\psi(t)\\rangle = \\sum_n c_n(0)", "\\hat{H} |\\phi\\rangle = E |\\phi\\rangle"],
  "qm/measurement": ["\\langle \\hat A \\rangle = \\sum_n", "P(a_n) = \\sum_k"],
  "qm/maser": ["\\hat H = \\begin{pmatrix}", "P_R(t) ="],
  "qm/wavefunctions": ["\\psi(x) = \\langle x | \\psi \\rangle", "\\langle x | p \\rangle ="],
  "qm/harmonic": ["E_n = \\hbar\\omega", "\\sigma_0 ="],
  "qm/well-bound-states": ["X^2 + Y^2 = R^2", "Y = X\\tan X", "N = \\left\\lfloor"],
  "qm/barrier": ["\\sinh^2", "T_{\\text{eff}} ="],
  "qm/well-2d": ["E_{n_1 n_2} ="],
  "qm/orbitals": ["\\psi_{nlm}(r,\\theta,\\phi) ="],
  "qm/spin": ["e^{i\\varphi}\\sin", "\\langle \\sigma_n \\rangle"],
  "statphys/ensembles": ["Z = \\sum_i", "\\langle E\\rangle = -", "C = \\frac{\\partial"],
  "statphys/coexistence": ["(T) = \\mu_{\\text{ga", // gas / gaz
    "\\frac{d\\log P}{d(1/T)}"],
  "statphys/ising": ["E = -J", "T_c ="],
  "statphys/monte-carlo": ["\\bar n(\\varepsilon) =", "\\mu \\approx T_F"],
  "em/light": ["E(t) =", "I = |E_1 + E_2|^2"],
  "em/propagation": ["E(x, z) = \\int F", "a \\approx"],
  "em/approximations": ["r = \\sqrt", "F\\!\\left("],
  "em/polarisation": ["\\vec E = \\begin{pmatrix} E_x", "I = I_0\\cos^2"],
  "em/maxwell": ["\\oint \\vec E", "\\vec E = -\\frac{\\partial \\vec A}"],
  "em/radiation": ["\\vec A(\\vec r) =", "\\frac{I(\\theta)}"],
  "em/diffraction": ["I(\\theta) =", "z \\gg"],
  "em/array": ["\\frac{I(\\theta)}", "\\sin\\theta_0"],
  "em/crystal": ["\\vec k_d - \\vec k_i", "2a\\sin"],
};

function displayEquations(source: string): string[] {
  return [...source.matchAll(/\$\$([\s\S]+?)\$\$/g)].map((m) =>
    // One line, and no trailing sentence punctuation from the prose.
    m[1].replace(/\s+/g, " ").trim().replace(/[,.]$/, "").trim(),
  );
}

export function summaryFormulas(locale: string, chapter: Chapter): { id: ModuleId; formulas: string[] }[] {
  return CHAPTER_MODULES[chapter].map((slug) => {
    const id = `${chapter}/${slug}` as ModuleId;
    const path = join(process.cwd(), "content", locale, chapter, `${slugOf(id)}.mdx`);
    const equations = displayEquations(readFileSync(path, "utf8"));
    const formulas = (SUMMARY_PICKS[id] ?? []).map((fragment) => {
      const found = equations.find((eq) => eq.includes(fragment));
      if (!found) {
        throw new Error(`summary: no display equation containing ${JSON.stringify(fragment)} in ${path}`);
      }
      return found;
    });
    return { id, formulas };
  });
}
