// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// Checks the pages that follow the lesson template (any MDX page using
// <Prerequisites>) against it:
//   1. the template parts appear in order: prerequisites, entry test,
//      prediction, then the first simulation, the check after it, ...,
//      exercises, pitfall, bridge;
//   2. the en and fr versions use the same components in the same order.
// Run with `npm run check:course`. Exits non-zero on any problem.

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const LOCALES = ["en", "fr"];
const ROOT = "content";
// Components that are part of the page's furniture, not simulations.
const NOT_SIMULATIONS = new Set([
  "Prerequisites",
  "Quiz",
  "Theory",
  "Pitfall",
  "Bridge",
  "Tex",
  "Video",
  "FormulaBlock",
  "CodeCell",
]);

/** Top-level JSX components in document order, as short markers. */
function markers(source) {
  const out = [];
  // Only opening tags at the start of a line: inline <Tex> inside captions is
  // indented, and nested tags inside props never start a line.
  for (const m of source.matchAll(/^<([A-Z][A-Za-z0-9]*)([^>]*)/gm)) {
    const [, name, attrs] = m;
    if (name === "Quiz") {
      const part = /part="([a-z]+)"/.exec(attrs)?.[1] ?? "?";
      out.push(`Quiz:${part}`);
    } else {
      out.push(name);
    }
  }
  return out;
}

function checkOrder(page, list) {
  const problems = [];
  const at = (m) => list.indexOf(m);
  const firstSim = list.findIndex((m) => !NOT_SIMULATIONS.has(m.split(":")[0]));
  const required = [
    "Prerequisites",
    "Quiz:entry",
    "Quiz:trap",
    "Quiz:check",
    "Quiz:exercises",
    "Pitfall",
    "Bridge",
  ];
  for (const m of required) {
    if (at(m) < 0) problems.push(`${page}: missing <${m.replace(":", ' part="')}${m.includes(":") ? '"' : ""}>`);
  }
  const chain = [
    ["Prerequisites", "Quiz:entry"],
    ["Quiz:entry", "Quiz:trap"],
    ["Quiz:check", "Quiz:exercises"],
    ["Quiz:exercises", "Pitfall"],
    ["Pitfall", "Bridge"],
  ];
  for (const [a, b] of chain) {
    if (at(a) >= 0 && at(b) >= 0 && at(a) > at(b)) problems.push(`${page}: ${a} must come before ${b}`);
  }
  if (firstSim >= 0 && at("Quiz:trap") > firstSim) {
    problems.push(`${page}: the prediction must come before the first simulation (${list[firstSim]})`);
  }
  if (firstSim >= 0 && at("Quiz:check") >= 0 && at("Quiz:check") < firstSim) {
    problems.push(`${page}: the check must come after the simulation`);
  }
  if (firstSim >= 0 && at("Quiz:exercises") >= 0 && at("Quiz:exercises") < firstSim) {
    problems.push(`${page}: the exercises must come after the simulation`);
  }
  if (at("Bridge") >= 0 && at("Bridge") !== list.length - 1) {
    problems.push(`${page}: <Bridge> must close the page`);
  }
  return problems;
}

const problems = [];
let checked = 0;
for (const subject of readdirSync(join(ROOT, "en"))) {
  const dir = join(ROOT, "en", subject);
  if (!existsSync(dir) || subject === "legal") continue;
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".mdx"))) {
    const perLocale = Object.fromEntries(
      LOCALES.map((loc) => {
        const path = join(ROOT, loc, subject, file);
        return [loc, existsSync(path) ? readFileSync(path, "utf8") : null];
      }),
    );
    if (!Object.values(perLocale).some((s) => s && s.includes("<Prerequisites"))) continue;
    checked++;
    const lists = {};
    for (const loc of LOCALES) {
      const page = `${loc}/${subject}/${file}`;
      if (perLocale[loc] === null) {
        problems.push(`${page}: missing`);
        continue;
      }
      lists[loc] = markers(perLocale[loc]);
      problems.push(...checkOrder(page, lists[loc]));
    }
    if (lists.en && lists.fr && lists.en.join() !== lists.fr.join()) {
      problems.push(
        `${subject}/${file}: en and fr differ\n  en: ${lists.en.join(" ")}\n  fr: ${lists.fr.join(" ")}`,
      );
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s) in ${checked} template page(s).`);
  process.exit(1);
}
console.log(`${checked} template page(s) follow the template, en and fr in step.`);
