// The day editor API's actions (dev server only, v3 Step 8): a registry keyed
// by route action, each taking the compiler context, its route and the
// request's JSON (undefined for a GET), and giving the reply. A thrown
// DataError (a bad prompt or day) is a 422 naming the field.
import type { EncounterItem } from '../../src/core/types.ts';
import { writeJson } from '../lib/jsonFile.ts';
import type { DaysContext } from './devDaysContext.ts';
import type { DaysRoute } from './devDaysApi.ts';
import type { Reply } from './devRequest.ts';

export type { Reply } from './devRequest.ts';

type Action = DaysRoute['action'];

/** What the editor sends to draft encounters: all of them, or one slot again. */
interface DraftRequest {
  readonly slot?: number;
  readonly current?: readonly EncounterItem[];
  readonly attempt?: number;
}
type RouteOf<A extends Action> = Extract<DaysRoute, { action: A }>;
type Handler<A extends Action> = (
  ctx: DaysContext,
  route: RouteOf<A>,
  json: unknown,
) => Reply | Promise<Reply>;

const ok = (body: unknown): Reply => ({ status: 200, body });
const saved = (path: string): Reply => ok({ message: `saved ${path}` });

/** Turns a thrown problem into a 422 with its message. */
const checked =
  <A extends Action>(handler: Handler<A>): Handler<A> =>
  async (ctx, route, json) => {
    try {
      return await handler(ctx, route, json);
    } catch (error) {
      return {
        status: 422,
        body: { message: error instanceof Error ? error.message : String(error) },
      };
    }
  };

/** A released (live or recorded) day can't be saved or compiled, or null. */
const frozen = (ctx: DaysContext, date: string): Reply | null => {
  const refused = ctx.compile.refusal(date);
  return refused
    ? { status: 409, body: { message: `${refused}; released days are frozen` } }
    : null;
};

function compileDay(ctx: DaysContext, date: string): Reply {
  if (ctx.files.readDaySourceFile(date).draft) {
    return ok({
      ok: false,
      lines: [`${date} is a draft: confirm it (untick "draft") and save it first.`],
    });
  }
  const lines: string[] = [];
  const log = { info: (l: string) => lines.push(l), error: (l: string) => lines.push(l) };
  const done = ctx.compile.compileDate(ctx.db, date, log, true);
  if (done) ctx.compile.rebuildShardsAndNames(ctx.db, log);
  return ok({ ok: done, lines });
}

export const HANDLERS: { readonly [A in Action]: Handler<A> } = {
  prompts: (ctx) => ok([...ctx.files.readPromptSources().values()]),
  day: (ctx, { date }) =>
    ctx.files.daySourceDates().includes(date)
      ? ok(ctx.files.readDaySourceFile(date))
      : { status: 404, body: { message: `no day source for ${date}` } },
  preview: checked((ctx, _, json) => {
    const { prompt, day } = (json ?? {}) as { prompt?: unknown; day?: unknown };
    const source = ctx.sources.readPromptSource(prompt, 'prompt');
    const read = ctx.sources.readDaySource(
      { date: '2000-01-01', prompts: [day] },
      'day',
      '2000-01-01',
    );
    return ok(ctx.preview.previewPrompt(source, read.prompts[0]!, ctx.db.index));
  }),
  prompt: checked(async (ctx, { id }, json) => {
    const path = `db/prompts/${id}.json`;
    ctx.sources.readPromptSource(json, path, id);
    await writeJson(path, json);
    return saved(path);
  }),
  saveDay: checked(async (ctx, { date }, json) => {
    const refused = frozen(ctx, date);
    if (refused) return refused;
    const path = `puzzles-src/${date}.json`;
    ctx.sources.readDaySource(json, path, date);
    await writeJson(path, json);
    return saved(path);
  }),
  compile: checked((ctx, { date }) => frozen(ctx, date) ?? compileDay(ctx, date)),
  // Drafts the day's encounters (or one of them again) for the editor to review; saves nothing.
  encounters: checked((ctx, { date }, json) => {
    const { slot, current, attempt } = (json ?? {}) as DraftRequest;
    const opts = { ...(slot === undefined ? {} : { slot, current: current ?? [] }), attempt };
    return frozen(ctx, date) ?? ok(ctx.encounters.draftDay(ctx.db, date, opts));
  }),
};

/** Runs the route's handler (the registry is typed per action; a route carries its own). */
export const dispatch = (ctx: DaysContext, route: DaysRoute, json: unknown) =>
  (HANDLERS[route.action] as (c: DaysContext, r: DaysRoute, j: unknown) => Reply | Promise<Reply>)(
    ctx,
    route,
    json,
  );
