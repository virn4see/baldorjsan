import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

/** Vercel's disk is read-only, so photos need Blob there; on a computer they go to .data/uploads. */
export const uploadsReady = Boolean(process.env.BLOB_READ_WRITE_TOKEN) || !process.env.VERCEL;
export const uploadDir = path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "uploads");

/** The type comes from the bytes, never from what the browser says. */
function extension(b: Buffer): "webp" | "jpg" | null {
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  return null;
}

/** Saves both sizes and returns the photo's name (see lib/images.ts), or null when a file is not a photo. */
export async function savePhoto(big: File, small: File): Promise<string | null> {
  const [a, b] = await Promise.all([big, small].map(async (f) => Buffer.from(await f.arrayBuffer())));
  const ext = extension(a);
  if (!ext || extension(b) !== ext) return null;
  const id = randomUUID();
  const names = [`${id}.${ext}`, `${id}-sm.${ext}`];
  const contentType = ext === "webp" ? "image/webp" : "image/jpeg";
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const [main] = await Promise.all(
      [a, b].map((body, i) => put(`photos/${names[i]}`, body, { access: "public", addRandomSuffix: false, contentType, cacheControlMaxAge: 31536000 })),
    );
    return main.url;
  }
  await mkdir(uploadDir, { recursive: true });
  await Promise.all([a, b].map((body, i) => writeFile(path.join(uploadDir, names[i]), body)));
  return `/uploads/${names[0]}`;
}
