// The art to-do list: which archetypes players see most, and the top ones
// still without real art (a code-drawn placeholder sheet, or emoji); then
// (v3 Step 10) art/todo.md, the next ART_TODO.top species to draw, ranked by
// popularity x appearances in upcoming compiled days (scripts/lib/artTodo.ts).
//
//   npm run sprite-coverage [-- --all]   (--all lists every archetype, not just the top)
import { readdirSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { ART_TODO, COVERAGE } from '../src/config/sprites.ts';
import { dailyKey } from '../src/core/date.ts';
import { validateAnimals } from '../src/data/validate.ts';
import { readJson } from './lib/jsonFile.ts';
import { isPlaceholder } from './lib/placeholder/sheet.ts';
import { spriteCoverage, type CoveragePuzzle } from './lib/spriteCoverage.ts';
import { writeArtTodo } from './lib/artTodoFiles.ts';

const { values } = parseArgs({ options: { all: { type: 'boolean', default: false } } });
const DATA = 'public/data';
const animals = validateAnimals(readJson<unknown>(`${DATA}/animals.json`), 'data/animals.json');
const manifest = readJson<string[]>('public/assets/sprites/manifest.json');
// Placeholders (npm run art:placeholders) still need real art, so they don't count.
const placeholders = new Set(
  manifest.filter((name) => isPlaceholder(readJson<unknown>(`public/assets/sprites/${name}.json`))),
);
const sheets = new Set(manifest.filter((name) => !placeholders.has(name)));
const puzzles = readdirSync(`${DATA}/puzzles`)
  .filter((name) => name.endsWith('.json'))
  .map((name) => readJson<CoveragePuzzle>(`${DATA}/puzzles/${name}`));
const today = dailyKey(new Date());

const rows = spriteCoverage(puzzles, animals, sheets, today);
const total = rows.reduce((sum, r) => sum + r.weight, 0);
const drawn = rows.filter((r) => r.hasSheet).reduce((sum, r) => sum + r.weight, 0);
const pct = (w: number) => `${((100 * w) / (total || 1)).toFixed(1)}%`;

const line = (r: (typeof rows)[number], rank: number) => {
  const sample = r.animals.slice(0, 4).join(', ') + (r.animals.length > 4 ? ', ...' : '');
  return (
    `${String(rank).padStart(3)}. ${r.archetype.padEnd(16)} ${pct(r.weight).padStart(6)}` +
    `  ${String(r.answers).padStart(4)} answers  ${r.hasSheet ? 'sheet' : placeholders.has(r.archetype) ? 'plchd' : '     '}  ${sample}`
  );
};

console.log(
  `${puzzles.length} puzzles, ${rows.length} archetypes; today ${today}. ` +
    `Weighted: today and upcoming days count 1, older days halve every ${COVERAGE.halfLifeDays} days.`,
);
console.log(
  `Real pixel art covers ${pct(drawn)} of what players see ` +
    `(${sheets.size} sheets, ${placeholders.size} placeholders).\n`,
);

const missing = rows.filter((r) => !r.hasSheet);
console.log(
  `Top ${Math.min(COVERAGE.top, missing.length)} archetypes without real art (art to make next):`,
);
missing.slice(0, COVERAGE.top).forEach((r, i) => console.log(line(r, i + 1)));

if (values.all) {
  console.log('\nEvery archetype:');
  rows.forEach((r, i) => console.log(line(r, i + 1)));
}

console.log(`
${writeArtTodo(sheets, today, ART_TODO.top)}`);
