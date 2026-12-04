// Real scenery art over the code-drawn placeholders (v3 Step 11): each piece
// (a biome layer, a border's ground tile or gateway, a landmark) whose art
// path has a PNG is repainted from it and registered again under the same
// sprite name, so the live scene and the results stills both show it. A PNG
// of the wrong size is left out (the placeholder stays) with a warning: the
// layouts depend on the Art specs sizes.
import type { KAPLAYCtx } from 'kaplay';

export interface ArtPiece {
  readonly sprite: string;
  readonly canvas: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  readonly art?: string | undefined;
}

/** The pieces given real art, by art path; the rest keep their placeholders. */
export function applySceneryArt(
  k: Pick<KAPLAYCtx, 'loadSprite'>,
  pieces: Iterable<ArtPiece>,
  images: ReadonlyMap<string, CanvasImageSource & { width: number; height: number }>,
): string[] {
  const applied: string[] = [];
  for (const piece of pieces) {
    const image = piece.art ? images.get(piece.art) : undefined;
    if (!image) continue;
    if (image.width !== piece.width || image.height !== piece.height) {
      console.warn(
        `Scenery art ${piece.art ?? ''} is ${image.width}x${image.height}, not ${piece.width}x${piece.height}; keeping the placeholder.`,
      );
      continue;
    }
    const ctx = piece.canvas.getContext('2d');
    if (!ctx) continue;
    ctx.clearRect(0, 0, piece.width, piece.height);
    ctx.drawImage(image, 0, 0);
    k.loadSprite(piece.sprite, piece.canvas);
    applied.push(piece.art!);
  }
  return applied;
}
