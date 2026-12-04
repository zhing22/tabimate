import { describe, expect, it } from 'vitest';
import { BIOMES } from '@/config/biomes';
import { LANDMARKS } from '@/config/landmarks';
import { landmarkReached, placeReached } from './landmarks';

describe('landmarks', () => {
  it('are in journey order, each inside its own biome and off its border middle', () => {
    const scores = LANDMARKS.map((l) => l.score);
    expect(scores).toEqual([...scores].sort((a, b) => a - b));
    expect(new Set(LANDMARKS.map((l) => l.id)).size).toBe(LANDMARKS.length);
    for (const l of LANDMARKS) {
      const i = BIOMES.findIndex((b) => b.id === l.biome);
      const next = BIOMES[i + 1]?.minScore ?? Infinity;
      expect(l.score, l.id).toBeGreaterThan(BIOMES[i]!.minScore);
      expect(l.score, l.id).toBeLessThan(next);
    }
  });

  it('names the last landmark passed by the base score', () => {
    expect(landmarkReached(0)).toBeNull();
    expect(landmarkReached(10)?.id).toBe('town-fountain');
    expect(landmarkReached(185)?.id).toBe('great-oak');
    expect(landmarkReached(10_000)?.id).toBe('summit-cairn');
  });

  it('says the biome before the first landmark', () => {
    expect(placeReached(0)).toBe('Town');
    expect(placeReached(240)).toBe('Stone arch');
  });
});
