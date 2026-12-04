import { describe, expect, it } from 'vitest';
import { LAYERS, PROP_BASE_Y } from '@/config/scenery';
import { landmarkScreenX, landmarkScreenY } from './place';

describe('landmark placement', () => {
  it('lines a landmark up with the traveller when the journey reaches its x, on any layer', () => {
    // The traveller (focus) at world 500, drawn at screen 160 (camera 340).
    for (const layer of ['far', 'mid', 'ground'] as const) {
      expect(landmarkScreenX(500, 20, layer, 500, 340)).toBe(150);
    }
  });

  it('drifts by its layer: far landmarks show long before the traveller arrives', () => {
    const ahead = 1000; // 500 px ahead of the traveller
    expect(landmarkScreenX(ahead, 20, 'ground', 500, 340)).toBe(650); // off screen
    expect(landmarkScreenX(ahead, 20, 'far', 500, 340)).toBe(150 + 500 * LAYERS.far.parallax);
  });

  it('stands on the ground behind the walk line, or at the bottom of its band', () => {
    expect(landmarkScreenY(20, 'ground')).toBe(PROP_BASE_Y - 20);
    expect(landmarkScreenY(20, 'far')).toBe(LAYERS.far.y + LAYERS.far.height - 20);
  });
});
