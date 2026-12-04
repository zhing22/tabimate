// The answer-gap report (v4 Step 1): for every prompt in the bank, the answers
// players get (the compiler's, before the cap), the possible answers missing
// data hides, the answers it lets in by default, and which traits to fill
// first. Reads the database and db/prompts/, writes db/gap-report.md; the work
// is scripts/days/answers.ts (the compiler's answers), core/answerGaps.ts and
// scripts/lib/gapReport.ts.
//
//   npm run content:gaps
import { writeFileSync } from 'node:fs';
import { GAP_REPORT } from '../src/config/contentGaps.ts';
import { popularityBands, promptGaps, rankTraitGaps } from '../src/core/answerGaps.ts';
import { indexDb, promptIds, unusable } from './days/answers.ts';
import { loadDbAnimals } from './days/dbAnimals.ts';
import { readPromptSources } from './days/files.ts';
import { gapReport, type GapPromptRow } from './lib/gapReport.ts';

const index = indexDb(loadDbAnimals().animals);
const { db, all, ancestry } = index;
const usable = (id: string) => unusable(id, db) === null;

const rows: GapPromptRow[] = [...readPromptSources().values()].map((p) => {
  const { ids } = promptIds(p, { promptId: p.id, cr: [], levels: {} }, index, Infinity);
  const gaps = promptGaps(
    all,
    { rule: p.rule, answers: ids, exclude: p.exclude },
    { ancestry, usable },
  );
  return { id: p.id, text: p.text, gaps };
});

const bands = popularityBands(
  [...db.values()].map((d) => ({ id: d.animal.id, popularity: d.popularity })),
);
const traits = rankTraitGaps(
  rows.map((r) => r.gaps),
  (id) => ({
    className: db.get(id)?.animal.traits?.class ?? GAP_REPORT.noClass,
    band: bands.get(id) ?? GAP_REPORT.unrankedBand,
  }),
);

writeFileSync(GAP_REPORT.path, gapReport(rows, traits, all.length));
const sum = (pick: (r: GapPromptRow) => number) => rows.reduce((n, r) => n + pick(r), 0);
console.log(
  `${rows.length} prompts: ${sum((r) => r.gaps.possible.length)} possible answers, ` +
    `${sum((r) => r.gaps.byDefault.length)} accepted by default; wrote ${GAP_REPORT.path}`,
);
for (const t of traits.slice(0, 8))
  console.log(
    `  ${t.trait.padEnd(12)} ${String(t.possible).padStart(7)} possible, ${t.alone} settled by it alone`,
  );
