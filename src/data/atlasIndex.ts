// The sprite atlas index (v3 Step 10, assets/atlas/index.json, written by
// scripts/lib/atlas/build.ts): the atlas images, and where each archetype's
// sheet sits in one, as a row of frames with its tags. Read with the usual
// checks, so a bad index fails clearly instead of drawing garbage.
import { ATLAS, type SpriteTier } from '@/config/data';
import { createJsonReader, field, item, type JsonReader } from './jsonReader';

export interface AtlasImage {
  /** Path under public/ (content-hashed in a build). */
  readonly file: string;
  readonly tier: SpriteTier;
  readonly width: number;
  readonly height: number;
}

export interface AtlasTag {
  readonly from: number;
  readonly to: number;
  readonly fps: number;
}

/** One archetype's sheet: frames side by side from (x, y) in its atlas. */
export interface AtlasSheet {
  readonly atlas: number;
  readonly x: number;
  readonly y: number;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly frames: number;
  readonly tags: Readonly<Record<string, AtlasTag>>;
  readonly tier: SpriteTier;
}

export interface AtlasIndex {
  readonly atlases: readonly AtlasImage[];
  readonly sheets: ReadonlyMap<string, AtlasSheet>;
}

function readTags(r: JsonReader, value: unknown, path: string, frames: number) {
  const tags = Object.entries(r.object(value, path)).map(([name, raw]) => {
    const p = field(path, name);
    const t = r.object(raw, p);
    const tag = {
      from: r.integer(t.from, field(p, 'from')),
      to: r.integer(t.to, field(p, 'to')),
      fps: r.number(t.fps, field(p, 'fps')),
    };
    if (tag.from < 0 || tag.to < tag.from || tag.to >= frames)
      r.fail(p, `runs past the sheet's ${frames} frames`);
    return [name, tag] as const;
  });
  return Object.fromEntries(tags);
}

function readSheet(
  r: JsonReader,
  value: unknown,
  path: string,
  atlases: readonly AtlasImage[],
): AtlasSheet {
  const o = r.object(value, path);
  const n = (key: string) => r.integer(o[key], field(path, key));
  const sheet = {
    atlas: n('atlas'),
    x: n('x'),
    y: n('y'),
    frameWidth: n('frameWidth'),
    frameHeight: n('frameHeight'),
    frames: n('frames'),
    tier: r.oneOf(o.tier, ATLAS.tiers, field(path, 'tier')),
  };
  const atlas = atlases[sheet.atlas];
  if (!atlas) return r.fail(field(path, 'atlas'), `there is no atlas ${sheet.atlas}`);
  const fits =
    sheet.frameWidth > 0 &&
    sheet.frameHeight > 0 &&
    sheet.frames > 0 &&
    sheet.x + sheet.frameWidth * sheet.frames <= atlas.width &&
    sheet.y + sheet.frameHeight <= atlas.height;
  if (!fits) r.fail(path, `lies outside its ${atlas.width}x${atlas.height} atlas`);
  return { ...sheet, tags: readTags(r, o.tags, field(path, 'tags'), sheet.frames) };
}

export function readAtlasIndex(json: unknown, file = ATLAS.index): AtlasIndex {
  const r = createJsonReader(file);
  const o = r.object(json, '');
  const atlases = r.array(o.atlases, 'atlases').map((value, i) => {
    const a = r.object(value, item('atlases', i));
    const p = item('atlases', i);
    return {
      file: r.string(a.file, field(p, 'file')),
      tier: r.oneOf(a.tier, ATLAS.tiers, field(p, 'tier')),
      width: r.integer(a.width, field(p, 'width')),
      height: r.integer(a.height, field(p, 'height')),
    };
  });
  const sheets = Object.entries(r.object(o.sheets, 'sheets')).map(
    ([name, value]) => [name, readSheet(r, value, field('sheets', name), atlases)] as const,
  );
  return { atlases, sheets: new Map(sheets) };
}
