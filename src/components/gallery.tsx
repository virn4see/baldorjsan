"use client";

import { useEffect, useRef, useState } from "react";
import { imgSrc } from "@/lib/images";
import { Img } from "./img";

export type Photo = { name: string; alt: string };

/** Masonry of archive photos (black and white until hovered) with a keyboard-friendly lightbox. */
export function Gallery({ photos }: { photos: Photo[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState(0);
  const step = (d: number) => setIndex((i) => (i + d + photos.length) % photos.length);

  useEffect(() => {
    const dlg = dialog.current;
    if (!dlg) return;
    const onClose = () => opener.current?.focus();
    dlg.addEventListener("close", onClose);
    return () => dlg.removeEventListener("close", onClose);
  }, []);

  const p = photos[index];
  if (!p) return null;

  return (
    <>
      <ul className="columns-2 gap-4 md:columns-3 lg:columns-4">
        {photos.map((ph, i) => (
          <li key={ph.name} className="mb-4 break-inside-avoid">
            <button
              type="button"
              aria-label={`${ph.alt}, томруулах`}
              onClick={(e) => {
                opener.current = e.currentTarget;
                setIndex(i);
                dialog.current?.showModal();
              }}
              className="group block w-full cursor-zoom-in overflow-hidden rounded-lg"
            >
              <Img
                name={ph.name}
                alt={ph.alt}
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="w-full grayscale transition-[filter,scale] duration-500 ease-(--ease-out) group-hover:scale-[1.02] group-hover:grayscale-0 group-focus-visible:grayscale-0"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label="Зураг томруулж харах"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-0 h-svh max-h-none w-screen max-w-none bg-[rgb(12_18_32/0.94)] p-[clamp(1rem,4vw,3.5rem)] text-white backdrop:bg-transparent open:grid open:place-items-center"
      >
        <figure className="flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- full-size archive image */}
          <img key={p.name} src={imgSrc(p.name)} alt={p.alt} className="max-h-[calc(100svh-9rem)] max-w-[min(87.5rem,86vw)] object-contain motion-safe:animate-[menu-in_240ms_var(--ease-out)]" />
          <figcaption className="ui mt-3.5 text-sm text-white/70">
            {p.alt} ({index + 1}/{photos.length})
          </figcaption>
        </figure>
        {(
          [
            ["Хаах", "top-5 right-5", "M5 5l10 10M15 5 5 15", 0],
            ["Өмнөх зураг", "left-5 top-1/2 -translate-y-1/2 max-md:top-auto max-md:bottom-5 max-md:translate-y-0", "M12 4 6 10l6 6", -1],
            ["Дараах зураг", "right-5 top-1/2 -translate-y-1/2 max-md:top-auto max-md:bottom-5 max-md:translate-y-0", "m8 4 6 6-6 6", 1],
          ] as const
        ).map(([label, pos, d, dir]) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={(e) => (dir === 0 ? e.currentTarget.closest("dialog")?.close() : step(dir))} className={`fixed grid size-12 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20 ${pos}`}>
            <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
              <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        ))}
      </dialog>
    </>
  );
}
