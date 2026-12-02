import { describe, expect, it } from 'vitest';
import { ENCOUNTER_AFTER, ENCOUNTERS } from '../../src/config/encounters';
import { readDayBundle } from '../../src/data/dayBundle';
import { compileDay } from './compile';
import { FIXTURE_PALETTES, fixtureDb, prompt } from './fixtureDb';
import type { PromptSource } from './sources';

const { animals: db, notes } = fixtureDb();
const africa = prompt('africa', { op: 'includes', trait: 'continent', value: 'africa' });
const asia = prompt('asia', { op: 'includes', trait: 'continent', value: 'asia' });
// A full day has 7 prompts; the rest are filler with their own CRs.
const fillers = ['f1', 'f2', 'f3', 'f4', 'f5'].map((id) =>
  prompt(id, { op: 'equals', trait: 'class', value: 'mammal' }, { specific: true }),
);
const prompts = new Map<string, PromptSource>([africa, asia, ...fillers].map((p) => [p.id, p]));
const day = (cr: Record<string, string>) => ({
  date: '2026-12-02',
  draft: false,
  encounters: [],
  encountersDraft: false,
  prompts: [...prompts.keys()].map((promptId) => ({
    promptId,
    cr: [cr[promptId] ?? 'saiga'],
    levels: {},
  })),
});
const compile = (cr: Record<string, string> = { africa: 'springbok', asia: 'saiga' }) =>
  compileDay({
    day: day(cr),
    prompts,
    db,
    catalogue: new Set(['big-cat', 'lion', 'tiger', 'antelope']),
    palettes: FIXTURE_PALETTES,
  });

describe('the day compiler (a fixture database)', () => {
  it("compiles a rule into answers the game's reader accepts", () => {
    const { bundle, problems } = compile();
    expect(problems).toEqual([]);
    const ids = bundle.prompts[0]!.answers.map((a) => a.id);
    // Antelope: 3 of its 4 species with a continent are African (a group by its species).
    expect(new Set(ids)).toEqual(new Set(['lion', 'impala', 'gemsbok', 'springbok', 'antelope']));
    expect(ids).not.toContain('big-cat'); // only 1 of 3 big cats is African
    const day = readDayBundle(bundle, { file: 'test', key: '2026-12-02' });
    expect(day.puzzle.prompts).toHaveLength(7);
    expect(day.art.get('lion')?.palette).toBe('lion');
    expect(Object.keys(bundle.palettes).sort()).toEqual(['lion', 'lion-plain', 'tiger']);
  });

  it('levels by popularity: groups LC, a species above its group, the CR at the top', () => {
    const levels = new Map(compile().bundle.prompts[0]!.answers.map((a) => [a.id, a.level]));
    expect(levels.get('antelope')).toBe(1);
    expect(levels.get('lion')).toBe(1);
    expect(levels.get('impala')).toBeGreaterThan(1); // under antelope, which is on the prompt
    expect(levels.get('springbok')).toBe(5);
  });

  it('carries the groups and catalogue animals the answers need, each under its nearest one', () => {
    const { bundle } = compile();
    // Big cat: an answer for Asia (2 of 3), and the parent of the cats elsewhere.
    expect(bundle.prompts[1]!.answers.map((a) => a.id)).toContain('big-cat');
    const lion = bundle.prompts[0]!.answers.find((a) => a.id === 'lion');
    expect(lion?.parent).toBe('big-cat');
    expect(bundle.animals['big-cat']?.representative).toBe('lion');
    // Every parent named is in the bundle.
    const parents = bundle.prompts.flatMap((p) => p.answers.map((a) => a.parent));
    for (const parent of parents) if (parent) expect(bundle.animals).toHaveProperty(parent);
  });

  it('keeps names unique: a database group clashing with a curated name takes its scientific name', () => {
    expect(db.get('lion-genus')?.animal.display).toBe('Leo');
    expect(notes.some((n) => n.includes('lion-genus'))).toBe(true);
  });

  it('reports a CR that is not an answer, and writes nothing usable', () => {
    const { problems } = compile({ africa: 'tiger', asia: 'saiga' });
    expect(problems).toContain('prompt africa: the CR "tiger" is not one of its answers');
  });
});

describe('membership rules in the compiler (v3 Step 8)', () => {
  it("'under' takes a group and everything below it in the database's tree", () => {
    const cats = prompt('cats', { op: 'under', group: 'big-cat' });
    const both = new Map<string, PromptSource>(
      [...prompts].map(([id, p]) => [id, id === 'africa' ? cats : p]),
    );
    const day = {
      date: '2026-12-02',
      draft: false,
      encounters: [],
      encountersDraft: false,
      prompts: [...both.keys()].map((promptId) => ({
        promptId: promptId === 'africa' ? 'cats' : promptId,
        cr: [promptId === 'africa' ? 'cave-lion' : promptId === 'asia' ? 'saiga' : 'saiga'],
        levels: {},
      })),
    };
    const withCats = new Map([...both].map(([id, p]) => [id === 'africa' ? 'cats' : id, p]));
    const { bundle, problems } = compileDay({
      day,
      prompts: withCats,
      db,
      catalogue: new Set(['big-cat', 'lion', 'tiger', 'antelope']),
      palettes: FIXTURE_PALETTES,
    });
    expect(problems).toEqual([]);
    expect(new Set(bundle.prompts[0]!.answers.map((a) => a.id))).toEqual(
      new Set(['big-cat', 'lion', 'tiger', 'cave-lion']), // not lion-genus: its representative isn't below it
    );
  });
});

describe('encounters in the compiler (v3 Step 9)', () => {
  const plain = compile().bundle;
  /** An encounter after prompt n with an answer of `level` on it as the wild animal. */
  const encounterAt = (n: number, level: number) => ({
    afterPrompt: n,
    animalId: plain.prompts[n - 1]!.answers.find((a) => a.level === level && a.kind === 'species')!
      .id,
    question: 'Which continent?',
    choices: ['Africa', 'Asia', 'Europe', 'Oceania'],
    answerIndex: 0,
    explanation: 'Short.',
  });
  const withEncounters = (encounters: unknown[], encountersDraft = false) =>
    compileDay({
      day: { ...day({ africa: 'springbok', asia: 'saiga' }), encounters, encountersDraft } as never,
      prompts,
      db,
      catalogue: new Set(['big-cat', 'lion', 'tiger', 'antelope']),
      palettes: FIXTURE_PALETTES,
    });

  it("copies the day source's encounters into the bundle, checked by the game's reader", () => {
    const encounters = ENCOUNTER_AFTER.map((n) => encounterAt(n, ENCOUNTERS.animalLevel));
    const { bundle, problems } = withEncounters(encounters);
    expect(problems).toEqual([]);
    const read = readDayBundle(bundle, { file: 'test', key: '2026-12-02' });
    expect(read.puzzle.encounters?.map((e) => e.animalId)).toEqual(
      encounters.map((e) => e.animalId),
    );
  });

  it('refuses a wild animal that is the CR, and encounters still in draft', () => {
    const cr = ENCOUNTER_AFTER.map((n, i) => (i === 0 ? encounterAt(n, 5) : encounterAt(n, 4)));
    expect(withEncounters(cr).problems.join()).toMatch(/EN answer/);
    const ok = ENCOUNTER_AFTER.map((n) => encounterAt(n, ENCOUNTERS.animalLevel));
    expect(withEncounters(ok, true).problems.join()).toMatch(/draft/);
  });
});
