import { describe, expect, it } from 'vitest';
import type { PortraitImage } from '@/core/portrait';
import type { Animal } from '@/core/types';
import { portraitQueue } from './portraitQueue';

const look = (id: string) => ({ id }) as Animal;
const image = (id: string) => ({ src: id }) as PortraitImage;

/** A maker whose portraits finish only when the test says so. */
function slowMaker() {
  const asked: string[] = [];
  const finish = new Map<string, () => void>();
  const portraits = (animal: Animal | null) =>
    new Promise<PortraitImage | null>((resolve) => {
      asked.push(animal!.id);
      finish.set(animal!.id, () => resolve(image(animal!.id)));
    });
  return { portraits, asked, finish: (id: string) => finish.get(id)!() };
}

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('portraitQueue', () => {
  it('makes a few at once, the rest waiting in order', async () => {
    const m = slowMaker();
    const q = portraitQueue(m.portraits, 2);
    for (const id of ['a', 'b', 'c']) q.request(look(id), () => {});
    expect(m.asked).toEqual(['a', 'b']);
    m.finish('a');
    await tick();
    expect(m.asked).toEqual(['a', 'b', 'c']);
  });

  it('drops a waiting look once every cell asking for it is gone', async () => {
    const m = slowMaker();
    const q = portraitQueue(m.portraits, 1);
    q.request(look('a'), () => {});
    const cancel = q.request(look('b'), () => {});
    q.request(look('c'), () => {});
    cancel();
    expect(q.waiting()).toBe(1);
    m.finish('a');
    await tick();
    expect(m.asked).toEqual(['a', 'c']);
  });

  it('shares one portrait between cells, answers a made one at once, and tells no cancelled cell', async () => {
    const m = slowMaker();
    const q = portraitQueue(m.portraits, 1);
    const got: string[] = [];
    q.request(look('a'), (i) => got.push(`1:${i!.src}`));
    const cancel = q.request(look('a'), (i) => got.push(`2:${i!.src}`));
    cancel();
    m.finish('a');
    await tick();
    q.request(look('a'), (i) => got.push(`3:${i!.src}`));
    expect(got).toEqual(['1:a', '3:a']);
    expect(m.asked).toEqual(['a']);
  });
});
