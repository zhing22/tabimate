import { describe, expect, it } from 'vitest';
import { ENCOUNTER_AFTER, ENCOUNTERS } from '@/config/encounters';
import { DataError } from './dataError';
import { readDayBundle } from './dayBundle';
import { BUNDLE_KEY, dayBundleJson } from './dayBundleFixture';

// The fixture's giraffe made EN on every prompt, so it can be the wild animal.
const withGiraffeEn = () => {
  const day = dayBundleJson();
  return {
    ...day,
    prompts: day.prompts.map((p) => ({
      ...p,
      answers: p.answers.map((a) => (a.id === 'giraffe' ? { ...a, level: 4 } : a)),
    })),
  };
};
const encounter = (afterPrompt: number, over: Record<string, unknown> = {}) => ({
  afterPrompt,
  animalId: 'giraffe',
  question: 'Which continent is it from?',
  choices: ['Africa', 'Asia', 'Europe', 'South America'],
  answerIndex: 0,
  explanation: 'Giraffes live on African savannas.',
  ...over,
});
const encounters = () => ENCOUNTER_AFTER.map((n) => encounter(n));
const read = (list: unknown) => () =>
  readDayBundle({ ...withGiraffeEn(), encounters: list }, { file: 'x.json', key: BUNDLE_KEY });

describe('a day bundle with encounters', () => {
  it('reads one encounter per ENCOUNTER_AFTER entry onto the puzzle', () => {
    const { puzzle } = read(encounters())();
    expect(puzzle.encounters?.map((e) => e.afterPrompt)).toEqual(ENCOUNTER_AFTER);
    expect(puzzle.encounters?.[0]).toMatchObject({ animalId: 'giraffe', answerIndex: 0 });
  });

  it('leaves a day compiled before encounters without any', () => {
    const day = readDayBundle(withGiraffeEn(), { file: 'x.json', key: BUNDLE_KEY });
    expect(day.puzzle.encounters).toBeUndefined();
  });

  const replace = (over: Record<string, unknown>) => [
    encounter(ENCOUNTER_AFTER[0]!, over),
    ...encounters().slice(1),
  ];
  it.each<[string, unknown]>([
    ['one missing', encounters().slice(1)],
    ['the wrong prompts', encounters().map((e) => ({ ...e, afterPrompt: e.afterPrompt + 1 }))],
    ['the CR as the wild animal', replace({ animalId: 'okapi' })],
    ['an animal not on the prompt', replace({ animalId: 'lion' })],
    ['a non-EN answer', replace({ animalId: 'giraffid' })],
    ['three choices', replace({ choices: ['a', 'b', 'c'] })],
    ['the same choice twice', replace({ choices: ['Africa', 'africa', 'Asia', 'Europe'] })],
    ['an answer index past the choices', replace({ answerIndex: ENCOUNTERS.choices })],
    [
      `an explanation over ${ENCOUNTERS.explanationWords} words`,
      replace({
        explanation: Array(ENCOUNTERS.explanationWords + 1)
          .fill('word')
          .join(' '),
      }),
    ],
    ['an empty question', replace({ question: ' ' })],
  ])('rejects %s', (_name, list) => {
    expect(read(list)).toThrow(DataError);
  });
});
