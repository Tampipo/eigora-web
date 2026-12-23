// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// The fixed parts of the lesson template, used from the MDX:
//   <Prerequisites module="barrier" />   what the page assumes, with links
//                                        (chapter="em" outside the qm chapter)
//   <Theory title="...">...</Theory>      a derivation, folded by default
//   <Pitfall>...</Pitfall>                one common mistake to spot
//   <Bridge module="barrier">...</Bridge> what the page prepares, and the next
// Server components: they ship no JavaScript, and <Theory> is a native
// <details>, so everything reads without scripts.

import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { RichText } from "@/components/ui/RichText";
import {
  REQUIRES,
  TEMPLATE_PAGES,
  chapterOf,
  slugOf,
  type Chapter,
  type ModuleId,
} from "@/lib/course";

type Locale = "en" | "fr";

/** A link to a module, titled in the reader's language. */
export function ModuleLink({ id, className }: { id: ModuleId; className?: string }) {
  const t = useTranslations();
  return (
    <Link
      href={`/${chapterOf(id)}/${slugOf(id)}` as never}
      className={className ?? "text-accent hover:underline"}
    >
      {t(`${chapterOf(id)}.modules.${slugOf(id)}.title`)}
    </Link>
  );
}

export function Prerequisites({ chapter = "qm", module }: { chapter?: Chapter; module: string }) {
  const t = useTranslations();
  const locale = (useLocale() === "fr" ? "fr" : "en") as Locale;
  const id = `${chapter}/${module}` as ModuleId;
  const requires = REQUIRES[id] ?? [];
  const background = TEMPLATE_PAGES[id]?.background ?? [];
  if (requires.length === 0 && background.length === 0) return null;

  return (
    <aside
      aria-label={t("course.prerequisites")}
      className="not-prose my-8 rounded-xl border border-border bg-surface/40 px-5 py-4 text-sm"
    >
      <h3 className="text-base font-semibold text-foreground">{t("course.prerequisites")}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted marker:text-muted">
        {requires.map((r) => (
          <li key={r}>
            <ModuleLink id={r} />
          </li>
        ))}
        {background.map((item, i) => (
          <li key={i}>
            <RichText>{item[locale]}</RichText>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function Theory({ title, children }: { title: string; children: ReactNode }) {
  const t = useTranslations("course");
  return (
    <details className="group my-6 rounded-xl border border-border bg-surface/30 px-5 py-3 [&_summary::-webkit-details-marker]:hidden">
      <summary className="not-prose flex cursor-pointer list-none items-baseline gap-2 text-sm font-semibold text-foreground">
        <span aria-hidden className="inline-block transition-transform group-open:rotate-90">
          ▸
        </span>
        <RichText>{title}</RichText>
        <span className="text-xs font-normal text-muted">
          <span className="group-open:hidden">{t("theoryShow")}</span>
          <span className="hidden group-open:inline">{t("theoryHide")}</span>
        </span>
      </summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}

export function Pitfall({ children }: { children: ReactNode }) {
  const t = useTranslations("course");
  return (
    <aside
      aria-label={t("pitfall")}
      className="my-8 rounded-xl border border-amber-500/40 bg-amber-500/5 px-5 py-1"
    >
      <p className="not-prose mt-3 text-sm font-semibold text-foreground">
        <span aria-hidden>⚠ </span>
        {t("pitfall")}
      </p>
      {children}
    </aside>
  );
}

export function Bridge({
  chapter = "qm",
  module,
  children,
}: {
  chapter?: Chapter;
  module: string;
  children: ReactNode;
}) {
  const t = useTranslations();
  const next = TEMPLATE_PAGES[`${chapter}/${module}` as ModuleId]?.next ?? null;
  return (
    <aside
      aria-label={t("course.bridge")}
      className="my-10 rounded-xl border border-accent/40 bg-accent/5 px-5 py-1"
    >
      <p className="not-prose mt-3 text-sm font-semibold text-foreground">{t("course.bridge")}</p>
      {children}
      {next && (
        <p className="not-prose mb-3 text-sm">
          <Link
            href={`/${chapterOf(next)}/${slugOf(next)}` as never}
            className="font-semibold text-accent hover:underline"
          >
            {t("course.next", { title: t(`${chapterOf(next)}.modules.${slugOf(next)}.title`) })} →
          </Link>
        </p>
      )}
    </aside>
  );
}
