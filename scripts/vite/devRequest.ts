// What the dev APIs share (dev server only): reading a POST's JSON body from
// the dev server's own pages, and sending a reply.
import type { IncomingMessage, ServerResponse } from 'node:http';
import { MAX_BODY_BYTES, readBody } from './readBody.ts';
import { refuseForeign } from './saveDecision.ts';

export interface Reply {
  readonly status: number;
  readonly body: unknown;
  /** JSON already as text (a big file sent as it is), in place of `body`. */
  readonly raw?: string;
}

export const send = (res: ServerResponse, { status, body, raw }: Reply) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(raw ?? JSON.stringify(body));
};

export const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** A POST's body as JSON, or why not (another site, too big, not JSON). */
export async function postBody(req: IncomingMessage): Promise<{ json: unknown } | Reply> {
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
