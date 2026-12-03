// Finished portraits kept between visits (v3 Step 10): Cache Storage, one
// entry per animal and shiny state (its slot), with the version it was made
// from (palette, sheet, cycle) in the entry's metadata. A portrait made from
// older art is simply overwritten, so the cache never grows past one portrait
// per animal, however many art releases a player sees. Where Cache Storage is
// missing (private modes, tests) nothing is kept and portraits are made again.
import { PORTRAIT_CACHE } from '@/config/sprites';
import type { PortraitBlobs } from './portraitRender';

export interface PortraitStore {
  /** The portrait kept in this slot, if it was made from this version; else null. */
  get(slot: string, version: string): Promise<PortraitBlobs | null>;
  /** Keeps a portrait in its slot, replacing whatever version was there. */
  put(slot: string, version: string, blobs: PortraitBlobs): Promise<void>;
}

interface Meta extends Pick<PortraitBlobs, 'width' | 'height' | 'frames' | 'fps'> {
  readonly version: string;
  readonly strip: boolean;
}
const META_HEADER = 'x-portrait';

const urlOf = (slot: string, part: 'still' | 'strip') =>
  `${PORTRAIT_CACHE.prefix}${encodeURIComponent(slot)}/${part}.png`;

export const NO_PORTRAIT_STORE: PortraitStore = {
  get: () => Promise.resolve(null),
  put: () => Promise.resolve(),
};

async function read(cache: Cache, slot: string, version: string): Promise<PortraitBlobs | null> {
  const still = await cache.match(urlOf(slot, 'still'));
  if (!still) return null;
  const {
    version: kept,
    strip: hasStrip,
    ...meta
  } = JSON.parse(still.headers.get(META_HEADER) ?? '{}') as Meta;
  if (kept !== version) return null; // older art: made again, then overwritten
  const strip = hasStrip ? await cache.match(urlOf(slot, 'strip')) : undefined;
  return { ...meta, still: await still.blob(), strip: strip ? await strip.blob() : null };
}

async function write(cache: Cache, slot: string, version: string, blobs: PortraitBlobs) {
  const { still, strip, ...rest } = blobs;
  const meta: Meta = { ...rest, version, strip: strip !== null };
  const headers = { 'content-type': 'image/png', [META_HEADER]: JSON.stringify(meta) };
  await cache.put(urlOf(slot, 'still'), new Response(still, { headers }));
  if (strip) await cache.put(urlOf(slot, 'strip'), new Response(strip, { headers }));
  else await cache.delete(urlOf(slot, 'strip')); // an older version's cycle must not linger
}

/** The portraits kept in `caches` (the browser's Cache Storage). */
export function cachedPortraits(caches: CacheStorage | undefined): PortraitStore {
  if (!caches) return NO_PORTRAIT_STORE;
  const open = () => caches.open(PORTRAIT_CACHE.name);
  return {
    async get(slot, version) {
      try {
        return await read(await open(), slot, version);
      } catch {
        return null; // a broken cache only costs a recolour
      }
    },
    async put(slot, version, blobs) {
      try {
        await write(await open(), slot, version, blobs);
      } catch {
        // Full or refused: the portrait still shows, it just isn't kept.
      }
    },
  };
}
