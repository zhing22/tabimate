// The art tools' actions (dev server only, v3 Step 10): palette drafts to
// approve or reject (art/palette-drafts.json; an approval goes into
// palettes.json and the animal's curated.json entry) and each sheet's review
// (art/review.json). A registry by route action, like devDaysHandlers.ts.
import { readFileSync } from 'node:fs';
import { AUTO_PALETTE } from '../../src/config/autoPalette.ts';
import { DB_PATHS } from '../../src/config/db.ts';
import { SPRITE_REVIEW, type ReviewStatus } from '../../src/config/sprites.ts';
import { PALETTE_SLOTS } from '../../src/config/render.ts';
import { readJsonOr } from '../db/files.ts';
import { writeJson } from '../lib/jsonFile.ts';
import { decide, emptyDrafts, type PaletteDraftFile } from '../palettes/drafts.ts';
import type { Reply } from './devRequest.ts';

export type ArtRoute =
  | { readonly action: 'drafts' }
  | { readonly action: 'decide'; readonly id: string }
  | { readonly action: 'review' }
  | { readonly action: 'mark'; readonly archetype: string }
  | { readonly action: 'guide' };

type Handler<A extends ArtRoute['action']> = (
  route: Extract<ArtRoute, { action: A }>,
  json: unknown,
) => Reply | Promise<Reply>;

const ok = (body: unknown): Reply => ({ status: 200, body });
const bad = (message: string): Reply => ({ status: 422, body: { message } });
const drafts = () => readJsonOr<PaletteDraftFile>(AUTO_PALETTE.drafts, emptyDrafts());

// Checked here, not with data/validateArt.ts: the dev server loads this file
// with its config, where the game's "@/" imports don't resolve.
const isPalette = (v: unknown): v is string[] =>
  Array.isArray(v) &&
  v.length === PALETTE_SLOTS &&
  v.every((c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c));

/** Approving puts the palette in palettes.json under the animal's id and gives it to the animal. */
async function approve(id: string, palette: unknown): Promise<void> {
  const palettes = readJsonOr<Record<string, unknown>>(DB_PATHS.palettes, {});
  if (!isPalette(palette)) throw new Error(`a palette is ${PALETTE_SLOTS} #rrggbb colours`);
  await writeJson(DB_PATHS.palettes, { ...palettes, [id]: palette });
  const curated = readJsonOr<Record<string, Record<string, unknown>>>(DB_PATHS.curated, {});
  await writeJson(DB_PATHS.curated, { ...curated, [id]: { ...curated[id], palette: id } });
}

async function decideDraft(id: string, json: unknown): Promise<Reply> {
  const { approve: yes, palette } = (json ?? {}) as { approve?: unknown; palette?: unknown };
  if (typeof yes !== 'boolean') return bad('"approve" must be true or false');
  const file = drafts();
  const draft = file.drafts[id];
  if (!draft) return { status: 404, body: { message: `no palette draft for ${id}` } };
  try {
    if (yes) await approve(id, palette ?? draft.palette);
  } catch (error) {
    return bad(error instanceof Error ? error.message : String(error));
  }
  await writeJson(AUTO_PALETTE.drafts, decide(file, id, yes));
  return ok({ message: yes ? `approved ${id}` : `rejected ${id}` });
}

async function markSheet(archetype: string, json: unknown): Promise<Reply> {
  const { status, note } = (json ?? {}) as { status?: unknown; note?: unknown };
  if (!SPRITE_REVIEW.statuses.includes(status as ReviewStatus)) {
    return bad(`"status" must be one of ${SPRITE_REVIEW.statuses.join(', ')}`);
  }
  const review = readJsonOr<Record<string, unknown>>(SPRITE_REVIEW.file, {});
  const entry = { status, ...(typeof note === 'string' && note ? { note } : {}) };
  await writeJson(SPRITE_REVIEW.file, { ...review, [archetype]: entry });
  return ok({ message: `${archetype}: ${String(status)}` });
}

export const ART_HANDLERS: { readonly [A in ArtRoute['action']]: Handler<A> } = {
  drafts: () => ok(drafts()),
  decide: ({ id }, json) => decideDraft(id, json),
  review: () => ok(readJsonOr<object>(SPRITE_REVIEW.file, {})),
  mark: ({ archetype }, json) => markSheet(archetype, json),
  guide: () => ok({ text: readFileSync(SPRITE_REVIEW.styleGuide, 'utf8') }),
};

export const dispatchArt = (route: ArtRoute, json: unknown) =>
  (ART_HANDLERS[route.action] as (r: ArtRoute, j: unknown) => Reply | Promise<Reply>)(route, json);
