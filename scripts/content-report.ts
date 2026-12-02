// What the animal data still needs: traits missing per field, and descriptions
// missing or not yet reviewed; and the prompt bank's answers, level spreads and
// warnings (v3 Step 8). Read-only.
//
//   npm run content-report [-- --list]   (--list prints every id, not just counts)
import { parseArgs } from 'node:util';
import { TRAIT_KEYS } from '../src/data/readAnimal.ts';
import { readJson } from './lib/jsonFile.ts';
import type { AnimalJson } from './lib/merge.ts';
import type { AnswerLevel } from '../src/config/levels.ts';
import { indexDb, levelAnswers, promptIds } from './days/answers.ts';
import { loadDbAnimals } from './days/dbAnimals.ts';
import { daySourceDates, readDaySourceFile, readPromptSources } from './days/files.ts';
import { promptReport, type PromptRow } from './lib/promptReport.ts';

const { values } = parseArgs({ options: { list: { type: 'boolean', default: false } } });
const animals = readJson<AnimalJson[]>('public/data/animals.json');
const species = animals.filter((a) => a.kind === 'species');
const groups = animals.filter((a) => a.kind === 'group');

const show = (label: string, ids: string[], of: number) => {
  const sample = values.list ? ids : ids.slice(0, 8);
  const more = ids.length > sample.length ? `, +${ids.length - sample.length} more` : '';
  console.log(
    `  ${label.padEnd(22)} ${String(ids.length).padStart(4)} / ${of}${ids.length ? `  (${sample.join(', ')}${more})` : ''}`,
  );
};

const traitsOf = (a: AnimalJson) => (a.traits ?? {}) as Record<string, unknown>;
console.log(`${animals.length} animals: ${species.length} species, ${groups.length} groups.`);
console.log(
  `  with any traits: ${animals.filter((a) => Object.keys(traitsOf(a)).length > 0).length}`,
);

console.log('\nMissing traits (species):');
for (const key of TRAIT_KEYS) {
  show(
    key,
    species.filter((a) => traitsOf(a)[key] === undefined).map((a) => a.id),
    species.length,
  );
}

console.log('\nDescriptions:');
show(
  'missing',
  animals.filter((a) => !a.description).map((a) => a.id),
  animals.length,
);
show(
  'not reviewed',
  animals.filter((a) => a.description && a.descriptionReviewed !== true).map((a) => a.id),
  animals.length,
);
show(
  'no wiki link',
  animals.filter((a) => !a.wiki).map((a) => a.id),
  animals.length,
);

// The prompt bank (v3 Step 8): answers, level spread and warnings per prompt.
const index = indexDb(loadDbAnimals().animals);
const rows: PromptRow[] = [...readPromptSources().values()].map((source) => {
  const day = { promptId: source.id, cr: [], levels: {} };
  const answers = promptIds(source, day, index, Infinity).ids.size;
  const levels: Partial<Record<AnswerLevel, number>> = {};
  for (const a of levelAnswers(promptIds(source, day, index).ids, source, day, index.db)) {
    levels[a.level] = (levels[a.level] ?? 0) + 1;
  }
  const { id, category, difficulty, specific } = source;
  return { id, category, difficulty, specific, answers, levels };
});
const groupCrs = daySourceDates().flatMap((date) =>
  readDaySourceFile(date).prompts.flatMap((p) =>
    p.cr
      .filter((cr) => index.db.get(cr)?.animal.kind === 'group')
      .map((cr) => ({ date, promptId: p.promptId, cr })),
  ),
);
for (const line of promptReport(rows, groupCrs)) console.log(line);
