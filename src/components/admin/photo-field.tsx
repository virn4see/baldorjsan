"use client";

import { useRef, useState } from "react";
import { uploadPhoto } from "@/app/admin/actions";
import { Img } from "@/components/img";

/** Resizes in the browser: phones make 10 MB photos, and the server takes 4 MB. Safari cannot write WebP, so it sends JPEG. */
async function resize(bitmap: ImageBitmap, max: number): Promise<Blob> {
  const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // JPEG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const as = (type: string) => new Promise<Blob | null>((ok) => canvas.toBlob(ok, type, 0.82));
  const webp = await as("image/webp");
  const out = webp?.type === "image/webp" ? webp : await as("image/jpeg");
  if (!out) throw new Error("canvas");
  return out;
}

async function upload(file: File): Promise<{ name?: string; error?: string }> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { error: `“${file.name}” файлыг нээж чадсангүй. JPG эсвэл PNG зураг сонгоно уу.` };
  }
  try {
    const body = new FormData();
    body.set("big", await resize(bitmap, 1600), "big");
    body.set("small", await resize(bitmap, 720), "small");
    return await uploadPhoto(body);
  } catch {
    return { error: `“${file.name}” зургийг илгээж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.` };
  } finally {
    bitmap.close();
  }
}

const small = "min-h-9 cursor-pointer rounded-full border border-line bg-paper px-3 text-xs disabled:cursor-default disabled:opacity-40";

/** Photos of one entry. They are uploaded as soon as they are chosen and belong to the entry once it is saved. */
export function PhotoField({ name, label, hint, value = [], multiple = false }: { name: string; label: string; hint?: string; value?: string[]; multiple?: boolean }) {
  const file = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState(value.filter(Boolean));
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const add = async (files: File[]) => {
    setError("");
    for (const [i, f] of files.entries()) {
      setBusy(files.length > 1 ? `${i + 1}/${files.length} зургийг оруулж байна…` : "Зургийг оруулж байна…");
      const r = await upload(f);
      if (r.name) setPhotos((p) => (multiple ? [...p, r.name!] : [r.name!]));
      else setError(r.error ?? "Зургийг хадгалж чадсангүй.");
    }
    setBusy("");
    if (file.current) file.current.value = "";
  };

  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      {photos.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-4">
          {photos.map((p, i) => (
            <li key={p} className="w-44">
              <input type="hidden" name={name} value={p} />
              <div className="aspect-[3/2] overflow-hidden rounded-lg bg-card">
                <Img name={p} alt={`${i + 1}-р зураг`} sizes="176px" className="size-full object-cover" />
              </div>
              <div className="mt-2 flex gap-2">
                {multiple && (
                  <button type="button" disabled={i === 0} className={small} onClick={() => setPhotos([p, ...photos.filter((x) => x !== p)])}>
                    {i === 0 ? "Нүүр зураг" : "Нүүр болгох"}
                  </button>
                )}
                <button type="button" className={small} onClick={() => setPhotos(photos.filter((x) => x !== p))}>
                  Хасах
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <input ref={file} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={(e) => add([...(e.target.files ?? [])])} aria-label={label} />
      <button type="button" className="btn btn-ghost" disabled={Boolean(busy)} onClick={() => file.current?.click()}>
        {busy || (multiple ? "Зураг нэмэх" : photos.length ? "Зураг солих" : "Зураг оруулах")}
      </button>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      <p role="alert" className="mt-1.5 text-sm font-medium text-accent-ink">
        {error}
      </p>
    </div>
  );
}
