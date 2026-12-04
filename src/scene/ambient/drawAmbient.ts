// Draws the background animals on one layer (v3 Step 11), right after that
// layer: each slot in view, its creature chosen once (slots.ts) from the
// biome mostly in view there, moving by its behaviour (behaviours.ts), smaller
// and muted (ambientSprites.ts). Option objects are reused and the choice is
// kept by a numeric key (slots.ts createCreatureChooser): no allocation per
// frame beyond a slot's first sight.
import type { DrawSpriteOpt, KAPLAYCtx } from 'kaplay';
import { AMBIENT_TUNING, type AmbientLayer } from '@/config/ambient';
import { GROUND_Y } from '@/config/render';
import { LAYERS } from '@/config/scenery';
import { frameAt } from '../sprites/sheet';
import { createWorldState, dominantBiome, worldStateAt } from '../strip';
import type { createAmbientSprites } from './ambientSprites';
import { createPlacement, placeCreature } from './behaviours';
import { createCreatureChooser, type TodayAnimal } from './slots';

export interface AmbientDeps {
  readonly sprites: ReturnType<typeof createAmbientSprites>;
  /** The day's seed as a number (everyone sees the same animals). */
  readonly seed: number;
  readonly today: readonly TodayAnimal[];
  readonly reducedMotion: boolean;
}

export function createAmbientDrawer(k: KAPLAYCtx, deps: AmbientDeps) {
  const creature = createCreatureChooser(deps.seed, deps.today);
  const scratch = createWorldState();
  const placed = createPlacement();
  const pos = k.vec2(0, 0);
  const scale = k.vec2(1, 1);
  const opt: DrawSpriteOpt = { sprite: '', pos, scale, anchor: 'bot', frame: 0, opacity: 1 };
  const { slotPx } = AMBIENT_TUNING;

  function drawSlot(slot: number, layer: AmbientLayer, offset: number, cameraX: number) {
    const layerX = slot * slotPx;
    const biome = dominantBiome(worldStateAt(cameraX + layerX - offset, scratch));
    const c = creature(slot, layer, biome);
    if (!c) return;
    const sprite = deps.sprites.get(biome, c.archetype);
    if (!sprite) return;
    placeCreature(c.behaviour, k.time(), c.phase, deps.reducedMotion, placed);
    if (!placed.visible) return;
    const tag = placed.anim ? (sprite.tags[placed.anim] ?? sprite.tags['walk']) : undefined;
    opt.sprite = sprite.name;
    opt.frame = tag ? frameAt(tag, k.time() + c.phase) : 0;
    opt.flipX = placed.facesLeft;
    pos.x = Math.round(layerX + c.phase * slotPx * 0.6 - offset + placed.dx);
    pos.y = GROUND_Y - AMBIENT_TUNING.lift[layer] + placed.dy;
    scale.x = scale.y = AMBIENT_TUNING.scale[layer];
    k.drawSprite(opt);
  }

  return (layer: AmbientLayer, cameraX: number, width: number) => {
    const offset = Math.round(cameraX * LAYERS[layer].parallax);
    const first = Math.floor((offset - slotPx) / slotPx);
    const last = Math.ceil((offset + width + slotPx) / slotPx);
    for (let s = first; s <= last; s++) drawSlot(s, layer, offset, cameraX);
  };
}
