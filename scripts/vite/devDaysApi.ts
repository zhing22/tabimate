// Dev server only (v3 Step 8): what the day editor (dev/days.html) reads and
// writes, through the real compiler, which loads the database once:
//   GET  /__dev/v3/prompts            every prompt source (db/prompts/)
//   GET  /__dev/v3/day/<date>         a day source (puzzles-src/), 404 if none
//   POST /__dev/v3/preview            { prompt, day } -> answers, levels, reach
//   POST /__dev/v3/prompt/<id>        saves a prompt source, checked
//   POST /__dev/v3/day/<date>         saves a day source, checked; not a live day
//   POST /__dev/v3/compile/<date>     compiles that day, then the shards and names
// POSTs come only from the dev server's own pages, as JSON (saveDecision.ts).
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin, ViteDevServer } from 'vite';
import type * as CompileModule from '../days/compileDates.ts';
import type * as FilesModule from '../days/files.ts';
import type * as PreviewModule from '../days/preview.ts';
import type * as SourcesModule from '../days/sources.ts';
import { writeJson } from '../lib/jsonFile.ts';
import { MAX_BODY_BYTES, readBody } from './readBody.ts';
import { refuseForeign } from './saveDecision.ts';

export const DAYS_API = '/__dev/v3/';

export type DaysRoute =
  | { readonly action: 'prompts' | 'preview' }
  | { readonly action: 'day' | 'saveDay' | 'compile'; readonly date: string }
  | { readonly action: 'prompt'; readonly id: string };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The route a request asks for, or null. Pure, so it is tested without a server. */
export function routeDays(method: string, path: string): DaysRoute | null {
  const [what, arg = ''] = path.replace(/^\//, '').split('?')[0]!.split('/');
  if (method === 'GET' && what === 'prompts' && !arg) return { action: 'prompts' };
  if (what === 'day' && DATE.test(arg))
    return { action: method === 'GET' ? 'day' : 'saveDay', date: arg };
  if (method !== 'POST') return null;
  if (what === 'preview' && !arg) return { action: 'preview' };
  if (what === 'prompt' && ID.test(arg)) return { action: 'prompt', id: arg };
  if (what === 'compile' && DATE.test(arg)) return { action: 'compile', date: arg };
  return null;
}

interface Modules {
  compile: typeof CompileModule;
  files: typeof FilesModule;
  preview: typeof PreviewModule;
  sources: typeof SourcesModule;
}

const load = async (server: ViteDevServer): Promise<Modules> => ({
  compile: (await server.ssrLoadModule('/scripts/days/compileDates.ts')) as typeof CompileModule,
  files: (await server.ssrLoadModule('/scripts/days/files.ts')) as typeof FilesModule,
  preview: (await server.ssrLoadModule('/scripts/days/preview.ts')) as typeof PreviewModule,
  sources: (await server.ssrLoadModule('/scripts/days/sources.ts')) as typeof SourcesModule,
});

const send = (res: ServerResponse, status: number, body: unknown) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
};

/** The thrown problem as text (a DataError names the file and field). */
const why = (error: unknown) => (error instanceof Error ? error.message : String(error));

export const devDaysApi = (): Plugin => {
  let context: Promise<CompileModule.CompileContext> | null = null;
  async function handle(
    server: ViteDevServer,
    route: DaysRoute,
    req: IncomingMessage,
    res: ServerResponse,
  ) {
    const m = await load(server);
    context ??= Promise.resolve(m.compile.loadCompileContext());
    const ctx = await context;
    if (route.action === 'prompts')
      return send(res, 200, [...m.files.readPromptSources().values()]);
    if (route.action === 'day') {
      const dates = m.files.daySourceDates();
      if (!dates.includes(route.date))
        return send(res, 404, { message: `no day source for ${route.date}` });
      return send(res, 200, m.files.readDaySourceFile(route.date));
    }
    const foreign = refuseForeign({
      contentType: req.headers['content-type'],
      origin: req.headers.origin,
      host: req.headers.host,
    });
    if (foreign) return send(res, foreign.status, foreign);
    const body = await readBody(req);
    if (body === null)
      return send(res, 413, { message: `the body is over ${MAX_BODY_BYTES} bytes` });
    return act(m, ctx, route, body, res);
  }
  return {
    name: 'tabimate-dev-days-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(DAYS_API, (req, res, next) => {
        const route = routeDays(req.method ?? '', req.url ?? '');
        if (!route) return next();
        handle(server, route, req, res).catch((error: unknown) =>
          send(res, 500, { message: why(error) }),
        );
      });
    },
  };
};

/** The POSTs: preview, save a prompt or a day, compile a day. */
async function act(
  m: Modules,
  ctx: CompileModule.CompileContext,
  route: DaysRoute,
  body: string,
  res: ServerResponse,
) {
  const json = JSON.parse(body) as Record<string, unknown>;
  try {
    if (route.action === 'preview') {
      const prompt = m.sources.readPromptSource(json.prompt, 'prompt');
      const day = m.sources.readDaySource(
        { date: '2000-01-01', prompts: [json.day] },
        'day',
        '2000-01-01',
      );
      return send(res, 200, m.preview.previewPrompt(prompt, day.prompts[0]!, ctx.index));
    }
    if (route.action === 'prompt') {
      m.sources.readPromptSource(json, `db/prompts/${route.id}.json`, route.id);
      await writeJson(`db/prompts/${route.id}.json`, json);
      return send(res, 200, { message: `saved db/prompts/${route.id}.json` });
    }
    if (route.action !== 'saveDay' && route.action !== 'compile') return send(res, 404, {});
    const refused = m.compile.refusal(route.date);
    if (refused) return send(res, 409, { message: `${refused}; released days are frozen` });
    if (route.action === 'saveDay') {
      m.sources.readDaySource(json, `puzzles-src/${route.date}.json`, route.date);
      await writeJson(`puzzles-src/${route.date}.json`, json);
      return send(res, 200, { message: `saved puzzles-src/${route.date}.json` });
    }
    return send(res, 200, compileOne(m, ctx, route.date));
  } catch (error) {
    return send(res, 422, { message: why(error) });
  }
}

function compileOne(m: Modules, ctx: CompileModule.CompileContext, date: string) {
  if (m.files.readDaySourceFile(date).draft) {
    return {
      ok: false,
      lines: [`${date} is a draft: confirm it (untick "draft") and save it first.`],
    };
  }
  const lines: string[] = [];
  const log = { info: (l: string) => lines.push(l), error: (l: string) => lines.push(l) };
  const ok = m.compile.compileDate(ctx, date, log, true);
  if (ok) m.compile.rebuildShardsAndNames(ctx, log);
  return { ok, lines };
}
