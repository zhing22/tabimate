// Archetypes by taxon (v3 Step 10, db/archetypes.json): which sheet draws a
// whole order or family ("Anatidae": "duck"), and each archetype's defaults
// for an animal that only borrows it: how it moves, its emoji and tint, and a
// palette, so every database animal draws as a sprite, never an emoji. The
// defaults come from the best-known hand-set animal drawn by that archetype;
// the file's "palettes" set or override the palette (the class sheets have no
// hand-set animal). Pure.
import { CLASS_ART, DEFAULT_ART } from '../../src/config/animalArt.ts';
import { createJsonReader, field, type JsonReader } from '../../src/data/jsonReader.ts';
import type { Art, ArtNode } from './inheritArt.ts';

export interface ArchetypeMap {
  /** Scientific name of a taxon -> the archetype that draws everything below it. */
  readonly taxa: ReadonlyMap<string, string>;
  /** Archetype -> what an animal borrowing it takes when it has nothing of its own. */
  readonly defaults: ReadonlyMap<string, ArchetypeDefault>;
}

export type ArchetypeDefault = Pick<Art, 'movement' | 'tint' | 'emoji'> & {
  readonly palette?: string;
};

export const EMPTY_ARCHETYPE_MAP: ArchetypeMap = { taxa: new Map(), defaults: new Map() };

/** The file as written: taxa and palette overrides, each naming a sheet that exists. */
export interface ArchetypeFile {
  readonly taxa: ReadonlyMap<string, string>;
  readonly palettes: ReadonlyMap<string, string>;
}

function stringMap(
  r: JsonReader,
  value: unknown,
  path: string,
  check: (v: string, p: string) => void,
) {
  const o = value === undefined ? {} : r.object(value, path);
  return new Map(
    Object.entries(o).map(([key, v]) => {
      const name = r.string(v, field(path, key));
      check(name, field(path, key));
      return [key, name] as const;
    }),
  );
}

/** Reads db/archetypes.json; every archetype must have a sheet, every palette must exist. */
export function readArchetypeFile(
  json: unknown,
  sheets: ReadonlySet<string>,
  palettes: ReadonlySet<string>,
  file = 'db/archetypes.json',
): ArchetypeFile {
  const r = createJsonReader(file);
  const o = r.object(json, '');
  const sheet = (name: string, path: string) => {
    if (!sheets.has(name)) r.fail(path, `"${name}" has no sprite sheet`);
  };
  const taxa = stringMap(r, o.taxa, 'taxa', sheet);
  const overrides = stringMap(r, o.palettes, 'palettes', (name, path) => {
    if (!palettes.has(name)) r.fail(path, `"${name}" is not in palettes.json`);
  });
  for (const key of overrides.keys()) sheet(key, field('palettes', key));
  return { taxa, palettes: overrides };
}

/** The class look an archetype stands for, when it is one of the class sheets. */
const classLook = (archetype: string) =>
  [...Object.values(CLASS_ART), DEFAULT_ART].find((art) => art.archetype === archetype);

/**
 * Each archetype's defaults: the best-known hand-set animal it draws (`rank`
 * orders them, best first), else its class look; the file's palette wins.
 */
export function archetypeDefaults(
  nodes: Iterable<ArtNode>,
  rank: (a: ArtNode, b: ArtNode) => number,
  file: ArchetypeFile,
): Map<string, ArchetypeDefault> {
  const out = new Map<string, ArchetypeDefault>();
  const handSet = [...nodes].filter((n) => n.own?.archetype && n.own.palette).sort(rank);
  for (const node of handSet) {
    const own = node.own as Art;
    if (out.has(own.archetype)) continue;
    out.set(own.archetype, {
      movement: own.movement,
      tint: own.tint,
      emoji: own.emoji,
      ...(own.palette ? { palette: own.palette } : {}),
    });
  }
  for (const [archetype, palette] of file.palettes) {
    const base = out.get(archetype) ?? classLook(archetype) ?? DEFAULT_ART;
    out.set(archetype, { movement: base.movement, tint: base.tint, emoji: base.emoji, palette });
  }
  return out;
}

/**
 * The map the art resolver uses: the file's taxa, and each archetype's
 * defaults from its best-known hand-set animal (most sitelinks first).
 */
export function archetypeMapOf(
  file: ArchetypeFile | undefined,
  nodes: ReadonlyMap<string, ArtNode>,
  sitelinksOf: (id: string) => unknown,
): ArchetypeMap {
  const known = file ?? { taxa: new Map<string, string>(), palettes: new Map<string, string>() };
  const links = (id: string) => {
    const n = sitelinksOf(id);
    return typeof n === 'number' ? n : -1;
  };
  const rank = (a: ArtNode, b: ArtNode) => links(b.id) - links(a.id) || a.id.localeCompare(b.id);
  return { taxa: known.taxa, defaults: archetypeDefaults(nodes.values(), rank, known) };
}
