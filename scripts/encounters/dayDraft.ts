// A day's encounters drafted from its sources (v3 Step 9), shared by
// npm run encounters:draft and the day editor: the day compiled in memory
// (without encounters) gives each prompt's levels, then draft.ts picks.
import type { AnimalClass } from '../../src/config/traits.ts';
import type { Animal, EncounterItem } from '../../src/core/types.ts';
import type { Db } from '../days/answers.ts';
import { compileDay } from '../days/compile.ts';
import type { CompileContext } from '../days/compileDates.ts';
import * as files from '../days/files.ts';
import { classPools, draftEncounters, redraftSlot } from './draft.ts';

const pooled = new WeakMap<Db, Map<AnimalClass, Animal[]>>();
const poolsFor = (db: Db) => {
  let pools = pooled.get(db);
  if (!pools) pooled.set(db, (pools = classPools(db)));
  return pools;
};

/** The day's prompts compiled as they stand (its levels), or why not. */
function compiledPrompts(ctx: CompileContext, date: string) {
  const day = files.readDaySourceFile(date);
  const { bundle, problems } = compileDay({
    day: { ...day, encounters: [], encountersDraft: false },
    prompts: files.readPromptSources(),
    db: ctx.db,
    catalogue: files.catalogueIds(),
    palettes: files.readPalettes(),
    index: ctx.index,
  });
  return { prompts: bundle.prompts, problems };
}

export interface DayDraftOptions {
  /** Draft only this encounter (0-based) again, keeping `current`'s others. */
  readonly slot?: number;
  readonly current?: readonly EncounterItem[];
  readonly attempt?: number | undefined;
}

export function draftDay(ctx: CompileContext, date: string, opts: DayDraftOptions = {}) {
  const { prompts, problems } = compiledPrompts(ctx, date);
  if (problems.length > 0) return { items: [], problems };
  const input = { date, prompts, db: ctx.db, pools: poolsFor(ctx.db), attempt: opts.attempt };
  if (opts.slot === undefined) return draftEncounters(input);
  const current = opts.current ?? [];
  const slot = redraftSlot(input, opts.slot, current);
  if (!slot.item) return { items: [...current], problems: [slot.problem] };
  return { items: current.map((e, i) => (i === opts.slot ? slot.item : e)), problems: [] };
}
