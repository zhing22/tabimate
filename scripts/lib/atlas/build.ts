// Builds the sprite atlases (v3 Step 10) from the source sheets in
// public/assets/sprites/ (Aseprite exports and code-drawn placeholders, listed
// in manifest.json): each sheet laid out as a row (sheetRow.ts), grouped by
// tier, packed (pack.ts) into atlases of at most ATLAS.maxSize square, and
// encoded as PNGs, with the index the game reads (src/data/atlasIndex.ts).
// The caller names the files (plain in dev, content-hashed in a build).
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { ATLAS, type SpriteTier } from '../../../src/config/data.ts';
import { packAtlases, type Packing } from './pack.ts';
import { encodeAtlases } from './encode.ts';
import { sheetRow, type Rgba, type SheetRow } from './sheetRow.ts';

export const SPRITE_SOURCES = 'public/assets/sprites';

/** A sheet drawn by one of our scripts (meta.app names it) is a placeholder; anything else is bespoke art. */
export const tierOf = (json: unknown): SpriteTier => {
  const app = (json as { meta?: { app?: unknown } } | null)?.meta?.app;
  return typeof app === 'string' && app.startsWith('scripts/') ? 'placeholder' : 'bespoke';
};

export interface AtlasSheetEntry {
  readonly atlas: number;
  readonly x: number;
  readonly y: number;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly frames: number;
  readonly tags: SheetRow['tags'];
  readonly tier: SpriteTier;
}

export interface BuiltAtlas {
  /** "placeholder-0.png": the caller puts it under ATLAS.dir, hashed or not. */
  readonly name: string;
  readonly tier: SpriteTier;
  readonly width: number;
  readonly height: number;
  readonly png: Buffer;
}

export interface BuiltAtlases {
  readonly atlases: readonly BuiltAtlas[];
  readonly sheets: Readonly<Record<string, AtlasSheetEntry>>;
}

async function readSheet(dir: string, name: string) {
  const json: unknown = JSON.parse(await readFile(join(dir, `${name}.json`), 'utf8'));
  const { data, info } = await sharp(join(dir, `${name}.png`))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const image: Rgba = { width: info.width, height: info.height, data: new Uint8Array(data) };
  try {
    return { name, tier: tierOf(json), row: sheetRow(json, image) };
  } catch (error) {
    throw new Error(`${name}: ${error instanceof Error ? error.message : String(error)}`, {
      cause: error,
    });
  }
}

export type ReadSheet = Awaited<ReturnType<typeof readSheet>>;

/** Where each sheet ended up, with its frames and tags, by name. */
function sheetEntries(packing: Packing, rows: ReadonlyMap<string, ReadSheet>) {
  const entries = packing.placed.map((p) => {
    const { row, tier } = rows.get(p.name)!;
    const { frameWidth, frameHeight, frames, tags } = row;
    const entry: AtlasSheetEntry = {
      atlas: p.atlas,
      x: p.x,
      y: p.y,
      frameWidth,
      frameHeight,
      frames,
      tags,
      tier,
    };
    return [p.name, entry] as const;
  });
  return Object.fromEntries(entries.sort((a, b) => a[0].localeCompare(b[0])));
}

export async function buildAtlases(dir = SPRITE_SOURCES): Promise<BuiltAtlases> {
  const names = JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8')) as string[];
  const sheets = await Promise.all(names.map((name) => readSheet(dir, name)));
  const rows = new Map(sheets.map((s) => [s.name, s]));
  const items = sheets.map((s) => ({
    name: s.name,
    group: s.tier,
    width: s.row.pixels.width,
    height: s.row.pixels.height,
  }));
  const packing = packAtlases(items, ATLAS.tiers, ATLAS.maxSize);
  return { atlases: await encodeAtlases(packing, rows), sheets: sheetEntries(packing, rows) };
}

/** The index the game reads, with each atlas at the path `fileOf` gives it. */
export const atlasIndex = (built: BuiltAtlases, fileOf: (atlas: BuiltAtlas) => string) => ({
  atlases: built.atlases.map((a) => ({
    file: fileOf(a),
    tier: a.tier,
    width: a.width,
    height: a.height,
  })),
  sheets: built.sheets,
});
