"use client";

import { useState } from "react";
import { type Honor, mediaLabel, type Media, type Place, placeLabel } from "@/lib/content-types";
import { Field } from "./form";
import { inputClass as input } from "./input";

type Row = Honor & { key: number };
const blank = (place: Place, key: number): Row => ({ key, place, names: "", outlet: "", works: "", media: "paper", org: "" });

/** The laureates of one year. `orgs` are the outlets already used, so the statistics keep counting them under one name. */
export function EntriesField({ value, articles, orgs }: { value: Honor[]; articles: { id: number; title: string }[]; orgs: string[] }) {
  const [rows, setRows] = useState<Row[]>(value.length ? value.map((v, i) => ({ ...v, key: i })) : [blank("first", 0)]);
  const [next, setNext] = useState(rows.length);
  const set = (key: number, change: Partial<Honor>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...change } : r)));

  return (
    <fieldset>
      <legend className="mb-3 text-lg font-semibold">Шагналтнууд</legend>
      <input type="hidden" name="entries" value={JSON.stringify(rows)} />
      <datalist id="orgs">
        {orgs.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
      <ol className="divide-y divide-line border-y border-line">
        {rows.map((r, i) => (
          <li key={r.key} className="grid gap-4 py-6 sm:grid-cols-2">
            <Field label="Байр">
              <select value={r.place} onChange={(e) => set(r.key, { place: e.target.value as Place })} className={input}>
                {Object.entries(placeLabel).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Нэр">
              <input value={r.names} onChange={(e) => set(r.key, { names: e.target.value })} placeholder="Т.Энхбат, Ж.Сувдмаа" className={input} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Бүтээл">
                <textarea rows={2} value={r.works} onChange={(e) => set(r.key, { works: e.target.value })} className={`${input} resize-y`} />
              </Field>
            </div>
            <Field label="Хэвлэл (сайтад харагдах байдлаар)">
              <input value={r.outlet ?? ""} onChange={(e) => set(r.key, { outlet: e.target.value })} placeholder="“Өнөөдөр” сонин" className={input} />
            </Field>
            <Field label="Хэвлэлийн нэр (тоон мэдээнд)" hint="Нэг хэвлэлийг үргэлж ижил нэрээр бичнэ. Чөлөөт сэтгүүлч бол хоосон үлдээнэ.">
              <input list="orgs" value={r.org ?? ""} onChange={(e) => set(r.key, { org: e.target.value })} placeholder="Өнөөдөр" className={input} />
            </Field>
            <Field label="Хэвлэлийн төрөл">
              <select value={r.media} onChange={(e) => set(r.key, { media: e.target.value as Media })} className={input}>
                {Object.entries(mediaLabel).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Холбох нийтлэл">
              <select value={r.article ?? ""} onChange={(e) => set(r.key, { article: Number(e.target.value) || undefined })} className={input}>
                <option value="">Байхгүй</option>
                {articles.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </Field>
            {rows.length > 1 && (
              <button type="button" onClick={() => setRows(rows.filter((x) => x.key !== r.key))} className="min-h-11 cursor-pointer justify-self-start text-sm text-accent-ink underline" aria-label={`${r.names || `${i + 1}-р шагналтан`}: жагсаалтаас хасах`}>
                Жагсаалтаас хасах
              </button>
            )}
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="btn btn-ghost mt-4"
        onClick={() => {
          setRows([...rows, blank(rows.some((r) => r.place === "first") ? "second" : "first", next)]);
          setNext(next + 1);
        }}
      >
        Шагналтан нэмэх
      </button>
    </fieldset>
  );
}
