// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

// Single source of truth for the electromagnetism module slugs: drives the
// index page, the sidebar and the sitemap, like lib/statphys-modules.ts. Each
// slug needs content/{locale}/em/{slug}.mdx and an em.modules.{slug} entry in
// messages/{locale}.json.
export const EM_MODULES = ["light", "propagation", "approximations", "polarisation", "maxwell", "radiation", "diffraction", "array", "crystal"] as const;
