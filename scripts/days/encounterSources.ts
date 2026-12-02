// A day source's encounters (v3 Step 9): read for their shape here; whether
// each wild animal is an EN answer of its prompt needs the compiled levels, so
// the game's own bundle reader (src/data/validateEncounters.ts) checks the rest
// when the day compiles.
import type { EncounterItem } from '../../src/core/types.ts';
import { field, item, type JsonObject, type JsonReader } from '../../src/data/jsonReader.ts';

const readOne = (r: JsonReader, o: JsonObject, path: string): EncounterItem => ({
  afterPrompt: r.integer(o.afterPrompt, field(path, 'afterPrompt')),
  animalId: r.string(o.animalId, field(path, 'animalId')),
  question: r.string(o.question, field(path, 'question')),
  choices: r.stringArray(o.choices, field(path, 'choices')),
  answerIndex: r.integer(o.answerIndex, field(path, 'answerIndex')),
  explanation: r.string(o.explanation, field(path, 'explanation')),
});

/** The encounters of a day source; none when it has none yet. */
export const readEncounterSources = (r: JsonReader, value: unknown): EncounterItem[] =>
  value === undefined
    ? []
    : r
        .array(value, 'encounters')
        .map((v, i) => readOne(r, r.object(v, item('encounters', i)), item('encounters', i)));
