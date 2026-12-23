// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  thermodynamicsV1StatphysThermodynamicsPost,
  coexistenceV1StatphysCoexistencePost,
} from "@/lib/api/statistical-physics/statistical-physics";
import type {
  CoexistenceRequest,
  CoexistenceResponse,
  ThermodynamicsRequest,
  ThermodynamicsResponse,
} from "@/lib/api/schemas";
import { useLatest } from "@/lib/use-latest";

export function useThermodynamics(request: ThermodynamicsRequest) {
  return useLatest<ThermodynamicsRequest, ThermodynamicsResponse>(
    thermodynamicsV1StatphysThermodynamicsPost,
    request,
  );
}

export function useCoexistence(request: CoexistenceRequest) {
  return useLatest<CoexistenceRequest, CoexistenceResponse>(
    coexistenceV1StatphysCoexistencePost,
    request,
  );
}
