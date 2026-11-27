// A polite SPARQL client for the Wikidata Query Service: a descriptive
// User-Agent (scripts/lib/fetcher.ts userAgent: no contact details unless
// TABIMATE_CONTACT is set), one request per DB_FETCH.intervalMs, retries with
// backoff when the service is busy, and every answer cached on disk keyed by a
// hash of the query, so a rerun costs nothing. A query that hits the service's
// time limit is cached as a timeout too: the caller splits it, and a rerun goes
// straight to the split.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DB_FETCH } from '../../src/config/db.ts';
import { userAgent } from '../lib/fetcher.ts';

export type Binding = Readonly<Record<string, { readonly value: string } | undefined>>;

/** The query ran past the service's limit: split it rather than retry it. */
export class QueryTimeout extends Error {}

export interface SparqlClient {
  select(query: string): Promise<readonly Binding[]>;
  /** Requests that went to the network (not the cache). */
  readonly requests: () => number;
}

export interface SparqlOptions {
  readonly cacheDir: string;
  readonly endpoint?: string;
  readonly intervalMs?: number;
  /** Injected for tests. */
  readonly fetch?: typeof fetch;
  readonly now?: () => number;
  readonly sleep?: (ms: number) => Promise<void>;
}

const BUSY = new Set([429, 502, 503]);
const MAX_RETRIES = 4;
const BACKOFF_MS = 5000;

export const queryHash = (query: string): string =>
  createHash('sha256').update(query).digest('hex').slice(0, 24);

/** The service answers a query over its limit with 500 or 504 and a Java timeout message. */
const isTimeout = (status: number, body: string) =>
  status === 504 || (status === 500 && /TimeoutException|timeout/i.test(body));

type Cached = { readonly bindings: readonly Binding[] } | { readonly timeout: true };

export function createSparqlClient(options: SparqlOptions): SparqlClient {
  const endpoint = options.endpoint ?? DB_FETCH.sparql;
  const intervalMs = options.intervalMs ?? DB_FETCH.intervalMs;
  const doFetch = options.fetch ?? fetch;
  const now = options.now ?? Date.now;
  const sleep = options.sleep ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  let last = -Infinity;
  let count = 0;
  mkdirSync(options.cacheDir, { recursive: true });

  const post = async (query: string) => {
    const wait = last + intervalMs - now();
    if (wait > 0) await sleep(wait);
    last = now();
    count++;
    return doFetch(endpoint, {
      method: 'POST',
      headers: {
        'User-Agent': userAgent(),
        Accept: 'application/sparql-results+json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ query, format: 'json' }).toString(),
    });
  };

  /** One query to the network, retrying while the service is busy or the connection drops. */
  const run = async (query: string): Promise<Cached> => {
    for (let attempt = 0; ; attempt++) {
      let response: Response;
      try {
        response = await post(query);
      } catch (error) {
        if (attempt >= MAX_RETRIES) throw error;
        await sleep(BACKOFF_MS * 2 ** attempt);
        continue;
      }
      const body = await response.text();
      if (response.ok) {
        // A timeout can also arrive as a 200 cut off mid-stream: unreadable JSON.
        try {
          const json = JSON.parse(body) as { results: { bindings: Binding[] } };
          return { bindings: json.results.bindings };
        } catch {
          return { timeout: true };
        }
      }
      if (isTimeout(response.status, body)) return { timeout: true };
      if (!BUSY.has(response.status) || attempt >= MAX_RETRIES) {
        throw new Error(`SPARQL HTTP ${response.status}: ${body.slice(0, 200)}`);
      }
      const told = Number(response.headers.get('Retry-After'));
      await sleep(told > 0 ? told * 1000 : BACKOFF_MS * 2 ** attempt);
    }
  };

  return {
    requests: () => count,
    async select(query) {
      const file = join(options.cacheDir, `sparql-${queryHash(query)}.json`);
      const cached = existsSync(file)
        ? (JSON.parse(readFileSync(file, 'utf8')) as Cached)
        : await run(query);
      if (!existsSync(file)) writeFileSync(file, JSON.stringify(cached));
      if ('timeout' in cached) throw new QueryTimeout(`query ${queryHash(query)} timed out`);
      return cached.bindings;
    },
  };
}

/** The value of a binding column, or null. */
export const text = (b: Binding, key: string): string | null => b[key]?.value ?? null;

/** "http://www.wikidata.org/entity/Q140" -> "Q140". */
export const qidOf = (uri: string): string => uri.slice(uri.lastIndexOf('/') + 1);

/** A GROUP_CONCAT column ("a|b|c") as a list; empty when unbound or blank. */
export const list = (b: Binding, key: string): string[] =>
  b[key]?.value ? b[key].value.split('|').filter((v) => v !== '') : [];

export const valuesOf = (variable: string, qids: readonly string[]): string =>
  `VALUES ?${variable} { ${qids.map((q) => `wd:${q}`).join(' ')} }`;
