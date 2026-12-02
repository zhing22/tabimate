// The kinds of question a wild animal can ask (v3 Step 9): a registry, so a
// new kind is a new entry. Each builds a draft from the wild animal and the
// database, or returns null when the data can't make a fair one. Pure.
import {
  CLASS_NAMES,
  CONTINENT_NAMES,
  DIET_WORDS,
  ENCOUNTER_DRAFT,
} from '../../src/config/encounterDraft.ts';
import type { AnimalClass, Continent } from '../../src/config/traits.ts';
import type { Animal } from '../../src/core/types.ts';
import { article, differentFrom, pick, plainName, shuffle, withChoices } from './choices.ts';

export { article } from './choices.ts';

export interface QuestionDraft {
  readonly question: string;
  readonly choices: readonly string[];
  readonly answerIndex: number;
  readonly explanation: string;
}

export interface QuestionContext {
  readonly wild: Animal;
  /** The best-known species of a class, best first (ENCOUNTER_DRAFT.poolSize of them). */
  readonly pool: (cls: AnimalClass) => readonly Animal[];
  /** Classes with a pool, for "odd one out". */
  readonly classes: readonly AnimalClass[];
  readonly random: () => number;
}

export interface QuestionType {
  readonly id: string;
  readonly build: (ctx: QuestionContext) => QuestionDraft | null;
}

/** "Which of these also lives in Asia?": one of its class that does, three that don't. */
const continent: QuestionType = {
  id: 'continent',
  build({ wild, pool, random }) {
    const cls = wild.traits?.class;
    const place = pick<Continent>(wild.traits?.continent ?? [], random);
    if (!cls || !place) return null;
    const known = pool(cls).filter((a) => differentFrom(wild)(a) && a.traits?.continent?.length);
    const yes = known.filter((a) => a.traits!.continent!.includes(place));
    const no = known.filter((a) => !a.traits!.continent!.includes(place)).map((a) => a.display);
    const answer = pick(yes.slice(0, 20), random);
    const set = answer && withChoices(answer.display, shuffle(no.slice(0, 30), random), random);
    if (!answer || !set) return null;
    const where = CONTINENT_NAMES[place];
    return {
      question: `Which of these also lives in ${where}?`,
      ...set,
      explanation: `The ${answer.display} lives in ${where}, like the ${wild.display}.`,
    };
  },
};

/** "What does the Okapi mainly eat?": its food, and three from other food families. */
const diet: QuestionType = {
  id: 'diet',
  build({ wild, random }) {
    const diets = wild.traits?.diet ?? [];
    if (diets.length === 0 || diets.includes('omnivore')) return null;
    const own = diets[0]!;
    const families = new Set(diets.flatMap((d) => DIET_WORDS[d].families));
    const others = Object.entries(DIET_WORDS)
      .filter(([, w]) => !w.families.some((f) => families.has(f)))
      .map(([, w]) => w.food);
    const set = withChoices(DIET_WORDS[own].food, shuffle(others, random), random);
    if (!set) return null;
    const { eater, food } = DIET_WORDS[own];
    return {
      question: `What does the ${wild.display} mainly eat?`,
      ...set,
      explanation: `The ${wild.display} is ${article(eater)}: it eats ${food.toLowerCase()}.`,
    };
  },
};

/** "Which of these is not a bird?": three of its class and one from another. */
const oddOneOut: QuestionType = {
  id: 'odd-one-out',
  build({ wild, pool, classes, random }) {
    const cls = wild.traits?.class;
    const other = pick(
      classes.filter((c) => c !== cls),
      random,
    );
    if (!cls || !other) return null;
    const odd = pick(pool(other).slice(0, 30).filter(plainName), random);
    const same = pool(cls)
      .slice(0, 40)
      .filter(differentFrom(wild))
      .map((a) => a.display);
    const set = odd && withChoices(odd.display, shuffle(same, random), random);
    if (!odd || !set) return null;
    return {
      question: `Which of these is not ${article(CLASS_NAMES[cls].one)}?`,
      ...set,
      explanation: `The ${odd.display} is ${article(CLASS_NAMES[other].one)}; the others are ${CLASS_NAMES[cls].many}.`,
    };
  },
};

/** "How many legs does the Sea otter have?" */
const legs: QuestionType = {
  id: 'legs',
  build({ wild, random }) {
    const n = wild.traits?.legs;
    if (n === undefined || !ENCOUNTER_DRAFT.legChoices.some((c) => c === n)) return null;
    const others = shuffle(
      ENCOUNTER_DRAFT.legChoices.filter((c) => c !== n),
      random,
    );
    const numbers = [n, ...others.slice(0, 3)].sort((a, b) => a - b).map(String);
    return {
      question: `How many legs does the ${wild.display} have?`,
      choices: numbers,
      answerIndex: numbers.indexOf(String(n)),
      explanation: `The ${wild.display} has ${n} legs.`,
    };
  },
};

export const QUESTION_TYPES: readonly QuestionType[] = [continent, diet, oddOneOut, legs];
