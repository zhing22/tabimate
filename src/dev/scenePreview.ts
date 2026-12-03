// Dev only: drives the scene with a scripted run so it can be watched (and
// screenshotted) without playing. See dev/scene.html.
import type { AnswerLevel } from '@/config/levels';
import { createBus, type GameEvents } from '@/core/events';
import type { Animal, RoundResult, RunState } from '@/core/types';
import { createScene } from '@/scene/sceneManager';
import { createEmojiSpriteProvider } from '@/scene/sprites/emojiSpriteProvider';
import { createPixelSpriteProvider, readAtlasSheet } from '@/scene/sprites/pixelSpriteProvider';
import { createJsonLoader } from '@/data/jsonLoader';
import { ANIMALS_FILE } from '@/data/localPuzzleSource';
import { createAtlasSheets, loadSpriteArt } from '@/data/spriteArtSource';

const loader = createJsonLoader({ baseUrl: '/' });

// A full 7-prompt day that passes every biome threshold (see config/biomes.ts),
// so each step shows the next biome's art: 85, 135, 160, 260, 360, 460, 560.
const SCRIPT: readonly (readonly [string | null, AnswerLevel | 0])[] = [
  ['tiger', 4], // Grassland
  ['snow-leopard', 3], // Forest; two big cats, one sheet
  ['platypus', 2], // no sheet yet: emoji
  ['tiger', 5], // Rocky hills; shiny: white tiger
  ['snow-leopard', 5], // Rainforest; shiny: golden
  ['lion', 5], // Wetland
  ['cheetah', 5], // Snowy peak
];
const STEP_MS = 2_500;

const resultOf = ([animalId, level]: (typeof SCRIPT)[number]): RoundResult =>
  animalId === null || level === 0
    ? { promptId: 'p', timeMs: 1, match: { level: 0, animalId: null, strategy: null, input: 'x' } }
    : { promptId: 'p', timeMs: 1, match: { level, animalId, strategy: 'exact', input: animalId } };

async function main() {
  const atlas = createAtlasSheets(loader);
  const params = new URLSearchParams(location.search);
  const animals = (await loader.load(ANIMALS_FILE)) as Animal[];
  const bus = createBus<GameEvents>();
  const scene = createScene(document.querySelector<HTMLElement>('#scene')!, bus, {
    animals: new Map(animals.map((a) => [a.id, a])),
    puzzleDate: '2026-11-12',
    createSprites: (k) =>
      params.has('emoji')
        ? createEmojiSpriteProvider(k)
        : createPixelSpriteProvider(k, {
            loadArt: () => loadSpriteArt(loader),
            loadSheet: async (archetype) => readAtlasSheet(await atlas(archetype)),
            fallback: createEmojiSpriteProvider(k),
          }),
  });
  document.querySelector('#stats')!.textContent = 'loading sprites';
  await scene.ready;

  // The scene joins each answer as its reveal shows the name, and moves to a
  // new biome by itself when the score crosses a threshold.
  const play = (i: number) => {
    bus.emit('answerMatched', { round: i, result: resultOf(SCRIPT[i]!) });
  };

  if (params.has('restore')) {
    const results = SCRIPT.map(resultOf);
    const state: RunState = {
      mode: 'daily',
      puzzleDate: '2026-11-12',
      promptCount: results.length,
      results,
      status: 'finished',
      roundEndsAt: null,
      encounterAfter: [],
      encounterResults: [],
      encounterEndsAt: null,
      encounterRestarted: false,
    };
    bus.emit('runRestored', { state });
  } else {
    const jump = Number(params.get('step') ?? 0);
    for (let i = 0; i < Math.min(jump, SCRIPT.length); i++) play(i);
    for (let i = jump; i < SCRIPT.length; i++) setTimeout(() => play(i), (i - jump + 1) * STEP_MS);
  }
  showFrameStats();
}

/** Frames per second and the slowest frame over the last second. */
function showFrameStats() {
  const out = document.querySelector('#stats')!;
  let frames = 0;
  let worst = 0;
  let last = performance.now();
  let windowStart = last;
  const tick = (now: number) => {
    frames++;
    worst = Math.max(worst, now - last);
    last = now;
    if (now - windowStart >= 1_000) {
      out.textContent = `${frames} fps · worst ${worst.toFixed(1)} ms · ${innerWidth}x${innerHeight} @${devicePixelRatio}`;
      frames = 0;
      worst = 0;
      windowStart = now;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const report = (error: unknown) => {
  document.querySelector('#stats')!.textContent =
    `Error: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`;
};
window.addEventListener('error', (event) => report(event.error));
window.addEventListener('unhandledrejection', (event) => report(event.reason));
main().catch(report);
