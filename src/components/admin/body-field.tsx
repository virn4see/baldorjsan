"use client";

import { useState } from "react";
import { Blocks } from "@/components/blocks";
import { textToBlocks } from "@/lib/content-types";
import { inputClass as input } from "./input";

/** The article text with a preview in the site's own type. */
export function BodyField({ value }: { value: string }) {
  const [body, setBody] = useState(value);
  const [preview, setPreview] = useState(false);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-4">
        <label htmlFor="body" className="text-sm font-medium">
          Бичвэр
        </label>
        <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)} className="min-h-9 cursor-pointer text-sm text-accent-ink underline">
          {preview ? "Бичвэр рүү буцах" : "Урьдчилан харах"}
        </button>
      </div>
      {preview && (
        <div className="prose-mn min-h-60 rounded-lg border border-line p-5">
          <Blocks blocks={textToBlocks(body)} />
        </div>
      )}
      <textarea id="body" name="body" rows={18} hidden={preview} value={body} onChange={(e) => setBody(e.target.value)} className={`${input} resize-y leading-relaxed`} />
      <p className="mt-1.5 text-xs text-muted">Мөр бүр шинэ догол мөр болно. Дэд гарчгийн өмнө “## ”, ярилцлагын асуултын өмнө “&gt; ” тавина.</p>
    </div>
  );
}
