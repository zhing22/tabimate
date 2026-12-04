import { describe, expect, it } from 'vitest';
import { AMBIENT, AMBIENT_TUNING } from '@/config/ambient';
import { BIOMES } from '@/config/biomes';
import { createPlacement, placeCreature } from './behaviours';
import { createCreatureChooser, creatureFor, hash01, slotKey } from './slots';

describe('background animals: slot keys and the kept choice', () => {
  it('gives every (slot, biome, layer) its own number, negative slots included', () => {
    const keys = new Set<number>();
    for (let slot = -20; slot <= 20; slot++)
      for (const biome of BIOMES)
        for (const layer of ['far', 'mid'] as const) keys.add(slotKey(slot, biome.id, layer));
    expect(keys.size).toBe(41 * BIOMES.length * 2);
  });

  it('chooses as creatureFor does, and hands back the same creature for a slot seen before', () => {
    const choose = createCreatureChooser(7, []);
    for (let slot = 0; slot < 30; slot++) {
      const c = choose(slot, 'mid', 'forest');
      expect(c).toEqual(creatureFor(7, slot, 'mid', 'forest', []));
      expect(choose(slot, 'mid', 'forest')).toBe(c);
    }
  });
});

describe('background animals: who stands where', () => {
  it('gives every biome creatures whose frequencies per layer add up to at most 1', () => {
    for (const biome of BIOMES) {
      for (const layer of ['far', 'mid'] as const) {
        const sum = AMBIENT[biome.id]
          .filter((d) => d.layer === layer)
          .reduce((s, d) => s + d.frequency, 0);
        expect(sum, `${biome.id} ${layer}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('is the same for everyone on a day, and different on another', () => {
    const day = (seed: number) =>
      Array.from(
        { length: 40 },
        (_, s) => creatureFor(seed, s, 'mid', 'grassland', [])?.archetype ?? null,
      );
    expect(day(42)).toEqual(day(42));
    expect(day(42)).not.toEqual(day(43));
    expect(day(42).some((a) => a !== null)).toBe(true);
    expect(day(42).some((a) => a === null)).toBe(true); // some slots stay empty
  });

  it("now and then shows one of today's answers, moving how it moves", () => {
    const today = [{ archetype: 'big-cat', movement: 'land' as const }];
    const slots = Array.from({ length: 400 }, (_, s) => creatureFor(7, s, 'mid', 'forest', today));
    const answers = slots.filter((c) => c?.archetype === 'big-cat');
    expect(answers.length).toBeGreaterThan(0);
    expect(answers.length).toBeLessThan(400 * AMBIENT_TUNING.todayChance * 2);
    expect(answers[0]?.behaviour).toBe('graze');
  });

  it('hashes to 0..1', () => {
    for (let i = 0; i < 100; i++) {
      const h = hash01(i * 7919, i, i * 3, 2);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(1);
    }
  });
});

describe('background animals: how they move', () => {
  const at = (behaviour: Parameters<typeof placeCreature>[0], t: number, reduced = false) =>
    placeCreature(behaviour, t, 0.3, reduced, createPlacement());

  it('flies across its slot above the walk line, flapping', () => {
    const a = at('fly-across', 0);
    const b = at('fly-across', 1);
    expect(b.dx).toBeLessThan(a.dx); // right to left
    expect(a.dy).toBeLessThan(-AMBIENT_TUNING.flyHeight / 2);
    expect(a.anim).toBe('flap');
  });

  it('grazes and swims within their reach, turning as they go', () => {
    for (let t = 0; t < 60; t += 3) {
      expect(Math.abs(at('graze', t).dx)).toBeLessThanOrEqual(AMBIENT_TUNING.roam.graze);
      expect(Math.abs(at('swim', t).dx)).toBeLessThanOrEqual(AMBIENT_TUNING.roam.swim);
    }
    expect(at('swim', 0).anim).toBe('swim');
    expect(at('perch', 10)).toMatchObject({ dx: 0, anim: null });
  });

  it('with reduced motion shows only still perchers and grazers', () => {
    expect(at('fly-across', 5, true).visible).toBe(false);
    expect(at('swim', 5, true).visible).toBe(false);
    expect(at('graze', 5, true)).toMatchObject({ visible: true, dx: 0, anim: null });
  });
});
