// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// "Where to start": the reading paths of lib/course.ts, each with what it
// assumes from outside itself, computed from the dependency graph.

import { getTranslations, setRequestLocale } from "next-intl/server";

import { ModuleLink } from "@/components/ui/Course";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  READING_PATHS,
  REQUIRES,
  chapterOf,
  slugOf,
  type ModuleId,
} from "@/lib/course";
import { pageMetadata } from "@/lib/metadata";

export default async function StartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const loc = locale === "fr" ? "fr" : "en";

  return (
    <section className="animate-rise space-y-12">
      <header className="max-w-2xl space-y-4">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          {t("course.start.title")}
        </h1>
        <p className="text-lg leading-relaxed text-muted">{t("course.start.intro")}</p>
      </header>

      {READING_PATHS.map((path) => {
        // What the path needs that it does not teach itself, earlier in its order.
        const assumed = [
          ...new Set(
            path.modules.flatMap((m) => REQUIRES[m].filter((r) => !path.modules.includes(r))),
          ),
        ] as ModuleId[];
        return (
          <article key={path.id} className="max-w-3xl space-y-4">
            <h2 className="font-serif text-2xl font-medium tracking-tight text-foreground">
              {path.title[loc]}
            </h2>
            <p className="text-muted">{path.audience[loc]}</p>
            {assumed.length > 0 && (
              <p className="text-sm text-muted">
                {t("course.start.assumes")}{" "}
                {assumed.map((r, i) => (
                  <span key={r}>
                    {i > 0 && ", "}
                    <ModuleLink id={r} />
                  </span>
                ))}
              </p>
            )}
            <ol className="space-y-2">
              {path.modules.map((id, i) => (
                <li key={id} className="card flex items-baseline gap-4 px-4 py-3">
                  <span className="font-mono text-xs tabular-nums text-faint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <ModuleLink id={id} className="font-medium text-foreground hover:text-accent" />
                    <span className="block text-sm text-muted">
                      {t(`${chapterOf(id)}.modules.${slugOf(id)}.summary`)}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </article>
        );
      })}

      <p className="text-sm text-muted">
        {t("course.start.fullPlans")}{" "}
        <Link href="/qm" className="text-accent hover:underline">
          {t("qm.index.heading")}
        </Link>
        {" · "}
        <Link href="/statphys" className="text-accent hover:underline">
          {t("statphys.index.heading")}
        </Link>
        {" · "}
        <Link href="/em" className="text-accent hover:underline">
          {t("em.index.heading")}
        </Link>
      </p>
    </section>
  );
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "course.start" });
  return pageMetadata(locale, "/start", t("title"), t("intro"));
}
