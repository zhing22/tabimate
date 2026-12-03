import { afterEach, describe, expect, it, vi } from 'vitest';
import { cachedPortraits, NO_PORTRAIT_STORE } from './portraitCache';
import type { PortraitBlobs, PortraitJob } from './portraitRender';

vi.mock('./portraitRender', () => ({
  renderPortrait: vi.fn(() => Promise.resolve({ main: true })),
}));
const { createPortraitMaker } = await import('./portraitMaker');

/** Cache Storage in memory: one cache, keyed by URL. */
function fakeCaches(kept = new Map<string, Response>()): CacheStorage {
  const cache = {
    match: (url: string) => Promise.resolve(kept.get(url)?.clone()),
    put: (url: string, response: Response) => Promise.resolve(void kept.set(url, response)),
    delete: (url: string) => Promise.resolve(kept.delete(url)),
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
    expect(await store.get('tiger/plain', 'v1')).toBeNull();
    await store.put('tiger/plain', 'v1', blobs);
    const back = await store.get('tiger/plain', 'v1');
    expect(back).toMatchObject({ width: 16, height: 16, frames: 4, fps: 8 });
    expect(await back!.strip!.text()).toBe('walk');
  });

  it('keeps one portrait per slot: new art overwrites the old, never adding to it', async () => {
    const kept = new Map<string, Response>();
    const store = cachedPortraits(fakeCaches(kept));
    await store.put('tiger/plain', 'v1', blobs);
    expect(await store.get('tiger/plain', 'v2')).toBeNull(); // made from older art
    await store.put('tiger/plain', 'v2', { ...blobs, strip: null, frames: 1 });
    expect(kept.size).toBe(1); // the still only: v1's strip went with it
    expect(await store.get('tiger/plain', 'v2')).toMatchObject({ strip: null });
    expect(await store.get('tiger/plain', 'v1')).toBeNull();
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

  it('moves to the main thread when the worker never answers', async () => {
    vi.useFakeTimers();
    try {
      vi.stubGlobal('Worker', class {});
      vi.stubGlobal('OffscreenCanvas', class {});
      const silent = Object.assign(new EventTarget(), { postMessage: vi.fn(), terminate: vi.fn() });
      const make = createPortraitMaker(() => silent as unknown as Worker, 1_000);
      const waiting = make(job);
      await vi.advanceTimersByTimeAsync(1_000);
      expect(await waiting).toEqual({ main: true });
      expect(silent.terminate).toHaveBeenCalled();
      expect(await make(job)).toEqual({ main: true }); // later jobs skip the worker
      expect(silent.postMessage).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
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
