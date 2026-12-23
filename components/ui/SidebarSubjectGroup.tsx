"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { usePathname } from "@/i18n/navigation";
import { SidebarNavItem } from "./SidebarNavItem";

/** Module links shown per subject before the rest fold behind "Show more". */
export const SIDEBAR_MODULE_LIMIT = 5;

/**
 * One subject block in the sidebar, folded unless the reader is on one of its
 * pages (the heading opens and closes it): a heading, its first
 * SIDEBAR_MODULE_LIMIT module links, and — once a subject has more modules
 * than that — a "Show more" row linking straight to the subject's own index
 * page instead of listing every module here. Keeps the sidebar's height
 * bounded as subjects (quantum mechanics today, statistical physics etc.
 * later) and their module counts grow — add a subject by rendering another
 * of these in Sidebar.tsx, same as the qm one.
 */
export function SidebarSubjectGroup({
  heading,
  href,
  modules,
  showMoreLabel,
}: {
  heading: string;
  /** Subject index page, e.g. "/qm" — also where "Show more" points. */
  href: string;
  modules: { slug: string; label: string }[];
  showMoreLabel: string;
}) {
  const visible = modules.slice(0, SIDEBAR_MODULE_LIMIT);
  const hidden = modules.length - visible.length;
  const pathname = usePathname();
  const here = pathname === href || pathname.startsWith(href + "/");

  return (
    // React only writes `open` when `here` changes, so what the reader folds
    // or unfolds by hand stays that way until they move to another subject.
    <details open={here} className="group [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-faint transition-colors hover:text-foreground">
        <span aria-hidden className="inline-block transition-transform group-open:rotate-90">
          ▸
        </span>
        {heading}
      </summary>
      <div className="mt-1 space-y-0.5">
        {visible.map((m) => (
          <SidebarNavItem
            key={m.slug}
            href={`${href}/${m.slug}`}
            label={m.label}
            indent
          />
        ))}
        {hidden > 0 && (
          <SidebarNavItem href={href} label={showMoreLabel} indent />
        )}
      </div>
    </details>
  );
}
