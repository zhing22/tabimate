import { describe, expect, it } from 'vitest';
import { localSkyTint } from './localTint';
import { createSkyTinter } from './tintSky';

describe('the tinted sky', () => {
  it('mixes the tint into the top and the bottom by its amount, and nothing at amount 0', () => {
    let tint = { tint: '#000000' as const, amount: 0.5 };
    const tinted = createSkyTinter(() => tint);
    const sky = { top: { r: 200, g: 100, b: 50 }, bottom: { r: 100, g: 100, b: 100 } };
    expect(tinted(sky)).toEqual({ top: { r: 100, g: 50, b: 25 }, bottom: { r: 50, g: 50, b: 50 } });
    tint = { tint: '#000000', amount: 0 };
    const again = tinted(sky);
    expect(again.top).toEqual(sky.top);
    expect(again).toBe(tinted(sky)); // one result object, reused every frame
  });

  it("follows the player's clock, checked at most once a minute", () => {
    let now = new Date(2026, 11, 9, 12, 0);
    const tint = localSkyTint(() => now.getTime());
    expect(tint().amount).toBe(0); // noon
    now = new Date(2026, 11, 9, 12, 0, 30); // half a minute on: not checked again
    expect(tint().amount).toBe(0);
    now = new Date(2026, 11, 9, 23, 0);
    expect(tint().tint).toBe('#14183a');
  });
});
