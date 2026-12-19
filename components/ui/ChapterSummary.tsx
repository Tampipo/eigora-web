// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// One printable page per chapter: every module in reading order, its one-line
// summary and the equations lib/summary.ts picks from its own MDX.

import { getTranslations } from "next-intl/server";

import { ModuleLink } from "@/components/ui/Course";
import { Tex } from "@/components/ui/Tex";
import { Link } from "@/i18n/navigation";
import { chapterSteps, slugOf, type Chapter } from "@/lib/course";
import { summaryFormulas } from "@/lib/summary";

export async function ChapterSummary({ chapter, locale }: { chapter: Chapter; locale: string }) {
  const t = await getTranslations();
  const byId = new Map(summaryFormulas(locale, chapter).map((m) => [m.id, m.formulas]));
  const order = chapterSteps(chapter).flat();

  return (
    <article className="summary-sheet space-y-6 print:space-y-2 print:text-[9pt]">
      <header className="space-y-2 print:space-y-0">
        <p className="eyebrow print:hidden">{t(`${chapter}.index.heading`)}</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight text-foreground print:text-[16pt]">
          {t("course.summary.title", { chapter: t(`${chapter}.index.heading`) })}
        </h1>
        <p className="text-muted print:hidden">{t("course.summary.intro")}</p>
        <p className="flex gap-4 text-sm print:hidden">
          <Link href={`/${chapter}` as never} className="text-accent hover:underline">
            {t("course.summary.back")}
          </Link>
        </p>
      </header>

      <ol className="grid gap-x-8 gap-y-4 sm:grid-cols-2 print:grid-cols-2 print:gap-y-1">
        {order.map((id) => (
          <li key={id} className="break-inside-avoid space-y-1">
            <h2 className="text-base font-medium print:text-[10.5pt]">
              <ModuleLink id={id} className="text-foreground hover:text-accent" />
            </h2>
            <p className="text-sm text-muted print:text-[9pt]">
              {t(`${chapter}.modules.${slugOf(id)}.summary`)}
            </p>
            {/* Inline mode with \displaystyle, not block mode: KaTeX can break
                an inline formula after a relation or a comma, so a long
                equation wraps in its column instead of being cut off. */}
            <div className="space-y-2 pt-1 text-center print:space-y-1">
              {(byId.get(id) ?? []).map((formula) => (
                <p key={formula}>
                  <Tex>{`\\displaystyle ${formula}`}</Tex>
                </p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
