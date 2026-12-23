// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { EM_MODULES } from "@/lib/em-modules";
import { QM_MODULES } from "@/lib/qm-modules";
import { STATPHYS_MODULES } from "@/lib/statphys-modules";
import { TUTORIALS } from "@/lib/tutorials";
import { Wordmark } from "./Wordmark";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { SidebarNavItem } from "./SidebarNavItem";
import { SidebarSubjectGroup } from "./SidebarSubjectGroup";
import { SearchTrigger } from "./SearchTrigger";

export async function Sidebar() {
  const t = await getTranslations("nav");
  const site = await getTranslations("site");
  const qm = await getTranslations("qm.modules");
  const statphys = await getTranslations("statphys.modules");
  const em = await getTranslations("em.modules");
  const tutorials = await getTranslations("tutorials.modules");

  return (
    <aside className="print:hidden fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface/40 px-5 py-6 backdrop-blur-sm lg:flex">
      <Link href="/" className="group flex flex-col gap-1.5">
        <Wordmark size={30} />
        <span className="text-[11px] text-muted">{site("tagline")}</span>
      </Link>

      <div className="mt-7">
        <SearchTrigger label={t("search")} />
      </div>

      {/* Scrolls on its own, so that the language switch below stays in view. */}
      <nav className="-mx-1.5 mt-6 min-h-0 flex-1 space-y-4 overflow-y-auto px-1.5 text-sm">
        <div className="space-y-0.5">
          <SidebarNavItem href="/" label={t("home")} />
        </div>

        {/* One group per subject, in the order they are meant to be read. */}
        <SidebarSubjectGroup
          heading={t("qm")}
          href="/qm"
          modules={QM_MODULES.map((slug) => ({
            slug,
            label: qm(`${slug}.title`),
          }))}
          showMoreLabel={t("showMore")}
        />

        <SidebarSubjectGroup
          heading={t("statphys")}
          href="/statphys"
          modules={STATPHYS_MODULES.map((slug) => ({
            slug,
            label: statphys(`${slug}.title`),
          }))}
          showMoreLabel={t("showMore")}
        />

        <SidebarSubjectGroup
          heading={t("em")}
          href="/em"
          modules={EM_MODULES.map((slug) => ({
            slug,
            label: em(`${slug}.title`),
          }))}
          showMoreLabel={t("showMore")}
        />

        <SidebarSubjectGroup
          heading={t("tutorials")}
          href="/tutorials"
          modules={TUTORIALS.map((slug) => ({
            slug,
            label: tutorials(`${slug}.title`),
          }))}
          showMoreLabel={t("showMore")}
        />
      </nav>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-faint">
          Locale
        </span>
        <LocaleSwitcher />
      </div>
    </aside>
  );
}
