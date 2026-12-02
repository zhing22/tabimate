// Dev server only (v3 Step 8): what the day editor (dev/days.html) reads and
// writes, through the real compiler:
//   GET  /__dev/v3/prompts            every prompt source (db/prompts/)
//   GET  /__dev/v3/day/<date>         a day source (puzzles-src/), 404 if none
//   POST /__dev/v3/preview            { prompt, day } -> answers, levels, reach
//   POST /__dev/v3/prompt/<id>        saves a prompt source, checked
//   POST /__dev/v3/day/<date>         saves a day source, checked; not a live day
//   POST /__dev/v3/compile/<date>     compiles that day, then the shards and names
// POSTs come only from the dev server's own pages, as JSON (saveDecision.ts).
// The database is loaded once and again whenever npm run db:build or
// db:traits (or a curated.json edit) changes it (devDaysContext.ts).
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin, ViteDevServer } from 'vite';
import { compileContext, type DaysContext } from './devDaysContext.ts';
import { dispatch, type Reply } from './devDaysHandlers.ts';
import { MAX_BODY_BYTES, readBody } from './readBody.ts';
import { refuseForeign } from './saveDecision.ts';

export const DAYS_API = '/__dev/v3/';

export type DaysRoute =
  | { readonly action: 'prompts' }
  | { readonly action: 'preview' }
  | { readonly action: 'day'; readonly date: string }
  | { readonly action: 'saveDay'; readonly date: string }
  | { readonly action: 'compile'; readonly date: string }
  | { readonly action: 'encounters'; readonly date: string }
  | { readonly action: 'prompt'; readonly id: string };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The route a request asks for, or null. Pure, so it is tested without a server. */
export function routeDays(method: string, path: string): DaysRoute | null {
  const [what, arg = ''] = path.replace(/^\//, '').split('?')[0]!.split('/');
  if (method === 'GET' && what === 'prompts' && !arg) return { action: 'prompts' };
  if (what === 'day' && DATE.test(arg)) {
    return { action: method === 'GET' ? 'day' : 'saveDay', date: arg };
  }
  if (method !== 'POST') return null;
  if (what === 'preview' && !arg) return { action: 'preview' };
  if (what === 'prompt' && ID.test(arg)) return { action: 'prompt', id: arg };
  if (what === 'compile' && DATE.test(arg)) return { action: 'compile', date: arg };
  if (what === 'encounters' && DATE.test(arg)) return { action: 'encounters', date: arg };
  return null;
}

const send = (res: ServerResponse, { status, body }: Reply) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
};
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** A POST's body as JSON, or why not (another site, too big, not JSON). */
async function postBody(req: IncomingMessage): Promise<{ json: unknown } | Reply> {
  const { headers } = req;
  const foreign = refuseForeign({
    contentType: headers['content-type'],
    origin: headers.origin,
    host: headers.host,
  });
  if (foreign) return { status: foreign.status, body: foreign };
  const text = await readBody(req);
  if (text === null) return { status: 413, body: { message: `over ${MAX_BODY_BYTES} bytes` } };
  try {
    return { json: JSON.parse(text) as unknown };
  } catch {
    return { status: 400, body: { message: 'the body is not JSON' } };
  }
}

async function handle(server: ViteDevServer, route: DaysRoute, req: IncomingMessage) {
  const ctx: DaysContext = await compileContext(server);
  if (req.method === 'GET') return dispatch(ctx, route, undefined);
  const body = await postBody(req);
  return 'json' in body ? dispatch(ctx, route, body.json) : body;
}

export const devDaysApi = (): Plugin => ({
  name: 'tabimate-dev-days-api',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(DAYS_API, (req, res, next) => {
      const route = routeDays(req.method ?? '', req.url ?? '');
      if (!route) return next();
      handle(server, route, req).then(
        (reply) => send(res, reply),
        (error: unknown) => send(res, { status: 500, body: { message: message(error) } }),
      );
    });
  },
});
