"use client";

import { useLoader } from "@react-three/fiber";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

function withMeshopt(loader: GLTFLoader) {
  loader.setMeshoptDecoder(MeshoptDecoder);
}

/**
 * Loads a GLB and suspends until it is ready. Geometry must be meshopt-compressed (or uncompressed):
 * the meshopt decoder is bundled from three, so no decoder is ever fetched from a CDN. A Draco or KTX2
 * file fails loudly because no loader for them is configured (see scripts/copy-decoders.mjs).
 * Results are cached per URL: clone `scene` before mounting it more than once.
 */
export function useGLB(url: string) {
  return useLoader(GLTFLoader, url, withMeshopt);
}

/** Starts loading a GLB before the component that uses it renders. */
useGLB.preload = (url: string) => useLoader.preload(GLTFLoader, url, withMeshopt);
