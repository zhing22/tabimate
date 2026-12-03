import { describe, expect, it, vi } from 'vitest';
import { TEMPLATE_KEYS, type Palette } from '@/config/render';
import { PORTRAIT_BUDGET } from '@/config/performance';
import { ANIMALS } from '@/core/matcher/testFixtures';
import type { Animal } from '@/core/types';
import { hexToRgb } from './paletteUtils';
import type { PortraitStore } from './portraitCache';
import type { PortraitBlobs, PortraitJob } from './portraitRender';
import type { LoadedSheet } from './sheetImages';
import { createStillPortraits } from './stillPortraits';

const PALETTE: Palette = ['#111111', '#cc2200', '#881100', '#ff6644', '#330000', '#ffffff'];
const SHEET: LoadedSheet = {
  info: {
    frames: [{ x: 0, y: 0, w: 1, h: 1 }],
    offsets: [{ x: 0, y: 0 }],
    tags: { walk: { from: 0, to: 0, fps: 8 } },
    frameWidth: 1,
    frameHeight: 1,
  },
  pixels: {
    width: 1,
    height: 1,
    data: new Uint8ClampedArray([...hexToRgb(TEMPLATE_KEYS[1]), 255]),
  },
};
const blobs = (): PortraitBlobs => ({
  still: new Blob(['still'], { type: 'image/png' }),
  strip: new Blob(['strip'], { type: 'image/png' }),
  width: 1,
  height: 1,
  frames: 1,
  fps: 8,
});

/** A store in memory, as Cache Storage would keep it. */
function memoryStore(): PortraitStore & { size: () => number } {
  const kept = new Map<string, { version: string; blobs: PortraitBlobs }>();
  return {
    get: (slot, version) => {
      const entry = kept.get(slot);
      return Promise.resolve(entry?.version === version ? entry.blobs : null);
    },
    put: (slot, version, blobs) => Promise.resolve(void kept.set(slot, { version, blobs })),
    size: () => kept.size,
  };
}

function setup(animals: readonly Animal[], store = memoryStore()) {
  const loadSheet = vi.fn(() => Promise.resolve(SHEET));
  const maker = vi.fn<(job: PortraitJob) => Promise<PortraitBlobs>>(() => Promise.resolve(blobs()));
  const portraits = createStillPortraits({
    animals: new Map(animals.map((a) => [a.id, a])),
    loadArt: () =>
      Promise.resolve({
        palettes: new Map([['p', PALETTE]]),
        animals: new Map(animals.map((a) => [a.id, { palette: 'p' }])),
        sheets: ['big-cat'],
        sheetVersions: new Map([['big-cat', 'atlas.abc.png@0,0,1']]),
      }),
    loadSheet,
    maker,
    store,
  });
  return { portraits, loadSheet, maker, store };
}

const many = (n: number): Animal[] =>
  Array.from({ length: n }, (_, i) => ({
    ...ANIMALS.get('tiger')!,
    id: `animal-${i}`,
    archetype: 'big-cat',
  }));

describe('portraits through the maker and the store', () => {
  it('makes a portrait once, keeps it, and shows it as object URLs', async () => {
    const [tiger] = many(1);
    const t = setup([tiger!]);
    const image = await t.portraits(tiger!, false);
    expect(image?.src).toMatch(/^blob:/);
    expect(image?.walk?.frames).toBe(1);
    expect(t.maker).toHaveBeenCalledTimes(1);
    expect(t.maker.mock.calls[0]![0]).toMatchObject({ palette: PALETTE, tag: 'walk' });
    expect(t.store.size()).toBe(1);
  });

  it('serves a kept portrait on the next visit without loading or recolouring a sheet', async () => {
    const [tiger] = many(1);
    const store = memoryStore();
    await setup([tiger!], store).portraits(tiger!, false);
    const next = setup([tiger!], store); // a new page load, same Cache Storage
    expect(await next.portraits(tiger!, false)).not.toBeNull();
    expect(next.loadSheet).not.toHaveBeenCalled();
    expect(next.maker).not.toHaveBeenCalled();
  });

  it(`shows ${PORTRAIT_BUDGET.animals} kept portraits within ${PORTRAIT_BUDGET.reopenMs} ms`, async () => {
    const animals = many(PORTRAIT_BUDGET.animals);
    const store = memoryStore();
    const first = setup(animals, store);
    await Promise.all(animals.map((a) => first.portraits(a, false)));
    const reopened = setup(animals, store);
    const started = performance.now();
    const images = await Promise.all(animals.map((a) => reopened.portraits(a, false)));
    const ms = performance.now() - started;
    expect(images.every((i) => i !== null)).toBe(true);
    expect(ms).toBeLessThan(PORTRAIT_BUDGET.reopenMs);
  });
});
