// The answer-gap report (v4 Step 1): for every prompt in the bank, its answers
// and the possible answers missing data hides, and which traits to fill first.
// Reads the database and db/prompts/, writes db/gap-report.md; the work is
// core/answerGaps.ts and scripts/lib/gapReport.ts.
//
//   npm run content:gaps
import { writeFileSync } from 'node:fs';
import { GAP_REPORT } from '../src/config/contentGaps.ts';
import { popularityBands, promptGaps, rankTraitGaps } from '../src/core/answerGaps.ts';
import { indexDb } from './days/answers.ts';
import { loadDbAnimals } from './days/dbAnimals.ts';
import { readPromptSources } from './days/files.ts';
import { gapReport, type GapPromptRow } from './lib/gapReport.ts';

const { db, all, ancestry } = indexDb(loadDbAnimals().animals);
const prompts = [...readPromptSources().values()];
const rows: GapPromptRow[] = prompts.map((p) => ({
  id: p.id,
  text: p.text,
  gaps: promptGaps(all, p, ancestry),
}));

const bands = popularityBands(
  [...db.values()].map((d) => ({ id: d.animal.id, popularity: d.popularity })),
);
const traits = rankTraitGaps(
  rows.map((r) => r.gaps),
  (id) => ({
    className: db.get(id)?.animal.traits?.class ?? 'unknown',
    band: bands.get(id) ?? 'rest',
  }),
);

writeFileSync(GAP_REPORT.path, gapReport(rows, traits, all.length));
const possible = rows.reduce((n, r) => n + r.gaps.possible.length, 0);
console.log(`${rows.length} prompts, ${possible} possible answers; wrote ${GAP_REPORT.path}`);
for (const t of traits.slice(0, 8))
  console.log(
    `  ${t.trait.padEnd(12)} ${String(t.possible).padStart(7)} possible, ${t.alone} settled by it alone`,
  );
