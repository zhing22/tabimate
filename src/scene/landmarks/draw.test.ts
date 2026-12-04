import { describe, expect, it } from 'vitest';
import { LANDMARKS } from '@/config/landmarks';
import { distanceFor } from '@/core/journey';
import { createLandmarkDrawer } from './draw';
import type { LandmarkSprite } from './load';

const sprite = (index: number): LandmarkSprite => {
  const def = LANDMARKS[index]!;
  return {
    def,
    sprite: def.id,
    canvas: {} as HTMLCanvasElement,
    width: 20,
    height: 20,
    worldX: distanceFor(def.score),
    art: `landmarks/${def.art}`,
  };
};

describe('createLandmarkDrawer', () => {
  it('draws the landmarks of one layer that are on screen', () => {
    const drawn: string[] = [];
    const draw = createLandmarkDrawer(
      { image: (piece) => void drawn.push((piece as LandmarkSprite).sprite) },
      LANDMARKS.map((_, i) => sprite(i)),
    );
    const fountain = sprite(0); // ground, Town
    draw('ground', fountain.worldX, fountain.worldX - 100, 200);
    expect(drawn).toEqual(['town-fountain']);
    drawn.length = 0;
    draw('mid', fountain.worldX, fountain.worldX - 100, 200);
    expect(drawn).toContain('old-windmill'); // the mid layer: close by, at its parallax
    expect(drawn).not.toContain('town-fountain');
  });
});
