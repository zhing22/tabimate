// Reads a core/traits.ts AnimalFilter from JSON (a prompt rule in db/prompts/,
// v3 Step 6). Values are checked with the game's own trait readers, so a rule
// naming a colour or continent the game doesn't know fails here, not silently
// matching nothing.
import { ANIMAL_KINDS } from '@/config/traits';
import type { AnimalFilter, NameRule } from '@/core/traits';
import { field, item, type JsonObject, type JsonReader } from './jsonReader';
import { readTraits, slug } from './readAnimal';

type Reader = (r: JsonReader, o: JsonObject, path: string) => AnimalFilter;

/** Traits whose filter compares numbers ("range"). */
const NUMERIC_TRAITS = ['legs', 'altitudeM', 'depthM'] as const;

/**
 * A trait and value, checked by reading them as an animal's traits would be:
 * a list trait (continent) only with includes, a single one (class) only with
 * equals, since the reader wants a list for one and a value for the other.
 */
function traitValue(r: JsonReader, o: JsonObject, path: string, asList: boolean) {
  const trait = r.string(o.trait, field(path, 'trait'));
  const value = o.value;
  if (typeof value === 'object' && value !== null) r.fail(field(path, 'value'), 'must be a value');
  readTraits(r, { [trait]: asList ? [value] : value }, path);
  return { trait, value: value as string | number | boolean };
}

const NAME_RULE_KEYS: Readonly<Record<NameRule['rule'], readonly string[]>> = {
  contains: ['letter'],
  startsWith: ['text'],
  lengthLessThan: ['length'],
  lengthMoreThan: ['length'],
  wordCount: ['count'],
  doubleLetter: [],
};

function nameRule(r: JsonReader, value: unknown, path: string): NameRule {
  const o = r.object(value, path);
  const rule = r.oneOf(o.rule, Object.keys(NAME_RULE_KEYS), field(path, 'rule'));
  for (const key of NAME_RULE_KEYS[rule as NameRule['rule']]) {
    if (key === 'letter' || key === 'text') r.string(o[key], field(path, key));
    else r.integer(o[key], field(path, key));
  }
  return o as unknown as NameRule;
}

const list = (r: JsonReader, o: JsonObject, path: string) =>
  r
    .array(o.filters, field(path, 'filters'))
    .map((f, i) => readFilter(r, f, item(field(path, 'filters'), i)));

const READERS: Readonly<Record<AnimalFilter['op'], Reader>> = {
  equals: (r, o, path) => ({ op: 'equals', ...traitValue(r, o, path, false) }) as AnimalFilter,
  includes: (r, o, path) => ({ op: 'includes', ...traitValue(r, o, path, true) }) as AnimalFilter,
  range: (r, o, path) => {
    const trait = r.oneOf(o.trait, NUMERIC_TRAITS, field(path, 'trait'));
    const min = o.min === undefined ? undefined : r.number(o.min, field(path, 'min'));
    const max = o.max === undefined ? undefined : r.number(o.max, field(path, 'max'));
    if (min === undefined && max === undefined) r.fail(path, 'needs min, max or both');
    return {
      op: 'range',
      trait,
      ...(min === undefined ? {} : { min }),
      ...(max === undefined ? {} : { max }),
    };
  },
  kind: (r, o, path) => ({ op: 'kind', kind: r.oneOf(o.kind, ANIMAL_KINDS, field(path, 'kind')) }),
  under: (r, o, path) => ({ op: 'under', group: slug(r, o.group, field(path, 'group')) }),
  ids: (r, o, path) => {
    const ids = r
      .array(o.ids, field(path, 'ids'))
      .map((id, i) => slug(r, id, item(field(path, 'ids'), i)));
    if (ids.length === 0) r.fail(field(path, 'ids'), 'must list at least one animal');
    return { op: 'ids', ids };
  },
  name: (r, o, path) => ({ op: 'name', name: nameRule(r, o.name, field(path, 'name')) }),
  and: (r, o, path) => ({ op: 'and', filters: list(r, o, path) }),
  or: (r, o, path) => ({ op: 'or', filters: list(r, o, path) }),
  not: (r, o, path) => ({ op: 'not', filter: readFilter(r, o.filter, field(path, 'filter')) }),
};

export function readFilter(r: JsonReader, value: unknown, path: string): AnimalFilter {
  const o = r.object(value, path);
  const op = r.oneOf(o.op, Object.keys(READERS), field(path, 'op')) as AnimalFilter['op'];
  return READERS[op](r, o, path);
}
