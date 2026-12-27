import { type Media, mediaLabel, mediaOrder, type Year } from "./content-types";

/** Everything the "in numbers" section shows, computed from the award years. */
export function awardStats(years: Year[]) {
  const honors = years.flatMap((y) => y.entries);
  const byOrg = new Map<string, number>();
  for (const h of honors) if (h.org) byOrg.set(h.org, (byOrg.get(h.org) ?? 0) + 1);
  const media = mediaOrder.map((m: Media) => ({ media: m, label: mediaLabel[m], count: honors.filter((h) => h.media === m).length }));
  const firstYear = years[0]?.year ?? 0;
  const lastYear = years.at(-1)?.year ?? 0;
  return {
    rounds: years.length,
    everyYear: years.length > 0 && lastYear - firstYear === years.length - 1,
    firstYear,
    lastYear,
    honored: honors.length,
    outlets: byOrg.size,
    media: media.filter((m) => m.count > 0),
    /** Outlets honoured more than once: several share a single honour, so a cut there would be arbitrary. */
    topOutlets: [...byOrg].filter(([, n]) => n > 1).map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count).slice(0, 6),
  };
}
export type AwardStats = ReturnType<typeof awardStats>;
