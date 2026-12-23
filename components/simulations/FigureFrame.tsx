// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { ReactNode } from "react";

/** The frame of a figure: the picture, its controls on the right, a caption. */
export function FigureFrame({
  id,
  controls,
  error,
  caption,
  children,
}: {
  id: string;
  controls: ReactNode;
  /** Said under the controls, when an older picture is still on screen. */
  error?: Error | null;
  caption?: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure
      id={id}
      className="not-prose my-10 scroll-mt-20 overflow-hidden rounded-xl border border-border bg-surface/40 shadow-card"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px]">
        <div className="min-w-0">{children}</div>
        <div className="space-y-3.5 border-t border-border p-4 lg:border-l lg:border-t-0">
          {controls}
          {error && <p className="text-xs text-red-400">{error.message}</p>}
        </div>
      </div>
      {caption && (
        <figcaption className="border-t border-border px-4 py-2 text-xs text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
