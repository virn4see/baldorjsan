import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadDir } from "@/lib/uploads";

/** Photos uploaded on a computer without Vercel Blob. On Vercel this only ever answers 404. */
export async function GET(_: Request, { params }: RouteContext<"/uploads/[name]">) {
  const { name } = await params;
  if (process.env.VERCEL || !/^[a-z0-9-]+\.(webp|jpg)$/.test(name)) return new Response(null, { status: 404 });
  try {
    const file = await readFile(path.join(uploadDir, name));
    return new Response(new Uint8Array(file), {
      headers: { "content-type": name.endsWith("webp") ? "image/webp" : "image/jpeg", "x-content-type-options": "nosniff" },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
