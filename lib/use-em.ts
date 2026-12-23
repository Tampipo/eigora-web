// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  loopV1EmLoopPost,
  polarisationV1EmPolarisationPost,
  propagationV1EmPropagationPost,
  radiationV1EmRadiationPost,
  wavesV1EmWavesPost,
} from "@/lib/api/electromagnetism/electromagnetism";
import type {
  LoopRequest,
  LoopResponse,
  PolarisationRequest,
  PolarisationResponse,
  PropagationRequest,
  PropagationResponse,
  RadiationRequest,
  RadiationResponse,
  WavesRequest,
  WavesResponse,
} from "@/lib/api/schemas";
import { useLatest } from "@/lib/use-latest";

export function usePropagation(request: PropagationRequest) {
  return useLatest<PropagationRequest, PropagationResponse>(
    propagationV1EmPropagationPost,
    request,
  );
}

export function useWaves(request: WavesRequest) {
  return useLatest<WavesRequest, WavesResponse>(wavesV1EmWavesPost, request);
}

export function usePolarisation(request: PolarisationRequest) {
  return useLatest<PolarisationRequest, PolarisationResponse>(
    polarisationV1EmPolarisationPost,
    request,
  );
}

export function useRadiation(request: RadiationRequest) {
  return useLatest<RadiationRequest, RadiationResponse>(radiationV1EmRadiationPost, request);
}

export function useLoop(request: LoopRequest) {
  return useLatest<LoopRequest, LoopResponse>(loopV1EmLoopPost, request);
}
