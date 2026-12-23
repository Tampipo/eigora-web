// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { ReactNode } from "react";

/**
 * The legend of a plot, written above it where it can wrap: on a phone Plotly's
 * own legend lands on the curves. `style` is the CSS border that looks like the
 * line.
 */
export function PlotLegend({ items }: { items: { name: ReactNode; style: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 px-2 pt-1 text-[11px] text-muted">
      {items.map(({ name, style }) => (
        <li key={style} className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block w-5" style={{ borderTop: style }} />
          {name}
        </li>
      ))}
    </ul>
  );
}
