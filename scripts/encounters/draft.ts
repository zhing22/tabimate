// Drafting a day's encounters (v3 Step 9): for each prompt in ENCOUNTER_AFTER,
// a wild animal from its compiled EN answers (best known first, never the CR,
// never one already used that day) and a question from the registry
// (questionTypes.ts), varying the kind through the day. Seeded by the date, so
// a draft is repeatable; a person reviews it in the day editor. Pure.
import { ENCOUNTER_DRAFT } from '../../src/config/encounterDraft.ts';
import { ENCOUNTER_AFTER, ENCOUNTERS } from '../../src/config/encounters.ts';
import type { AnimalClass } from '../../src/config/traits.ts';
import { byPopularity } from '../../src/core/autoLevels.ts';
import type { Animal, EncounterItem } from '../../src/core/types.ts';
import { wordCount } from '../../src/data/validateEncounters.ts';
import type { Db } from '../days/answers.ts';
import { seeded } from '../days/schedule.ts';
import { QUESTION_TYPES, type QuestionContext, type QuestionType } from './questionTypes.ts';

/** A compiled prompt as the draft needs it: its answers' ids, kinds and levels. */
export interface CompiledPrompt {
  readonly answers: readonly {
    readonly id: string;
    readonly kind: string;
    readonly level: number;
  }[];
}

/** Each class's best-known species, for distractors. */
export function classPools(db: Db): Map<AnimalClass, Animal[]> {
  const species = [...db.values()]
    .filter(
      (d) => d.animal.kind === 'species' && d.animal.traits?.class && !d.animal.traits.extinct,
    )
    .map((d) => ({ ...d, id: d.animal.id, kind: d.animal.kind, groups: [] }))
    .sort(byPopularity);
  const pools = new Map<AnimalClass, Animal[]>();
  for (const { animal } of species) {
    const list = pools.get(animal.traits!.class!) ?? [];
    if (list.length < ENCOUNTER_DRAFT.poolSize) pools.set(animal.traits!.class!, [...list, animal]);
  }
  return pools;
}

/** The prompt's EN species, best known first. */
function wildCandidates(prompt: CompiledPrompt, db: Db, used: ReadonlySet<string>) {
  return prompt.answers
    .filter((a) => a.level === ENCOUNTERS.animalLevel && a.kind === 'species' && !used.has(a.id))
    .flatMap((a) => {
      const d = db.get(a.id);
      return d ? [{ ...d, id: a.id, kind: d.animal.kind, groups: [] }] : [];
    })
    .sort(byPopularity)
    .slice(0, ENCOUNTER_DRAFT.candidates)
    .map((d) => d.animal);
}

/** The kinds not yet used today first, starting from a seeded one. */
function typeOrder(used: readonly string[], random: () => number): QuestionType[] {
  const start = Math.floor(random() * QUESTION_TYPES.length);
  const rotated = QUESTION_TYPES.map(
    (_, i) => QUESTION_TYPES[(start + i) % QUESTION_TYPES.length]!,
  );
  return [
    ...rotated.filter((t) => !used.includes(t.id)),
    ...rotated.filter((t) => used.includes(t.id)),
  ];
}

export interface DraftInput {
  readonly date: string;
  readonly prompts: readonly CompiledPrompt[];
  readonly db: Db;
  readonly pools?: ReadonlyMap<AnimalClass, readonly Animal[]>;
  /** Wild animals to leave out (the day's other encounters, when redrafting one). */
  readonly avoid?: readonly string[];
  /** A different seed gives a different draft for the same day ("Regenerate"). */
  readonly attempt?: number | undefined;
}

function draftSlot(
  input: DraftInput,
  afterPrompt: number,
  used: Set<string>,
  kinds: string[],
  random: () => number,
) {
  const pools = input.pools ?? classPools(input.db);
  const prompt = input.prompts[afterPrompt - 1];
  if (!prompt) return { problem: `there is no prompt ${afterPrompt}` };
  const ctx = { pool: (c: AnimalClass) => pools.get(c) ?? [], classes: [...pools.keys()], random };
  for (const wild of wildCandidates(prompt, input.db, used)) {
    for (const type of typeOrder(kinds, random)) {
      const draft = type.build({ ...ctx, wild } satisfies QuestionContext);
      if (!draft || wordCount(draft.explanation) > ENCOUNTERS.explanationWords) continue;
      used.add(wild.id);
      kinds.push(type.id);
      return { item: { afterPrompt, animalId: wild.id, ...draft } satisfies EncounterItem };
    }
  }
  return { problem: `prompt ${afterPrompt}: no EN species can ask a question (traits missing?)` };
}

/** Drafts every encounter of the day; problems name the slots it couldn't fill. */
export function draftEncounters(input: DraftInput) {
  const random = seeded(`${input.date}/encounters/${input.attempt ?? 0}`);
  const pools = input.pools ?? classPools(input.db);
  const used = new Set(input.avoid ?? []);
  const kinds: string[] = [];
  const items: EncounterItem[] = [];
  const problems: string[] = [];
  for (const after of ENCOUNTER_AFTER) {
    const slot = draftSlot({ ...input, pools }, after, used, kinds, random);
    if (slot.item) items.push(slot.item);
    else problems.push(slot.problem);
  }
  return { items, problems };
}

/** One slot drafted again, avoiding the day's other wild animals. */
export function redraftSlot(input: DraftInput, index: number, current: readonly EncounterItem[]) {
  const after = ENCOUNTER_AFTER[index];
  if (after === undefined) return { problem: `there is no encounter ${index + 1}` };
  const random = seeded(`${input.date}/encounters/${index}/${input.attempt ?? 1}`);
  const avoid = new Set([
    ...(input.avoid ?? []),
    ...current.flatMap((e) => (e.animalId ? [e.animalId] : [])),
  ]);
  return draftSlot(input, after, avoid, [], random);
}
