// Dev only (dev/sprites.html, v3 Step 10): what the sprite review page reads
// and writes through the dev server's art API (scripts/vite/devArtApi.ts),
// and the biome backgrounds it stands sprites on.
import { BIOMES, type BiomeId } from '@/config/biomes';
import type { HexColour } from '@/config/colour';
import { GROUND_Y, MAX_VISIBLE_WIDTH, NATIVE_HEIGHT } from '@/config/render';
import type { ReviewStatus } from '@/config/sprites';
import { makeCanvas } from '@/scene/sprites/canvasArt';
import { paintBiome } from '@/scene/stillScene';

const API = '/__dev/art';

export interface Review {
  readonly status: ReviewStatus;
  readonly note?: string;
}

export interface Draft {
  readonly display: string;
  readonly archetype?: string;
  readonly palette: readonly HexColour[];
}

const get = async <T>(path: string, fallback: T): Promise<T> => {
  const response = await fetch(`${API}/${path}`);
  return response.ok ? ((await response.json()) as T) : fallback;
};

export const loadReviews = () => get<Record<string, Review>>('review', {});
export const loadDrafts = async () =>
  (await get<{ drafts: Record<string, Draft> }>('drafts', { drafts: {} })).drafts;
export const loadGuide = async () => (await get<{ text: string }>('guide', { text: '' })).text;

export async function saveReview(sheet: string, review: Review): Promise<string> {
  const response = await fetch(`${API}/review/${sheet}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review),
  });
  return ((await response.json()) as { message?: string }).message ?? String(response.status);
}

/** The strip of a biome a character stands in: STAGE.above rows over the ground, STAGE.below under it. */
export const STAGE = { width: 96, above: 48, below: 8 } as const;

/** Each biome's stage, painted once, as a data URL to use as a background. */
export function biomeStages(): Map<BiomeId, string> {
  const stages = new Map<BiomeId, string>();
  for (const biome of BIOMES) {
    const full = makeCanvas(MAX_VISIBLE_WIDTH, NATIVE_HEIGHT);
    paintBiome(full.ctx, biome.id);
    const height = STAGE.above + STAGE.below;
    const crop = makeCanvas(STAGE.width, height);
    crop.ctx.drawImage(
      full.canvas,
      0,
      GROUND_Y - STAGE.above,
      STAGE.width,
      height,
      0,
      0,
      STAGE.width,
      height,
    );
    stages.set(biome.id, crop.canvas.toDataURL('image/png'));
  }
  return stages;
}
