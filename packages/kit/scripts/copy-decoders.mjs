#!/usr/bin/env node
/**
 * Copies the Draco and Basis (KTX2) decoders that ship inside three into an app's public folder, so
 * that a model which needs them never fetches a decoder from a CDN. We standardise on meshopt, whose
 * decoder is bundled with the JavaScript: run this only for a model that really needs Draco geometry
 * or KTX2 textures.
 *
 *   node packages/kit/scripts/copy-decoders.mjs templates/<name>
 *
 * Writes <app>/public/decoders/draco/ and <app>/public/decoders/basis/, to be used as
 * dracoLoader.setDecoderPath("/decoders/draco/") and ktx2Loader.setTranscoderPath("/decoders/basis/").
 */
import { cpSync, existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const app = process.argv[2];
if (!app || !existsSync(path.join(app, "package.json"))) {
  console.error("Usage: node packages/kit/scripts/copy-decoders.mjs <app directory>");
  process.exit(1);
}

// three exports neither its package.json nor its directories, so each decoder is located through a file.
const decoders = {
  draco: "three/examples/jsm/libs/draco/gltf/draco_decoder.js",
  basis: "three/examples/jsm/libs/basis/basis_transcoder.js",
};

const require = createRequire(import.meta.url);

for (const [name, entry] of Object.entries(decoders)) {
  const from = path.dirname(require.resolve(entry));
  const to = path.resolve(app, "public/decoders", name);
  cpSync(from, to, { recursive: true, filter: (file) => !file.endsWith(".md") });
  console.log(`${to}: ${readdirSync(to).join(", ")}`);
}
