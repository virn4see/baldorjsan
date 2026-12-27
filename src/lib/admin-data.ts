import type { DocData, Kind } from "./content-types";
import { query } from "./db";

/** Uncached reads for the panel. Call requireUser() first. */
export type Doc<K extends Kind> = { id: number; data: DocData[K]; published: boolean; version: string; updated_at: Date; updated_by: string | null };

const COLUMNS = "id, data, published, updated_at::text as version, updated_at, updated_by";

export const list = <K extends Kind>(kind: K) => query<Doc<K>>(`select ${COLUMNS} from content where kind = $1 order by sort, id`, [kind]);

export async function one<K extends Kind>(kind: K, id: string): Promise<Doc<K> | null> {
  if (!/^\d{1,9}$/.test(id)) return null;
  return (await query<Doc<K>>(`select ${COLUMNS} from content where kind = $1 and id = $2`, [kind, Number(id)]))[0] ?? null;
}
