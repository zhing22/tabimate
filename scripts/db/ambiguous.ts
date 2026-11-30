// db/ambiguous.json: names two or more species share, so none uses them as an
// alias until a person sets `use` to the one that may (names.ts). Pure.
import { findAmbiguous } from './names.ts';
import type { TaxonRow } from './queries.ts';

/** db/ambiguous.json: each shared name, its species, and the one a person allowed (`use`). */
export type AmbiguousFile = Record<
  string,
  {
    readonly taxa: readonly { qid: string; scientific: string | null }[];
    readonly use: string | null;
  }
>;

/** The file for this build, keeping each `use` a person set while it still applies. */
export function ambiguityFile(rows: readonly TaxonRow[], previous: AmbiguousFile): AmbiguousFile {
  const byQid = new Map(rows.map((r) => [r.qid, r]));
  const out: AmbiguousFile = {};
  for (const [key, qids] of [...findAmbiguous(rows)].sort(([a], [b]) => a.localeCompare(b))) {
    const kept = previous[key]?.use;
    out[key] = {
      taxa: qids.map((qid) => ({ qid, scientific: byQid.get(qid)?.scientific ?? null })),
      use: kept !== undefined && kept !== null && qids.includes(kept) ? kept : null,
    };
  }
  return out;
}
