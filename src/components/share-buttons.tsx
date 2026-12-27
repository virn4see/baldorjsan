"use client";

import { useState } from "react";

export function ShareButtons({ id }: { id: number }) {
  const [label, setLabel] = useState("Холбоос хуулах");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLabel("Хуулсан");
    } catch {
      setLabel("Хуулж чадсангүй");
    }
    setTimeout(() => setLabel("Холбоос хуулах"), 2000);
  };
  return (
    <div className="mt-14 flex flex-wrap items-center gap-2.5 border-t border-line pt-6">
      <span className="ui mr-2 text-sm text-muted">Хуваалцах</span>
      <a className="btn btn-ghost min-h-10! px-4! py-2!" href={`https://www.facebook.com/sharer.php?u=https://www.baldorjsan.mn/niitlel/${id}`} target="_blank" rel="noopener">
        Facebook
      </a>
      <button type="button" onClick={copy} className="btn btn-ghost min-h-10! px-4! py-2!" aria-live="polite">
        {label}
      </button>
    </div>
  );
}
