import type { Animal, AnimalId } from '../types';
import { normalize } from './normalize';

type Animals = ReadonlyMap<AnimalId, Animal>;

/** Every normalized name of every animal -> who has it, built once per lookup. */
const cache = new WeakMap<Animals, ReadonlyMap<string, readonly AnimalId[]>>();

function namesOf(animals: Animals): ReadonlyMap<string, readonly AnimalId[]> {
  let names = cache.get(animals);
  if (!names) {
    const map = new Map<string, AnimalId[]>();
    for (const animal of animals.values()) {
      for (const name of [animal.display, ...animal.aliases].map(normalize)) {
        if (name === '') continue;
        const ids = map.get(name);
        if (ids) ids.push(animal.id);
        else map.set(name, [animal.id]);
      }
    }
    names = map;
    cache.set(animals, names);
  }
  return names;
}

/** The names found as runs of whole words in a (normalized) guess. */
function namesWithin(text: string, names: ReadonlyMap<string, readonly AnimalId[]>) {
  const words = text.split(' ');
  const found: { name: string; ids: readonly AnimalId[] }[] = [];
  for (let from = 0; from < words.length; from++) {
    for (let to = from + 1; to <= words.length; to++) {
      const name = words.slice(from, to).join(' ');
      const ids = names.get(name);
      if (ids) found.push({ name, ids });
    }
  }
  return found;
}

/**
 * True if a (normalized) guess names two or more different animals as whole
 * words, e.g. "platypus tiger koala". Such a list is never one answer: without
 * this, partial or loose matching would pick an answer out of it, and pasting
 * a list would beat naming one animal. A name inside a longer one found in the
 * same guess ("bear" in "polar bear") does not count twice. Names are looked
 * up by the guess's runs of words, not scanned: a compiled day has thousands.
 */
export function namesSeveralAnimals(text: string, animals: Animals): boolean {
  const found = namesWithin(text, namesOf(animals));
  const padded = (name: string) => ` ${name} `;
  const ids = new Set(
    found
      .filter(
        (n) => !found.some((o) => o.name !== n.name && padded(o.name).includes(padded(n.name))),
      )
      .flatMap((n) => n.ids),
  );
  return ids.size >= 2;
}
