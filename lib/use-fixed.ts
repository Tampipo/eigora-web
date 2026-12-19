// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// Number.toFixed with the reader's decimal separator: "0.192" in English,
// "0,192" in French, as the page text writes it. Fixed digits, no grouping,
// so readouts keep their width as the value changes.

import { useLocale } from "next-intl";
import { useCallback } from "react";

export function fixed(locale: string, value: number, digits: number): string {
  const s = value.toFixed(digits);
  return locale === "fr" ? s.replace(".", ",") : s;
}

/** As many digits as the number needs (0.25, 2), with the reader's separator. */
export function useDecimal(): (value: number) => string {
  const locale = useLocale();
  return useCallback(
    (value: number) => (locale === "fr" ? String(value).replace(".", ",") : String(value)),
    [locale],
  );
}

export type Fixed = (value: number, digits: number) => string;

/** fixed() bound to the current locale. */
export function useFixed(): Fixed {
  const locale = useLocale();
  return useCallback((value: number, digits: number) => fixed(locale, value, digits), [locale]);
}
