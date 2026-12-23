// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import { propagationV1EmPropagationPost } from "@/lib/api/electromagnetism/electromagnetism";
import type { PropagationRequest, PropagationResponse } from "@/lib/api/schemas";
import { useLatest } from "@/lib/use-latest";

export function usePropagation(request: PropagationRequest) {
  return useLatest<PropagationRequest, PropagationResponse>(
    propagationV1EmPropagationPost,
    request,
  );
}
