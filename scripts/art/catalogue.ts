// npm run art:catalogue (also the last step of db:build): writes the Animal
// atlas's catalogue (art/catalogue.json, git-ignored, never deployed) from the
// built database: every animal, the sheet and colours it draws with and where
// they come from, its family, traits, popularity and Wikipedia link
// (scripts/lib/animalCatalogue.ts).
import { writeFileSync } from 'node:fs';
import { CLASS_ART, DEFAULT_ART } from '../../src/config/animalArt.ts';
import { ANIMAL_ATLAS } from '../../src/config/animalAtlas.ts';
import { AUTO_PALETTE } from '../../src/config/autoPalette.ts';
import { DB_PATHS, DB_ROOTS } from '../../src/config/db.ts';
import { packCatalogue } from '../../src/dev/animalAtlas/catalogueFormat.ts';
import { fetchTaxa } from '../db/fetchTaxa.ts';
import { readJsonOr, readTaxa } from '../db/files.ts';
import type { Curated } from '../db/merge.ts';
import { createSparqlClient } from '../db/wikidata.ts';
import { loadDbAnimals, type DbAnimal } from '../days/dbAnimals.ts';
import {
  atlasAnimal,
  familyOf,
  popularityRanks,
  type CatalogueSource,
  type TaxonNode,
} from '../lib/animalCatalogue.ts';

/** Wikidata's rank item for a family (P105). */
const FAMILY_RANK = 'Q35409';

const { animals } = loadDbAnimals();
const curated = readJsonOr<Curated>(DB_PATHS.curated, {});
const drafts = readJsonOr<{ drafts?: Record<string, unknown> }>(AUTO_PALETTE.drafts, {}).drafts ?? {};
const records = readTaxa(DB_PATHS.taxa);
const qidOf = new Map(records.map((r) => [r.id, r.qid]));
// Families from the whole Wikidata tree in the build's query cache (offline;
// most families have no English name, so they aren't kept in db/); the kept
// records are the fallback for an animal with no taxon there.
const tree = new Map<string, TaxonNode>(
  [...(await fetchTaxa(createSparqlClient({ cacheDir: DB_PATHS.cache }), DB_ROOTS, () => {})).rows.values()].map(
    (row) => [
      row.qid,
      { parent: row.parents[0], rank: row.rank === FAMILY_RANK ? 'family' : row.rank, scientific: row.scientific },
    ],
  ),
);
const kept = new Map(records.map((r) => [r.id, r]));
const familyFor = (id: string) => {
  const qid = qidOf.get(id);
  return (qid ? familyOf(qid, tree) : undefined) ?? familyOf(id, kept);
};

function source(d: DbAnimal): CatalogueSource {
  const a = d.animal;
  const own = (curated[a.id] ?? {}) as Record<string, unknown>;
  const cls = a.traits?.class;
  return {
    id: a.id,
    kind: a.kind,
    display: a.display,
    scientific: d.scientific,
    class: cls,
    family: familyFor(a.id),
    art: {
      archetype: d.art.archetype,
      movement: d.art.movement,
      palette: d.art.palette,
      paletteOverride: d.art.paletteOverride,
    },
    ownArchetype: typeof own['archetype'] === 'string',
    ownPalette: typeof own['palette'] === 'string',
    draft: Object.hasOwn(drafts, a.id),
    classArchetype: (cls ? CLASS_ART[cls] : DEFAULT_ART).archetype,
    popularity: d.popularity,
    wiki: a.wiki,
    emoji: a.emoji,
    colours: a.traits?.colours,
    pattern: a.traits?.pattern,
  };
}

const sources = new Map([...animals.values()].map((d) => [d.animal.id, source(d)]));
const ranks = popularityRanks([...sources.values()]);
const rows = [...sources.values()]
  .sort((a, b) => ranks.get(a.id)! - ranks.get(b.id)!)
  .map((s) => {
    const rep = animals.get(s.id)?.animal.representative;
    return atlasAnimal(s, ranks.get(s.id)!, rep ? sources.get(rep) : undefined);
  });
const file = packCatalogue(rows, new Date().toISOString());
writeFileSync(ANIMAL_ATLAS.catalogue, JSON.stringify(file));
const looks = new Set(rows.map((r) => `${r.archetype}|${r.palette}|${r.override}|${r.plain}|${r.movement}`));
console.log(`Wrote ${ANIMAL_ATLAS.catalogue}: ${rows.length} animals, ${looks.size} distinct looks.`);
