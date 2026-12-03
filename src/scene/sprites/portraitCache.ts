// Finished portraits kept between visits (v3 Step 10): Cache Storage, keyed by
// animal, palette version and shiny, so reopening the Journal shows every
// portrait without recolouring a sheet. Where Cache Storage is missing
// (private modes, tests) nothing is kept and portraits are made again.
import { PORTRAIT_CACHE } from '@/config/sprites';
import type { PortraitBlobs } from './portraitRender';

export interface PortraitStore {
  get(key: string): Promise<PortraitBlobs | null>;
  put(key: string, blobs: PortraitBlobs): Promise<void>;
}

type Meta = Pick<PortraitBlobs, 'width' | 'height' | 'frames' | 'fps'>;
const META_HEADER = 'x-portrait';

const urlOf = (key: string, part: 'still' | 'strip') =>
  `${PORTRAIT_CACHE.prefix}${encodeURIComponent(key)}/${part}.png`;

export const NO_PORTRAIT_STORE: PortraitStore = {
  get: () => Promise.resolve(null),
  put: () => Promise.resolve(),
};

/** The portraits kept in `caches` (the browser's Cache Storage). */
export function cachedPortraits(caches: CacheStorage | undefined): PortraitStore {
  if (!caches) return NO_PORTRAIT_STORE;
  const open = () => caches.open(PORTRAIT_CACHE.name);
  return {
    async get(key) {
      try {
        const cache = await open();
        const still = await cache.match(urlOf(key, 'still'));
        if (!still) return null;
        const meta = JSON.parse(still.headers.get(META_HEADER) ?? '{}') as Meta;
        const strip = meta.frames > 1 ? await cache.match(urlOf(key, 'strip')) : undefined;
        return { ...meta, still: await still.blob(), strip: strip ? await strip.blob() : null };
      } catch {
        return null; // a broken cache only costs a recolour
      }
    },
    async put(key, blobs) {
      const { still, strip, ...meta } = blobs;
      const headers = { 'content-type': 'image/png', [META_HEADER]: JSON.stringify(meta) };
      try {
        const cache = await open();
        await cache.put(urlOf(key, 'still'), new Response(still, { headers }));
        if (strip) await cache.put(urlOf(key, 'strip'), new Response(strip, { headers }));
      } catch {
        // Full or refused: the portrait still shows, it just isn't kept.
      }
    },
  };
}
