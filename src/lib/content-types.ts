/** Shapes and labels of everything the admin panel manages. Safe to import from client components. */

export type Category = "shagnaltan" | "ded-bair" | "shildeg-10" | "medeelel" | "shuumj" | "esee";

export const categories: Record<Category, string> = {
  shagnaltan: "Балдорж шагналтан",
  "ded-bair": "Дэд байр, тусгай байр",
  "shildeg-10": "Шилдэг 10",
  medeelel: "Мэдээлэл",
  shuumj: "Сэтгүүл зүйн шүүмж",
  esee: "Эсээ",
};

export type Block = { type: "p" | "q" | "h"; text: string };

export type ArticleData = { title: string; date: string; category: Category; author?: string; images: string[]; blocks: Block[] };
export type ArticleMeta = Omit<ArticleData, "blocks"> & { id: number; year: number; summary: string };
export type Article = ArticleMeta & { blocks: Block[] };

export type Media = "paper" | "tv" | "online" | "magazine";
export const mediaLabel: Record<Media, string> = { paper: "Сонин", tv: "Телевиз", online: "Цахим", magazine: "Сэтгүүл" };
export const mediaOrder: Media[] = ["paper", "tv", "online", "magazine"];

export type Place = "first" | "second" | "special";
export const placeLabel: Record<Place, string> = { first: "Тэргүүн байр", second: "Дэд байр", special: "Тусгай байр" };

/** `outlet` is what the page prints; `org` is the plain name the statistics count by. */
export type Honor = { place: Place; names: string; outlet?: string; works: string; article?: number; media: Media; org?: string };
export type AwardData = { year: number; edition: number; image: string; note?: string; entries: Honor[] };
export type Year = AwardData & { first: Honor; others: Honor[] };

export type EventData = { year: number; title: string; text: string; image: string; home: boolean };
export type Event = EventData & { id: number };

export type PhotoData = { image: string; alt: string };

export type DocData = { article: ArticleData; award: AwardData; event: EventData; photo: PhotoData };
export type Kind = keyof DocData;

const MONTHS = Array.from({ length: 12 }, (_, i) => `${i + 1}-р сарын`);

/** 2016-09-14 -> "2016.09.14", or "2016 оны 9-р сарын 14" when long. */
export function formatDate(iso: string, long = false): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!long) return `${y}.${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")}`;
  return `${y} оны ${MONTHS[m - 1]} ${d}`;
}

/** The editor's plain text: one paragraph per line, "## " starts a heading, "> " a question or quote. */
export function blocksToText(blocks: Block[]): string {
  return blocks.map((b) => (b.type === "h" ? `## ${b.text}` : b.type === "q" ? `> ${b.text}` : b.text)).join("\n\n");
}

export function textToBlocks(text: string): Block[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((l) => (/^## \S/.test(l) ? { type: "h", text: l.slice(3) } : /^> \S/.test(l) ? { type: "q", text: l.slice(2) } : { type: "p", text: l }));
}

export function summarize(blocks: Block[]): string {
  const first = blocks.find((b) => b.type !== "h" && b.text.length > 60)?.text ?? "";
  return first.length > 200 ? `${first.slice(0, first.lastIndexOf(" ", 190))}…` : first;
}

export const SUBMISSION_STATUS = { new: "Шинэ", seen: "Үзсэн", accepted: "Тэнцсэн", declined: "Тэнцээгүй" } as const;
export type SubmissionStatus = keyof typeof SUBMISSION_STATUS;
