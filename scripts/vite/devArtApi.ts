// Dev server only (v3 Step 10): what the palette editor and the sprite review
// page read and write (devArtHandlers.ts):
//   GET  /__dev/art/drafts            palette drafts (art/palette-drafts.json)
//   POST /__dev/art/drafts/<id>       { approve, palette? }: approve or reject one
//   GET  /__dev/art/review            each sheet's review (art/review.json)
//   POST /__dev/art/review/<sheet>    { status, note? }
//   GET  /__dev/art/guide             the style guide (art/README.md)
//   GET  /__dev/art/catalogue         the Animal atlas's catalogue (art/catalogue.json)
//   GET  /__dev/art/animal-review     its flags (art/animal-review.json)
//   POST /__dev/art/animal-review/<id> { flags, note? }
// POSTs come only from the dev server's own pages, as JSON (devRequest.ts).
import type { Plugin } from 'vite';
import { dispatchArt, type ArtRoute } from './devArtHandlers.ts';
import { message, postBody, send } from './devRequest.ts';

export const ART_API = '/__dev/art/';
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The route a request asks for, or null. Pure, so it is tested without a server. */
export function routeArt(method: string, path: string): ArtRoute | null {
  const [what, arg = ''] = path.replace(/^\//, '').split('?')[0]!.split('/');
  if (method === 'GET' && !arg) {
    if (what === 'drafts') return { action: 'drafts' };
    if (what === 'review') return { action: 'review' };
    if (what === 'guide') return { action: 'guide' };
    if (what === 'catalogue') return { action: 'catalogue' };
    if (what === 'animal-review') return { action: 'animal-review' };
  }
  if (method !== 'POST' || !NAME.test(arg)) return null;
  if (what === 'drafts') return { action: 'decide', id: arg };
  if (what === 'review') return { action: 'mark', archetype: arg };
  if (what === 'animal-review') return { action: 'flag', id: arg };
  return null;
}

export const devArtApi = (): Plugin => ({
  name: 'tabimate-dev-art-api',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(ART_API, (req, res, next) => {
      const route = routeArt(req.method ?? '', req.url ?? '');
      if (!route) return next();
      const reply = async () => {
        if (req.method === 'GET') return dispatchArt(route, undefined);
        const body = await postBody(req);
        return 'json' in body ? dispatchArt(route, body.json) : body;
      };
      reply().then(
        (r) => send(res, r),
        (error: unknown) => send(res, { status: 500, body: { message: message(error) } }),
      );
    });
  },
});
