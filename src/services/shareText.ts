// The share text: what a finished day looks like when pasted into a chat.
import type { BiomeDef } from '@/config/biomes';
import { MISS_EMOJI } from '@/config/game';
import { LEVELS, type LevelId } from '@/config/levels';
import { placeReached } from '@/core/landmarks';
import { baseTotal, dayTotal, encounterMultiplier, multiplierLine } from '@/core/scoring';
import type { Animal, AnimalId, EncounterResult, RoundResult } from '@/core/types';

/** The encounters in the share text: a sign, then each one won or not (or out of time). */
const ENCOUNTER_MARK = { sign: '⚔️', right: '✅', wrong: '❌' } as const;

/** A finished run, as the share text and (later) a share image need it. */
export interface ShareRun {
  readonly results: readonly RoundResult[];
  readonly animals: ReadonlyMap<AnimalId, Animal>;
  /** The encounters' answers; absent or empty on a day without any. */
  readonly encounterResults?: readonly EncounterResult[];
}

/**
 * What a share shows, as data: no text layout, no URL. The text below uses it,
 * and an image share card can use the same thing later.
 */
export interface ShareCard {
  readonly puzzleNumber: number;
  /** The day's theme name ("Fishy Friday"), or null on a plain day. */
  readonly theme: string | null;
  readonly biome: { readonly name: string; readonly emoji: string };
  /** The last landmark passed, else the biome (v3 Step 11, core/landmarks.ts placeReached). */
  readonly reached: string;
  /** One per prompt, in order. */
  readonly levels: readonly LevelId[];
  /** Each prompt's animal as an emoji (MISS_EMOJI for none), in order. */
  readonly animalEmoji: readonly string[];
  /** The day total, after the encounter multiplier. */
  readonly score: number;
  /** On a day with encounters: each one won or not, and "Base 540 ×1.2 = 648". */
  readonly encounters: { readonly correct: readonly boolean[]; readonly line: string } | null;
}

export function shareCard(
  run: ShareRun,
  puzzleNumber: number,
  biome: BiomeDef,
  theme: string | null = null,
): ShareCard {
  return {
    puzzleNumber,
    theme,
    biome: { name: biome.name, emoji: biome.emoji },
    reached: placeReached(baseTotal(run.results)),
    levels: run.results.map((r) => r.match.level),
    animalEmoji: run.results.map((r) =>
      r.match.animalId === null ? MISS_EMOJI : (run.animals.get(r.match.animalId)?.emoji ?? '🐾'),
    ),
    score: dayTotal(run.results, run.encounterResults),
    encounters: run.encounterResults?.length
      ? {
          correct: run.encounterResults.map((e) => e.correct),
          line: multiplierLine(
            baseTotal(run.results),
            encounterMultiplier(run.encounterResults),
            dayTotal(run.results, run.encounterResults),
          ),
        }
      : null,
  };
}

/**
 * The text players paste into chats:
 *
 *   Tabimate #12 🌲 Forest            (a themed day: Tabimate #31 · Fishy Friday 🌲 Forest)
 *   🟦🟪🟨
 *   🦊🦉🐸
 *   Reached the Great oak · 185
 *   ⚔️ ✅✅❌ · Base 165 ×1.2 = 198         (a day with encounters)
 *   https://…
 *
 * Levels come from config (LEVELS[].emoji), animals as emoji only: the prompts
 * and the animals' names stay unspoiled. Plain lines joined by \n, the link on
 * its own last line, so WhatsApp, Telegram and X all show it as written and
 * turn the link into a preview.
 */
export function buildShareText(
  run: ShareRun,
  puzzleNumber: number,
  biomeReached: BiomeDef,
  url: string,
  theme: string | null = null,
): string {
  const card = shareCard(run, puzzleNumber, biomeReached, theme);
  const title = card.theme
    ? `Tabimate #${card.puzzleNumber} · ${card.theme}`
    : `Tabimate #${card.puzzleNumber}`;
  return [
    `${title} ${card.biome.emoji} ${card.biome.name}`,
    card.levels.map((level) => LEVELS[level].emoji).join(''),
    card.animalEmoji.join(''),
    `Reached the ${card.reached} · ${card.score}`,
    ...(card.encounters ? [encounterShareLine(card.encounters)] : []),
    url,
  ].join('\n');
}

function encounterShareLine(won: NonNullable<ShareCard['encounters']>): string {
  const marks = won.correct.map((c) => (c ? ENCOUNTER_MARK.right : ENCOUNTER_MARK.wrong)).join('');
  return `${ENCOUNTER_MARK.sign} ${marks} · ${won.line}`;
}
