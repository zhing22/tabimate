// npm run palettes:auto (v3 Step 10): proposes a palette for each species with
// a colours trait and no palette of its own (best known first, at most
// AUTO_PALETTE.top), into art/palette-drafts.json for the palette editor
// (dev/palettes.html) to approve. Drafts a person rejected are not proposed
// again; palettes.json and curated.json are only changed by approving.
import { AUTO_PALETTE } from '../src/config/autoPalette.ts';
import type { HexColour } from '../src/config/colour.ts';
import { DB_PATHS } from '../src/config/db.ts';
import { byPopularity } from '../src/core/autoLevels.ts';
import { readJsonOr, readTaxa } from './db/files.ts';
import { readTraitsFile } from './days/dbAnimals.ts';
import { readArchetypes } from './days/files.ts';
import { archetypeResolver } from './palettes/archetypeOf.ts';
import { writeJson } from './lib/jsonFile.ts';
import { proposePalette } from './palettes/autoPalette.ts';
import { emptyDrafts, type PaletteDraft, type PaletteDraftFile } from './palettes/drafts.ts';

const master = readJsonOr<HexColour[]>('public/data/master-palette.json', []);
const traits = readTraitsFile(DB_PATHS.traits);
const curated = readJsonOr<Record<string, Record<string, unknown>>>(DB_PATHS.curated, {});
const before = readJsonOr<PaletteDraftFile>(AUTO_PALETTE.drafts, emptyDrafts());
const rejected = new Set(before.rejected);

const records = readTaxa(DB_PATHS.taxa);
const archetypeOf = archetypeResolver(records, curated, readArchetypes());
const candidates = records
  .filter((r) => r.kind === 'species' && traits.get(r.id)?.colours?.length)
  .filter((r) => !curated[r.id]?.palette && !rejected.has(r.id))
  .map((r) => ({
    r,
    id: r.id,
    kind: r.kind,
    groups: [],
    popularity: [r.pageviews ?? -1, r.sitelinks],
  }))
  .sort(byPopularity)
  .slice(0, AUTO_PALETTE.top);

const drafts: Record<string, PaletteDraft> = {};
for (const { r } of candidates) {
  const t = traits.get(r.id)!;
  const palette = proposePalette(t.colours!, t.pattern, master);
  if (!palette) continue;
  drafts[r.id] = {
    display: r.display,
    archetype: archetypeOf(r.id),
    colours: t.colours!,
    ...(t.pattern ? { pattern: t.pattern } : {}),
    palette,
  };
}
await writeJson(AUTO_PALETTE.drafts, { drafts, rejected: before.rejected });
console.log(
  `Wrote ${AUTO_PALETTE.drafts}: ${Object.keys(drafts).length} palette drafts to review on /dev/palettes.html.`,
);
