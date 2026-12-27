import { cacheLife, cacheTag } from "next/cache";
import { eventSeed } from "@/data/aid";
import { articleSeed } from "@/data/articles";
import { awardSeed } from "@/data/laureates";
import { photoSeed } from "@/data/photos";
import { type Article, type ArticleMeta, type AwardData, type DocData, type Event, type Kind, summarize, type Year } from "./content-types";
import { dbConfigured, query, tablesMissing } from "./db";

/**
 * What the public pages read. Results are cached until an editor saves (updateTag(CONTENT_TAG) in the admin
 * actions). The cache is the shared one ("remote"), because Vercel runs several server instances and the plain
 * cache lives in the memory of each: after a save another instance could still answer with the old text. Without a database, or before /admin/setup has been run, the content in src/data is used.
 * Any other database error is thrown on purpose: silently showing old content would hide the problem.
 */
export const CONTENT_TAG = "content";

type Row<K extends Kind> = { id: number; data: DocData[K] };

export const seed: { [K in Kind]: Row<K>[] } = {
  article: articleSeed,
  award: awardSeed.map((data, i) => ({ id: 101 + i, data })),
  event: eventSeed.map((data, i) => ({ id: 201 + i, data })),
  photo: photoSeed.map((data, i) => ({ id: 301 + i, data })),
};

async function rows<K extends Kind>(kind: K): Promise<Row<K>[]> {
  if (!dbConfigured) return seed[kind];
  try {
    return await query<Row<K>>("select id, data from content where kind = $1 and published order by sort, id", [kind]);
  } catch (e) {
    if (tablesMissing(e)) return seed[kind];
    throw e;
  }
}

function cached() {
  cacheTag(CONTENT_TAG);
  cacheLife({ stale: 60, revalidate: 600, expire: 86400 });
}

const toArticle = ({ id, data }: Row<"article">): Article => ({ id, ...data, year: Number(data.date.slice(0, 4)), summary: summarize(data.blocks) });

/** Every published article without its text, newest first. */
export async function getArticles(): Promise<ArticleMeta[]> {
  "use cache: remote";
  cached();
  return (await rows("article"))
    .map((r) => {
      const { blocks, ...data } = r.data;
      return { id: r.id, ...data, year: Number(data.date.slice(0, 4)), summary: summarize(blocks) };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

export async function getArticle(id: number): Promise<Article | null> {
  "use cache: remote";
  cached();
  const row = (await rows("article")).find((r) => r.id === id);
  return row ? toArticle(row) : null;
}

/** Award years, oldest first. A year always has a first place (the admin form requires it). */
export async function getYears(): Promise<Year[]> {
  "use cache: remote";
  cached();
  return (await rows("award"))
    .map(({ data }: { data: AwardData }) => ({ ...data, first: data.entries.find((e) => e.place === "first")!, others: data.entries.filter((e) => e.place !== "first") }))
    .filter((y) => y.first)
    .sort((a, b) => a.year - b.year);
}

export async function getEvents(): Promise<Event[]> {
  "use cache: remote";
  cached();
  return (await rows("event")).map((r) => ({ id: r.id, ...r.data })).sort((a, b) => a.year - b.year || a.id - b.id);
}

export async function getPhotos() {
  "use cache: remote";
  cached();
  return (await rows("photo")).map((r) => ({ name: r.data.image, alt: r.data.alt }));
}

/** True once the form on the contact page can save to the database instead of opening a mail app. */
export async function canSubmit(): Promise<boolean> {
  "use cache: remote";
  cached();
  if (!dbConfigured) return false;
  try {
    await query("select 1 from submissions limit 1");
    return true;
  } catch (e) {
    if (tablesMissing(e)) return false;
    throw e;
  }
}
