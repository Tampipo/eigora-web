// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// A chapter's modules laid out as a reading plan: steps derived from the
// dependency graph in lib/course.ts, each module one step after the latest of
// its prerequisites, with those prerequisites named under its card. Replaces
// the tag filter on the chapter index pages. Server-rendered, no JavaScript.

import { Fragment } from "react";
import { useTranslations } from "next-intl";

import { ModuleCard } from "@/components/ui/ModuleCard";
import { ModuleLink } from "@/components/ui/Course";
import {
  CHAPTER_MODULES,
  REQUIRES,
  chapterSteps,
  slugOf,
  type Chapter,
} from "@/lib/course";

export function CoursePlan({ chapter }: { chapter: Chapter }) {
  const t = useTranslations();
  const steps = chapterSteps(chapter);
  const order = CHAPTER_MODULES[chapter];

  return (
    <ol className="space-y-10" aria-label={t("course.plan.label")}>
      {steps.map((ids, s) => (
        <li key={s} className="relative border-l border-border pl-6">
          <span
            aria-hidden
            className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border border-accent bg-background"
          />
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            {t("course.plan.step", { n: s + 1 })}
            {s === 0 && (
              <span className="ml-2 normal-case tracking-normal text-faint">
                {t("course.plan.startHere")}
              </span>
            )}
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ids.map((id) => {
              const slug = slugOf(id);
              const requires = REQUIRES[id];
              return (
                <li key={id} className="flex flex-col gap-2">
                  <ModuleCard
                    href={`/${chapter}/${slug}`}
                    index={order.indexOf(slug) + 1}
                    title={t(`${chapter}.modules.${slug}.title`)}
                    summary={t(`${chapter}.modules.${slug}.summary`)}
                  />
                  {requires.length > 0 && (
                    <p className="px-1 text-xs text-muted">
                      {t("course.plan.after")}{" "}
                      {requires.map((r, i) => (
                        <Fragment key={r}>
                          {i > 0 && ", "}
                          <ModuleLink id={r} />
                        </Fragment>
                      ))}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ol>
  );
}
