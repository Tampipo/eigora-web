"use client";

// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Fragment } from "react";
import { Tex } from "@/components/ui/Tex";

// Plain text with inline `$...$` and display `$$...$$` math, as the question
// data stores it. Paragraph breaks (blank lines) become separate blocks.
export function RichText({ children }: { children: string }) {
  const paragraphs = children.split(/\n\s*\n/);
  return (
    <>
      {paragraphs.map((para, p) => (
        <span key={p} className={paragraphs.length > 1 ? "block [&:not(:first-child)]:mt-2" : undefined}>
          {para.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((part, i) => {
            if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
              return <Tex key={i} block>{part.slice(2, -2)}</Tex>;
            }
            if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
              return <Tex key={i}>{part.slice(1, -1)}</Tex>;
            }
            return <Fragment key={i}>{part}</Fragment>;
          })}
        </span>
      ))}
    </>
  );
}
