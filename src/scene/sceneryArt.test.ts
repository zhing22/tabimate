import { describe, expect, it, vi } from 'vitest';
import { applySceneryArt, type ArtPiece } from './sceneryArt';

/** A canvas stand-in that records what is drawn on it. */
function fakeCanvas() {
  const ctx = { clearRect: vi.fn(), drawImage: vi.fn() };
  return { canvas: { getContext: () => ctx } as unknown as HTMLCanvasElement, ctx };
}

describe('applySceneryArt', () => {
  it('repaints a piece whose PNG exists and fits, and registers it again', () => {
    const far = fakeCanvas();
    const gate = fakeCanvas();
    const pieces: ArtPiece[] = [
      { sprite: 'town/layer0', canvas: far.canvas, width: 320, height: 90, art: 'biomes/town/far' },
      {
        sprite: 'gate',
        canvas: gate.canvas,
        width: 22,
        height: 28,
        art: 'borders/town-grassland/gateway',
      },
    ];
    const image = { width: 320, height: 90 } as unknown as HTMLImageElement;
    const loadSprite = vi.fn();
    const applied = applySceneryArt({ loadSprite }, pieces, new Map([['biomes/town/far', image]]));
    expect(applied).toEqual(['biomes/town/far']);
    expect(far.ctx.drawImage).toHaveBeenCalledWith(image, 0, 0);
    expect(loadSprite).toHaveBeenCalledWith('town/layer0', far.canvas);
    expect(gate.ctx.drawImage).not.toHaveBeenCalled(); // no art: the placeholder stays
  });

  it('keeps the placeholder for art of the wrong size', () => {
    const far = fakeCanvas();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const piece: ArtPiece = { sprite: 's', canvas: far.canvas, width: 320, height: 90, art: 'a' };
    const wrong = { width: 100, height: 90 } as unknown as HTMLImageElement;
    expect(applySceneryArt({ loadSprite: vi.fn() }, [piece], new Map([['a', wrong]]))).toEqual([]);
    expect(far.ctx.drawImage).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
