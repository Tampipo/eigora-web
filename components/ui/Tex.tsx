"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import katex from "katex";
import { useMemo } from "react";

export function Tex({
  children,
  block = false,
  className,
}: {
  children: string;
  block?: boolean;
  className?: string;
}) {
  const html = useMemo(
    () =>
      katex.renderToString(children, {
        displayMode: block,
        throwOnError: false,
        output: "html",
        strict: "ignore",
        // Dirac notation, as the question data writes it. A fresh object per
        // call: KaTeX writes \gdef definitions back into it.
        macros: {
          "\\ket": "\\left|#1\\right\\rangle",
          "\\bra": "\\left\\langle#1\\right|",
          "\\braket": "\\left\\langle#1\\middle|#2\\right\\rangle",
        },
      }),
    [children, block],
  );

  return (
    <span
      className={
        (block ? "block" : "inline") + (className ? ` ${className}` : "")
      }
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
