// db/gap-report.md (v4 Step 1, npm run content:gaps): the traits to fill
// first, by popularity band and by class, then every prompt's answers,
// possible answers and the trait most of them are missing. Pure: it formats
// what core/answerGaps.ts worked out.
import { GAP_BANDS, GAP_REPORT } from '../../src/config/contentGaps.ts';
import { traitCounts, type PromptGaps, type TraitGap } from '../../src/core/answerGaps.ts';

export interface GapPromptRow {
  readonly id: string;
  readonly text: string;
  readonly gaps: PromptGaps;
}

const cell = (s: string) => s.replace(/\|/g, '/');
const row = (cells: readonly (string | number)[]) =>
  `| ${cells.map((c) => cell(String(c))).join(' | ')} |`;
const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]) => [
  row(head),
  row(head.map(() => '---')),
  ...rows.map(row),
];

function bandTable(traits: readonly TraitGap[]): string[] {
  const bands = GAP_BANDS.map((b) => b.label);
  return table(
    ['Trait', 'Possible answers', 'Settled by it alone', ...bands],
    traits.map((t) => [t.trait, t.possible, t.alone, ...bands.map((b) => t.byBand.get(b) ?? 0)]),
  );
}

function classTable(traits: readonly TraitGap[]): string[] {
  const totals = new Map<string, number>();
  for (const t of traits) for (const [c, n] of t.byClass) totals.set(c, (totals.get(c) ?? 0) + n);
  const classes = [...totals]
    .sort((a, b) => b[1] - a[1])
    .slice(0, GAP_REPORT.classColumns)
    .map(([c]) => c);
  return table(
    ['Trait', ...classes],
    traits.map((t) => [t.trait, ...classes.map((c) => t.byClass.get(c) ?? 0)]),
  );
}

function promptTable(prompts: readonly GapPromptRow[]): string[] {
  const sorted = [...prompts].sort(
    (a, b) => b.gaps.possible.length - a.gaps.possible.length || (a.id < b.id ? -1 : 1),
  );
  return table(
    ['Prompt', 'Text', 'Answers', 'Possible', 'Top missing trait'],
    sorted.map(({ id, text, gaps }) => {
      const top = traitCounts(gaps.possible)[0];
      return [id, text, gaps.answers, gaps.possible.length, top ? `${top[0]} (${top[1]})` : '-'];
    }),
  );
}

export function gapReport(
  prompts: readonly GapPromptRow[],
  traits: readonly TraitGap[],
  animalCount: number,
): string {
  const possible = prompts.reduce((n, p) => n + p.gaps.possible.length, 0);
  return [
    '# Answer gaps',
    '',
    `Written by npm run content:gaps over ${animalCount} database animals and ${prompts.length} prompts: ${possible} possible answers in all.`,
    '',
    'Answers: animals the prompt\'s rule holds for (plus include, minus exclude), before the compiler\'s inferred groups, untypeable names and the answer cap, so a compiled day can differ. Possible: animals that pass every condition whose data is there, with the deciding trait unknown. A possible answer missing two traits counts under each; "settled by it alone" counts those it is the only one missing from.',
    '',
    '## Traits to fill, by popularity band',
    '',
    ...bandTable(traits),
    '',
    '## Traits to fill, by class',
    '',
    ...classTable(traits),
    '',
    '## Prompts, most possible answers first',
    '',
    ...promptTable(prompts),
    '',
  ].join('\n');
}
