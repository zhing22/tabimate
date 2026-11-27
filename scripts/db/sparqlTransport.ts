// The network side of the SPARQL client (wikidata.ts caches on top of it): one
// POST per DB_FETCH.intervalMs with a descriptive User-Agent, and retries with
// backoff while the service is busy or the connection drops. A query over the
// service's time limit comes back as a timeout, never retried.
import { userAgent } from '../lib/fetcher.ts';

export type Binding = Readonly<Record<string, { readonly value: string } | undefined>>;

/** What one query gave: its rows, or a timeout (cached as such by the client). */
export type Answer = { readonly bindings: readonly Binding[] } | { readonly timeout: true };

export interface Transport {
  readonly fetch: typeof fetch;
  readonly endpoint: string;
  readonly intervalMs: number;
  readonly now: () => number;
  readonly sleep: (ms: number) => Promise<void>;
}

const BUSY = new Set([429, 502, 503]);
const MAX_RETRIES = 4;
const BACKOFF_MS = 5000;

/** The service answers a query over its limit with 500 or 504 and a Java timeout message. */
const isTimeout = (status: number, body: string) =>
  status === 504 || (status === 500 && /TimeoutException|timeout/i.test(body));

/** POSTs a query, never sooner than intervalMs after the last; counts each request. */
export function throttledPost(t: Transport) {
  let last = -Infinity;
  let count = 0;
  const post = async (query: string) => {
    const wait = last + t.intervalMs - t.now();
    if (wait > 0) await t.sleep(wait);
    last = t.now();
    count++;
    return t.fetch(t.endpoint, {
      method: 'POST',
      headers: {
        'User-Agent': userAgent(),
        Accept: 'application/sparql-results+json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ query, format: 'json' }).toString(),
    });
  };
  return { post, requests: () => count };
}

/** A response's answer, or null when the service is busy and the query should be retried. */
async function readAnswer(response: Response): Promise<Answer | null> {
  const body = await response.text();
  if (response.ok) {
    // A timeout can also arrive as a 200 cut off mid-stream: unreadable JSON.
    try {
      return {
        bindings: (JSON.parse(body) as { results: { bindings: Binding[] } }).results.bindings,
      };
    } catch {
      return { timeout: true };
    }
  }
  if (isTimeout(response.status, body)) return { timeout: true };
  if (BUSY.has(response.status)) return null;
  throw new Error(`SPARQL HTTP ${response.status}: ${body.slice(0, 200)}`);
}

/** One query to the network, retrying while the service is busy or the connection drops. */
export async function ask(
  post: (query: string) => Promise<Response>,
  sleep: (ms: number) => Promise<void>,
  query: string,
): Promise<Answer> {
  for (let attempt = 0; ; attempt++) {
    const backoff = BACKOFF_MS * 2 ** attempt;
    let response: Response;
    try {
      response = await post(query);
    } catch (error) {
      if (attempt >= MAX_RETRIES) throw error;
      await sleep(backoff);
      continue;
    }
    const answer = await readAnswer(response.clone());
    if (answer !== null) return answer;
    if (attempt >= MAX_RETRIES) throw new Error(`SPARQL HTTP ${response.status}: still busy`);
    const told = Number(response.headers.get('Retry-After'));
    await sleep(told > 0 ? told * 1000 : backoff);
  }
}
