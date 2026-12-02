import { describe, expect, it } from 'vitest';
import { ENCOUNTER_AFTER, ENCOUNTERS } from '../../src/config/encounters.ts';
import type { AnimalClass, Continent, Diet } from '../../src/config/traits.ts';
import type { Animal } from '../../src/core/types.ts';
import { wordCount } from '../../src/data/validateEncounters.ts';
import type { Db } from '../days/answers.ts';
import type { DbAnimal } from '../days/dbAnimals.ts';
import { draftEncounters, redraftSlot } from './draft.ts';
import { article, QUESTION_TYPES } from './questionTypes.ts';

const animal = (
  id: string,
  cls: AnimalClass,
  continent: Continent[],
  diet: Diet[],
  legs: number,
): Animal => ({
  id,
  display: id[0]!.toUpperCase() + id.slice(1),
  aliases: [],
  archetype: 'x',
  movement: 'land',
  size: 'M',
  tint: '#000000',
  emoji: '🐾',
  kind: 'species',
  traits: { class: cls, continent, diet, legs },
});
const ANIMALS = [
  animal('tiger', 'mammal', ['asia'], ['carnivore'], 4),
  animal('okapi', 'mammal', ['africa'], ['herbivore'], 4),
  animal('panda', 'mammal', ['asia'], ['herbivore'], 4),
  animal('lion', 'mammal', ['africa'], ['carnivore'], 4),
  animal('bison', 'mammal', ['north-america'], ['herbivore'], 4),
  animal('wombat', 'mammal', ['oceania'], ['herbivore'], 4),
  animal('jaguar', 'mammal', ['south-america'], ['carnivore'], 4),
  animal('gibbon', 'mammal', ['asia'], ['frugivore'], 2),
  animal('robin', 'bird', ['europe'], ['insectivore'], 2),
  animal('kiwi', 'bird', ['oceania'], ['insectivore'], 2),
  animal('condor', 'bird', ['south-america'], ['scavenger'], 2),
];
const db: Db = new Map(
  ANIMALS.map((a, i): [string, DbAnimal] => [
    a.id,
    { animal: a, art: {} as DbAnimal['art'], popularity: [100 - i], curated: false },
  ]),
);
const EN = ENCOUNTERS.animalLevel;
// Seven prompts, each with every animal: tiger the CR, the rest EN.
const prompts = Array.from({ length: 7 }, () => ({
  answers: ANIMALS.map((a) => ({ id: a.id, kind: 'species', level: a.id === 'tiger' ? 5 : EN })),
}));

describe('draftEncounters', () => {
  const { items, problems } = draftEncounters({ date: '2026-12-09', prompts, db });

  it('drafts one encounter per ENCOUNTER_AFTER entry, each a different EN animal', () => {
    expect(problems).toEqual([]);
    expect(items.map((e) => e.afterPrompt)).toEqual(ENCOUNTER_AFTER);
    const wild = items.map((e) => e.animalId);
    expect(new Set(wild).size).toBe(wild.length);
    expect(wild).not.toContain('tiger'); // the CR never
  });

  it('gives each question four distinct choices, the answer among them, and a short explanation', () => {
    for (const e of items) {
      expect(e.choices).toHaveLength(ENCOUNTERS.choices);
      expect(new Set(e.choices).size).toBe(e.choices.length);
      expect(e.answerIndex).toBeGreaterThanOrEqual(0);
      expect(wordCount(e.explanation)).toBeLessThanOrEqual(ENCOUNTERS.explanationWords);
    }
  });

  it('is the same draft for the same date, and another for another attempt', () => {
    expect(draftEncounters({ date: '2026-12-09', prompts, db }).items).toEqual(items);
    const again = draftEncounters({ date: '2026-12-09', prompts, db, attempt: 1 }).items;
    expect(again).not.toEqual(items);
  });

  it('names a slot it cannot fill', () => {
    const noEn = prompts.map((p) => ({ answers: p.answers.map((a) => ({ ...a, level: 1 })) }));
    expect(draftEncounters({ date: '2026-12-09', prompts: noEn, db }).problems).toHaveLength(
      ENCOUNTER_AFTER.length,
    );
  });

  it('redrafts one slot with an animal the day does not use yet', () => {
    const slot = redraftSlot({ date: '2026-12-09', prompts, db }, 1, items);
    expect(slot.item?.afterPrompt).toBe(ENCOUNTER_AFTER[1]);
    expect(items.map((e) => e.animalId)).not.toContain(slot.item?.animalId);
  });
});

describe('question types', () => {
  const pools = new Map<AnimalClass, Animal[]>([
    ['mammal', ANIMALS.filter((a) => a.traits?.class === 'mammal')],
    ['bird', ANIMALS.filter((a) => a.traits?.class === 'bird')],
  ]);
  const ctx = (wild: Animal) => ({
    wild,
    pool: (c: AnimalClass) => pools.get(c) ?? [],
    classes: [...pools.keys()],
    random: () => 0.3,
  });
  const build = (id: string, wild: Animal) =>
    QUESTION_TYPES.find((t) => t.id === id)!.build(ctx(wild));
  const okapi = ANIMALS[1]!;

  it('asks what an animal eats, with no distractor from its own food family', () => {
    const q = build('diet', okapi)!;
    expect(q.choices[q.answerIndex]).toBe('Plants');
    expect(q.choices).not.toContain('Fruit');
    expect(build('diet', animal('bear', 'mammal', ['asia'], ['omnivore'], 4))).toBeNull();
  });

  it('asks which animal of its class shares a continent', () => {
    const q = build('continent', okapi)!;
    expect(q.question).toBe('Which of these also lives in Africa?');
    expect(q.choices[q.answerIndex]).toBe('Lion');
  });

  it('asks for the odd one out by class, and how many legs', () => {
    const odd = build('odd-one-out', okapi)!;
    expect(ANIMALS.find((a) => a.display === odd.choices[odd.answerIndex])?.traits?.class).toBe(
      'bird',
    );
    const legs = build('legs', okapi)!;
    expect(legs.choices[legs.answerIndex]).toBe('4');
  });
});

describe('article', () => {
  it('reads "an" before a vowel', () => {
    expect(article('insect')).toBe('an insect');
    expect(article('bird')).toBe('a bird');
  });
});
