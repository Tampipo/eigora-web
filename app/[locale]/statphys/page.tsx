// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { getTranslations, setRequestLocale } from "next-intl/server";
import { CoursePlan } from "@/components/ui/CoursePlan";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/metadata";

export default async function StatphysIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("statphys");

  const tc = await getTranslations("course");

  return (
    <section className="animate-rise space-y-10">
      <header className="max-w-2xl space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
          {t("index.heading")}
        </p>
        <h1 className="font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          {t("index.heading")}
        </h1>
        <p className="text-lg leading-relaxed text-muted">{t("index.intro")}</p>
        <p className="text-sm leading-relaxed text-faint">
          {t("index.readingOrder")}
        </p>
        <p className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <Link href="/start" className="font-medium text-accent hover:underline">
            {tc("start.link")} →
          </Link>
          <Link href="/statphys/summary" className="font-medium text-accent hover:underline">
            {tc("summary.link")} →
          </Link>
        </p>
      </header>

      <CoursePlan chapter="statphys" />
    </section>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "statphys.index" });
  return pageMetadata(locale, "/statphys", t("heading"), t("intro"));
}
