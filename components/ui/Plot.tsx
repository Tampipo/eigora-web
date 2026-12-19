"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// react-plotly.js, loaded on the client only, with the reader's decimal
// separator: Plotly formats every tick and hover number itself, so the
// French pages would otherwise show 0.25 next to text that writes 0,25.

import dynamic from "next/dynamic";
import { useLocale } from "next-intl";
import type { PlotParams } from "react-plotly.js";

const RawPlot = dynamic(() => import("react-plotly.js"), { ssr: false });

export function Plot(props: PlotParams) {
  const locale = useLocale();
  // First character: decimal mark; second: thousands separator.
  const separators = locale === "fr" ? ", " : ".,";
  return <RawPlot {...props} layout={{ separators, ...props.layout }} />;
}
