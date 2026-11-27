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
import { ask, throttledPost, type Answer, type Binding } from './sparqlTransport.ts';

export type { Binding } from './sparqlTransport.ts';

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

export const queryHash = (query: string): string =>
  createHash('sha256').update(query).digest('hex').slice(0, 24);

/** The network (sparqlTransport.ts) behind a disk cache: an answer, timeouts included, is asked for once. */
export function createSparqlClient(options: SparqlOptions): SparqlClient {
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const { post, requests } = throttledPost({
    fetch: options.fetch ?? fetch,
    endpoint: options.endpoint ?? DB_FETCH.sparql,
    intervalMs: options.intervalMs ?? DB_FETCH.intervalMs,
    now: options.now ?? Date.now,
    sleep,
  });
  mkdirSync(options.cacheDir, { recursive: true });
  return {
    requests,
    async select(query) {
      const file = join(options.cacheDir, `sparql-${queryHash(query)}.json`);
      const cached = existsSync(file);
      const answer = cached
        ? (JSON.parse(readFileSync(file, 'utf8')) as Answer)
        : await ask(post, sleep, query);
      if (!cached) writeFileSync(file, JSON.stringify(answer));
      if ('timeout' in answer) throw new QueryTimeout(`query ${queryHash(query)} timed out`);
      return answer.bindings;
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
