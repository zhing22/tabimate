// Which archetype draws a database animal, worked out quickly from the raw
// records and curated.json (v3 Step 10) with the compiler's own rules
// (scripts/days/inheritArt.ts artFor, db/archetypes.json), for tools that
// don't need the whole game-animal build (npm run palettes:auto).
import type { DbRecord } from '../db/types.ts';
import { archetypeMapOf, type ArchetypeFile } from '../days/archetypeMap.ts';
import { artFor, type ArtNode } from '../days/inheritArt.ts';

const ART_KEYS = ['archetype', 'movement', 'size', 'tint', 'emoji', 'palette'] as const;

function own(curated: Readonly<Record<string, unknown>> | undefined) {
  if (!curated) return undefined;
  return Object.fromEntries(
    ART_KEYS.filter((k) => curated[k] !== undefined).map((k) => [k, curated[k]]),
  );
}

export function archetypeResolver(
  records: readonly DbRecord[],
  curated: Readonly<Record<string, Readonly<Record<string, unknown>>>>,
  file: ArchetypeFile,
): (id: string) => string {
  const nodes = new Map<string, ArtNode>(
    records.map((r) => [
      r.id,
      {
        id: r.id,
        parent: r.parent ?? undefined,
        representative: r.representative,
        class: r.class,
        scientific: r.scientific ?? undefined,
        own: own(curated[r.id]),
      },
    ]),
  );
  const links = new Map(records.map((r) => [r.id, r.sitelinks]));
  const map = archetypeMapOf(file, nodes, (id) => links.get(id));
  return (id) => {
    const node = nodes.get(id);
    return node ? artFor(node, nodes, map).archetype : 'animal';
  };
}
