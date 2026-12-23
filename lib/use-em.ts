// Copyright (C) 2026 Tanguy Marsault - Eigora
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  arrayPlaneV1EmArrayPlanePost,
  arrayV1EmArrayPost,
  arrayWavesV1EmArrayWavesPost,
  crystalStructureV1EmCrystalStructurePost,
  crystalV1EmCrystalPost,
  crystalWavesV1EmCrystalWavesPost,
  loopV1EmLoopPost,
  polarisationV1EmPolarisationPost,
  propagationV1EmPropagationPost,
  radiationV1EmRadiationPost,
  wavesV1EmWavesPost,
} from "@/lib/api/electromagnetism/electromagnetism";
import type {
  ArrayPlaneRequest,
  ArrayPlaneResponse,
  ArrayRequest,
  ArrayResponse,
  ArrayWavesRequest,
  CrystalRequest,
  CrystalResponse,
  CrystalWavesRequest,
  LoopRequest,
  LoopResponse,
  PolarisationRequest,
  PolarisationResponse,
  PropagationRequest,
  PropagationResponse,
  RadiationRequest,
  RadiationResponse,
  SeparateWavesResponse,
  StructureRequest,
  StructureResponse,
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

export function useArray(request: ArrayRequest) {
  return useLatest<ArrayRequest, ArrayResponse>(arrayV1EmArrayPost, request);
}

export function useArrayPlane(request: ArrayPlaneRequest) {
  return useLatest<ArrayPlaneRequest, ArrayPlaneResponse>(arrayPlaneV1EmArrayPlanePost, request);
}

export function useArrayWaves(request: ArrayWavesRequest) {
  return useLatest<ArrayWavesRequest, SeparateWavesResponse>(arrayWavesV1EmArrayWavesPost, request);
}

export function useCrystal(request: CrystalRequest) {
  return useLatest<CrystalRequest, CrystalResponse>(crystalV1EmCrystalPost, request);
}

export function useCrystalWaves(request: CrystalWavesRequest) {
  return useLatest<CrystalWavesRequest, SeparateWavesResponse>(
    crystalWavesV1EmCrystalWavesPost,
    request,
  );
}

export function useStructure(request: StructureRequest) {
  return useLatest<StructureRequest, StructureResponse>(
    crystalStructureV1EmCrystalStructurePost,
    request,
  );
}
