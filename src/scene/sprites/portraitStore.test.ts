import { afterEach, describe, expect, it, vi } from 'vitest';
import { cachedPortraits, NO_PORTRAIT_STORE } from './portraitCache';
import type { PortraitBlobs, PortraitJob } from './portraitRender';

vi.mock('./portraitRender', () => ({
  renderPortrait: vi.fn(() => Promise.resolve({ main: true })),
}));
const { createPortraitMaker } = await import('./portraitMaker');

/** Cache Storage in memory: one cache, keyed by URL. */
function fakeCaches(): CacheStorage {
  const kept = new Map<string, Response>();
  const cache = {
    match: (url: string) => Promise.resolve(kept.get(url)?.clone()),
    put: (url: string, response: Response) => Promise.resolve(void kept.set(url, response)),
  };
  return { open: () => Promise.resolve(cache) } as unknown as CacheStorage;
}

const blobs: PortraitBlobs = {
  still: new Blob(['s'], { type: 'image/png' }),
  strip: new Blob(['walk'], { type: 'image/png' }),
  width: 16,
  height: 16,
  frames: 4,
  fps: 8,
};

describe('cachedPortraits', () => {
  it('keeps a portrait with its size and cycle, and gives it back', async () => {
    const store = cachedPortraits(fakeCaches());
    expect(await store.get('tiger/plain/x')).toBeNull();
    await store.put('tiger/plain/x', blobs);
    const back = await store.get('tiger/plain/x');
    expect(back).toMatchObject({ width: 16, height: 16, frames: 4, fps: 8 });
    expect(await back!.strip!.text()).toBe('walk');
  });

  it('keeps nothing without Cache Storage', () => {
    expect(cachedPortraits(undefined)).toBe(NO_PORTRAIT_STORE);
  });
});

describe('createPortraitMaker', () => {
  afterEach(() => vi.unstubAllGlobals());
  const job = {} as PortraitJob;

  /** A worker stand-in: posted jobs are answered by `reply`, or it fails. */
  function fakeWorker(reply: (data: { id: number }) => unknown) {
    const target = new EventTarget();
    const worker = Object.assign(target, {
      postMessage: (data: { id: number }) =>
        queueMicrotask(() =>
          target.dispatchEvent(new MessageEvent('message', { data: reply(data) })),
        ),
      terminate: vi.fn(),
    });
    return worker as unknown as Worker & EventTarget;
  }

  it('makes portraits in the worker where the browser can draw there', async () => {
    vi.stubGlobal('Worker', class {});
    vi.stubGlobal('OffscreenCanvas', class {});
    const make = createPortraitMaker(() => fakeWorker(({ id }) => ({ id, blobs })));
    expect(await make(job)).toBe(blobs);
  });

  it('moves to the main thread when the worker fails, and without workers at all', async () => {
    vi.stubGlobal('Worker', class {});
    vi.stubGlobal('OffscreenCanvas', class {});
    let worker: (Worker & EventTarget) | undefined;
    const make = createPortraitMaker(() => (worker = fakeWorker(() => ({}))));
    const waiting = make(job);
    worker!.dispatchEvent(new Event('error'));
    expect(await waiting).toEqual({ main: true });
    vi.unstubAllGlobals();
    expect(await createPortraitMaker()(job)).toEqual({ main: true });
  });
});
