import type { KAPLAYCtx } from 'kaplay';
import type { AmbientLayer } from '@/config/ambient';
import type { BiomeId } from '@/config/biomes';
import type { BiomeArtSprites } from './biomes/load';
import type { BorderSprites } from './borders/load';
import type { BorderKey } from './borders/registry';
import { easeSpan, partyCameraX, partySpan } from './camera';
import { createFootprintDrawer } from './drawFootprints';
import { createSceneryRenderer } from './drawScenery';
import { createTitleCardRenderer } from './drawTitleCard';
import { kaplaySceneryBackend } from './kaplayBackend';
import type { EffectsLayer } from './effects/effectsLayer';
import { createPartyRenderer } from './renderParty';
import type { SceneExtras } from './sceneExtras';
import type { Tint } from './sky/skyLook';
import { createOutfitChange } from './traveller/outfitChange';
import type { SpriteProvider } from './sprites/spriteProvider';
import type { Viewport } from './viewport';
import type { World } from './world';
import type { LandmarkSprite } from './landmarks/load';

export interface RendererDeps {
  readonly art: Readonly<Record<BiomeId, BiomeArtSprites>>;
  readonly borders: ReadonlyMap<BorderKey, BorderSprites>;
  readonly landmarks?: readonly LandmarkSprite[] | undefined;
  readonly sprites: SpriteProvider;
  readonly seed: string;
  readonly effects: Pick<EffectsLayer, 'offset' | 'drawFront'>;
  readonly reducedMotion: boolean;
  /** The time-of-day sky tint (v3 Step 11). */
  readonly skyTint?: (() => Tint) | undefined;
  /** The background animals and weather (sceneExtras.ts), null until their code loads. */
  readonly extras: () => SceneExtras | null;
}

/**
 * Draws the world each frame, back to front: scenery along the strip, the
 * footprints of misses, the party, effects, the weather, and a biome's title
 * card on top. The camera keeps the whole party (traveller and followers) in
 * view. Option objects are made once and reused, so drawing allocates nothing of ours.
 */
export function createRenderer(k: KAPLAYCtx, world: World, deps: RendererDeps) {
  // One function for every frame: it draws the animals once their code is here.
  const afterLayer = (layer: AmbientLayer, cameraX: number, width: number) =>
    deps.extras()?.ambient?.(layer, cameraX, width);
  const drawScenery = createSceneryRenderer(kaplaySceneryBackend(k), { ...deps, afterLayer });
  const drawParty = createPartyRenderer(k, world, deps.sprites, deps.reducedMotion);
  const drawTitleCard = createTitleCardRenderer(k);
  const drawFootprints = createFootprintDrawer(k, world);
  const outfit = createOutfitChange(k, world, deps.reducedMotion);
  // The party's span the camera frames; it eases to the real one as followers join.
  let span = partySpan(world.followers.length);

  return function draw(view: Viewport, ready: boolean) {
    span = easeSpan(span, partySpan(world.followers.length), k.dt(), deps.reducedMotion);
    // Whole native pixels only: a camera between pixels makes everything shimmer.
    const cameraX = partyCameraX(Math.round(world.player.x), span, view.visibleWidth);
    // Everything in the world moves together when an effect shakes the scene.
    k.pushTransform();
    k.pushTranslate(deps.effects.offset.x, deps.effects.offset.y);
    drawScenery(world.state, cameraX, view.drawWidth, world.player.x);
    drawFootprints(cameraX);
    outfit.update();
    if (ready) {
      drawParty(cameraX);
      outfit.draw(cameraX);
      deps.effects.drawFront(); // sparks and twinkles, in front of everyone
    }
    deps.extras()?.weather(world.state, view.drawWidth);
    k.popTransform();
    drawTitleCard(world.titleCard, view.visibleWidth);
  };
}
