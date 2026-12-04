// Which background animal stands in a slot (v3 Step 11): each layer is split
// into slots AMBIENT_TUNING.slotPx apart; a slot's creature is chosen from its
// biome's AMBIENT entries by a hash of the day's seed, the slot and the
// layer, so everyone sees the same animals; now and then (todayChance) it is
// one of today's answers instead. Pure; each slot is worked out once.
import {
  AMBIENT,
  AMBIENT_TUNING,
  type AmbientBehaviour,
  type AmbientLayer,
} from '@/config/ambient';
import { BIOMES, type BiomeId } from '@/config/biomes';
import type { Movement } from '@/config/animals';

export interface Creature {
  readonly archetype: string;
  readonly behaviour: AmbientBehaviour;
  /** 0..1: where in its slot it stands, and how its motion is offset. */
  readonly phase: number;
}

/** One of today's answers as a background animal: its sheet and how it gets about. */
export interface TodayAnimal {
  readonly archetype: string;
  readonly movement: Movement;
}

const BEHAVIOUR_FOR: Readonly<Record<Movement, AmbientBehaviour>> = {
  land: 'graze',
  sky: 'fly-across',
  water: 'swim',
};

/** A 0..1 number from the seed and three integers (FNV-1a style mixing). */
export function hash01(seed: number, a: number, b: number, c: number): number {
  let h = seed >>> 0;
  for (const n of [a, b, c]) {
    h ^= n & 0xffff;
    h = Math.imul(h, 16777619);
    h ^= n >>> 16;
    h = Math.imul(h, 16777619);
  }
  return ((h ^ (h >>> 15)) >>> 0) / 4_294_967_296;
}

const LAYER_INDEX: Readonly<Record<AmbientLayer, number>> = { far: 1, mid: 2 };
const BIOME_INDEX = new Map(BIOMES.map((b, i) => [b.id, i]));

export function creatureFor(
  seed: number,
  slot: number,
  layer: AmbientLayer,
  biome: BiomeId,
  today: readonly TodayAnimal[],
): Creature | null {
  const key = (BIOME_INDEX.get(biome) ?? 0) * 8 + LAYER_INDEX[layer];
  const roll = hash01(seed, slot, key, 1);
  const phase = hash01(seed, slot, key, 2);
  if (
    layer === 'mid' &&
    today.length > 0 &&
    hash01(seed, slot, key, 3) < AMBIENT_TUNING.todayChance
  ) {
    const animal = today[Math.floor(hash01(seed, slot, key, 4) * today.length)]!;
    return { archetype: animal.archetype, behaviour: BEHAVIOUR_FOR[animal.movement], phase };
  }
  // The biome's creatures of this layer split the roll by their frequencies; past them, none.
  let at = 0;
  for (const def of AMBIENT[biome]) {
    if (def.layer !== layer) continue;
    at += def.frequency;
    if (roll < at) return { archetype: def.archetype, behaviour: def.behaviour, phase };
  }
  return null;
}

/** One number per (slot, biome, layer): unique for any whole slot, negative ones too. */
export const slotKey = (slot: number, biome: BiomeId, layer: AmbientLayer): number =>
  (slot * BIOMES.length + (BIOME_INDEX.get(biome) ?? 0)) * 2 + (layer === 'far' ? 0 : 1);

/**
 * creatureFor, each slot worked out once and kept by its numeric key, so the
 * frame loop builds no strings or objects for a slot it has seen.
 */
export function createCreatureChooser(seed: number, today: readonly TodayAnimal[]) {
  const chosen = new Map<number, Creature | null>();
  return (slot: number, layer: AmbientLayer, biome: BiomeId): Creature | null => {
    const key = slotKey(slot, biome, layer);
    let c = chosen.get(key);
    if (c === undefined) chosen.set(key, (c = creatureFor(seed, slot, layer, biome, today)));
    return c;
  };
}
