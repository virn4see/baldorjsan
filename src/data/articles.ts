import raw from './articles.json';
import imageMap from './article-images.json';
import type { ArticleData, Block, Category } from '@/lib/content-types';

type Raw = { id: number; title: string; date: string; cat: string; images: string[]; paras: string[] };

const catFromPath: Record<string, Category> = {
  '/as/winner': 'shagnaltan',
  '/as/topWinner': 'ded-bair',
  '/as/top10': 'shildeg-10',
  '/as/news': 'medeelel',
};

/** The old CMS listed some articles twice; keep the award-category copy. */
const DUPLICATES = new Set([27, 28, 29, 30, 37]);

/** Re-posts dated 2023 that belong to their award year. */
const DATE_FIX: Record<number, string> = { 15: '2009-09-14', 16: '2010-09-14' };

const ACRONYMS = new Set([
  'МҮОНТ', 'МҮОНРТ', 'МҮОНР', 'ЖДҮ', 'ЭМД', 'РТДС', 'ШУА', 'УИХ', 'МИАТ', 'ХХК', 'НҮБ', 'ТВ', 'АНУ', 'ОХУ', 'БНХАУ',
]);

/** "Б.ГАНЧИМЭГ" -> "Б.Ганчимэг"; leaves acronyms alone. */
function tidy(text: string): string {
  return text
    .replace(/[А-ЯЁӨҮ]{3,}(?:-[А-ЯЁӨҮ]+)?/g, (w) =>
      ACRONYMS.has(w) ? w : w.split('-').map((p) => p[0] + p.slice(1).toLowerCase()).join('-'),
    )
    .replace(/"([^"]*)"/g, '“$1”')
    .replace(/([.,])(“)/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

const isHeading = (p: string) => p.length < 80 && p === p.toUpperCase() && /[А-ЯӨҮ]{4}/.test(p);

function toBlocks(paras: string[]): Block[] {
  return paras.map((p) => {
    if (isHeading(p)) return { type: 'h', text: tidy(p) };
    if (/^[-–]\s?\S/.test(p) && p.length < 400) return { type: 'q', text: p.replace(/^[-–]\s?/, '') };
    return { type: 'p', text: p.replace(/\s+/g, ' ').trim() };
  });
}

/** Every article of the old site, in the shape the database stores: the starting content, and the fallback without one. */
export const articleSeed: { id: number; data: ArticleData }[] = (raw as Raw[])
  .filter((a) => !DUPLICATES.has(a.id))
  .map((a) => ({
    id: a.id,
    data: {
      title: tidy(a.title),
      date: DATE_FIX[a.id] ?? a.date.slice(0, 10),
      category: catFromPath[a.cat] ?? 'medeelel',
      images: (imageMap as Record<string, string[]>)[String(a.id)] ?? [],
      blocks: toBlocks(a.paras),
    },
  }));
