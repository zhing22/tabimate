import { describe, expect, it } from 'vitest';
import type { Animal } from '@/core/types';
import { createSpriteLoads } from './spriteLoads';
import type { SpriteProvider } from './sprites/spriteProvider';

const animal = (id: string, extra: Partial<Animal> = {}): Animal => ({
  id,
  display: id,
  aliases: [],
  archetype: 'bear',
  movement: 'land',
  size: 'M',
  tint: '#808080',
  emoji: '🐻',
  kind: 'species',
  ...extra,
});

function provider() {
  const loaded: string[][] = [];
  const sprites: SpriteProvider = {
    load: (animals) => {
      loaded.push([...animals].map((a) => a.id));
      return Promise.resolve();
    },
    spriteFor: () => ({ name: 'x', facesLeft: false }),
    playerSprite: (outfit) => ({ name: `traveller/${outfit}`, facesLeft: false }),
    portrait: () => null,
  };
  return { sprites, loaded };
}

const animals = new Map(
  [
    animal('bear', { kind: 'group', representative: 'brown-bear' }),
    animal('brown-bear'),
    animal('panda'),
  ].map((a) => [a.id, a]),
);

describe('createSpriteLoads', () => {
  it('makes every sprite up front on a small day', async () => {
    const { sprites, loaded } = provider();
    const loads = createSpriteLoads(sprites, animals, 10);
    await loads.ensure(['bear']);
    expect(loaded).toEqual([['bear', 'brown-bear', 'panda']]);
  });

  it('on a big day, makes each when needed, a group with its representative, once', async () => {
    const { sprites, loaded } = provider();
    const loads = createSpriteLoads(sprites, animals, 2);
    await loads.ensure(['bear', null]);
    await loads.ensure(['brown-bear', 'bear', 'unknown']);
    await loads.ensure(['panda']);
    expect(loaded).toEqual([[], ['bear', 'brown-bear'], ['panda']]);
  });
});
