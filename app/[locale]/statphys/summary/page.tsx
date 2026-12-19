// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { getTranslations, setRequestLocale } from "next-intl/server";

import { ChapterSummary } from "@/components/ui/ChapterSummary";
import { routing } from "@/i18n/routing";
import { pageMetadata } from "@/lib/metadata";

export default async function SummaryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ChapterSummary chapter="statphys" locale={locale} />;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const chapter = t("statphys.index.heading");
  return pageMetadata(
    locale,
    "/statphys/summary",
    t("course.summary.title", { chapter }),
    t("course.summary.intro"),
  );
}
