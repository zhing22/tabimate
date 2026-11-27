import { describe, expect, it } from 'vitest';
import { fetchSubtree } from './fetchTaxa';
import { keep, type Walk } from './walk';
import { readTaxonRow } from './queries';
import { fetchTitledSpecies } from './titledSpecies';
import { QueryTimeout, type Binding, type SparqlClient } from './wikidata';

const SPECIES = 'Q7432';
const GENUS = 'Q34740';
const v = (value: string) => ({ value });
const binding = (qid: string, rank: string, parent: string): Binding => ({
  taxon: v(`http://www.wikidata.org/entity/${qid}`),
  rankItem: v(`http://www.wikidata.org/entity/${rank}`),
  parents: v(parent),
  sitelinks: v('1'),
});

// Order Q1 > family Q2 > genera Q3, Q4 > species Q5 (under Q3), Q6 (under Q4).
const tree: Record<string, Binding[]> = {
  Q1: [binding('Q2', 'Q35409', 'Q1')],
  Q2: [binding('Q3', GENUS, 'Q2'), binding('Q4', GENUS, 'Q2')],
  Q3: [binding('Q5', SPECIES, 'Q3')],
  Q4: [binding('Q6', SPECIES, 'Q4')],
};

/** A fake query service: the whole-subtree query times out, child queries answer from `tree`. */
function fakeClient(timesOut: (parents: string[]) => boolean = () => false) {
  const asked: string[] = [];
  const client: SparqlClient = {
    requests: () => asked.length,
    select(query) {
      asked.push(query);
      const parents = [
        ...(/VALUES \?(?:up|taxon|root) \{([^}]*)\}/.exec(query)?.[1] ?? '').matchAll(/Q\d+/g),
      ].map((m) => m[0]);
      if (query.includes('wdt:P171* ?root')) return Promise.reject(new QueryTimeout('too big'));
      if (query.includes('VALUES ?taxon'))
        return Promise.resolve([binding(parents[0]!, 'Q36602', 'Q0')]);
      if (timesOut(parents)) return Promise.reject(new QueryTimeout('still too big'));
      return Promise.resolve(parents.flatMap((p) => tree[p] ?? []));
    },
  };
  return { client, asked };
}

const walkOf = (client: SparqlClient): Walk => ({ client, rows: new Map(), skipped: [] });

describe('fetchSubtree (fake query service, no network)', () => {
  it('walks a subtree that timed out down one level at a time', async () => {
    const { client, asked } = fakeClient();
    const walk = walkOf(client);
    await fetchSubtree(walk, 'Q1');
    expect([...walk.rows.keys()].sort()).toEqual(['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6']);
    expect(walk.skipped).toEqual([]);
    // Never asks for the children of a species.
    expect(asked.some((q) => /VALUES \?up \{[^}]*wd:Q5/.test(q))).toBe(false);
  });

  it('halves a level batch that times out, and reports a lone taxon that still does', async () => {
    const { client } = fakeClient((parents) => parents.includes('Q4'));
    const walk = walkOf(client);
    await fetchSubtree(walk, 'Q1');
    expect(walk.rows.has('Q5')).toBe(true);
    expect(walk.rows.has('Q6')).toBe(false);
    expect(walk.skipped).toEqual(['Q4']);
  });
});

describe('fetchTitledSpecies (fake query service, no network)', () => {
  it('asks under genera and subgenera only, and adds the species it finds', async () => {
    const asked: string[][] = [];
    const client: SparqlClient = {
      requests: () => asked.length,
      select(query) {
        const parents = [
          ...(/VALUES \?up \{([^}]*)\}/.exec(query)?.[1] ?? '').matchAll(/Q\d+/g),
        ].map((m) => m[0]);
        asked.push(parents);
        return Promise.resolve(parents.includes('Q3') ? [binding('Q9', SPECIES, 'Q3')] : []);
      },
    };
    const walk = walkOf(client);
    keep(walk, [
      readTaxonRow(binding('Q2', 'Q35409', 'Q1')), // a family: not asked under
      readTaxonRow(binding('Q3', GENUS, 'Q2')),
      readTaxonRow(binding('Q4', 'Q3238261', 'Q3')), // a subgenus
    ]);
    expect(await fetchTitledSpecies(walk, () => {})).toBe(1);
    expect(asked).toEqual([['Q3', 'Q4']]);
    expect(walk.rows.get('Q9')?.parents).toEqual(['Q3']);
  });
});
