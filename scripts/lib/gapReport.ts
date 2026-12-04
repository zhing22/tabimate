// db/gap-report.md (v4 Step 1, npm run content:gaps): the traits to fill
// first, by popularity band and by class; the prompts whose answers the game
// accepts only because data is missing; then every prompt's answers, possible
// answers and the trait most of them are missing. Pure: it formats what
// core/answerGaps.ts worked out.
import { GAP_BANDS, GAP_REPORT } from '../../src/config/contentGaps.ts';
import {
  traitCounts,
  type PossibleAnswer,
  type PromptGaps,
  type TraitGap,
} from '../../src/core/answerGaps.ts';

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
const topTrait = (entries: readonly PossibleAnswer[]) => {
  const top = traitCounts(entries)[0];
  return top ? `${top[0]} (${top[1]})` : '-';
};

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

/** Prompts letting answers in for missing data, most first. */
function byDefaultTable(prompts: readonly GapPromptRow[]): string[] {
  const rows = prompts
    .filter((p) => p.gaps.byDefault.length > 0)
    .sort((a, b) => b.gaps.byDefault.length - a.gaps.byDefault.length || (a.id < b.id ? -1 : 1))
    .slice(0, GAP_REPORT.byDefaultRows);
  if (rows.length === 0) return ['None.'];
  return table(
    ['Prompt', 'Text', 'Accepted by default', 'Missing trait', 'For example'],
    rows.map(({ id, text, gaps }) => [
      id,
      text,
      gaps.byDefault.length,
      topTrait(gaps.byDefault),
      gaps.byDefault
        .slice(0, 3)
        .map((p) => p.id)
        .join(', '),
    ]),
  );
}

function promptTable(prompts: readonly GapPromptRow[]): string[] {
  const sorted = [...prompts].sort(
    (a, b) => b.gaps.possible.length - a.gaps.possible.length || (a.id < b.id ? -1 : 1),
  );
  return table(
    ['Prompt', 'Text', 'Answers', 'Possible', 'Top missing trait', 'By default'],
    sorted.map(({ id, text, gaps }) => [
      id,
      text,
      gaps.answers,
      gaps.possible.length,
      topTrait(gaps.possible),
      gaps.byDefault.length,
    ]),
  );
}

function intro(prompts: readonly GapPromptRow[], animalCount: number): string[] {
  const sum = (pick: (g: PromptGaps) => number) => prompts.reduce((n, p) => n + pick(p.gaps), 0);
  return [
    '# Answer gaps',
    '',
    `Written by npm run content:gaps over ${animalCount} database animals and ${prompts.length} prompts: ${sum((g) => g.possible.length)} possible answers, ${sum((g) => g.byDefault.length)} answers accepted by default.`,
    '',
    'Answers: what the compiler accepts (the rule, its inferred groups, include and exclude, untypeable names and groups with nothing to draw left out), before the answer cap. Possible: playable animals that pass every condition whose data is there, with the deciding trait unknown. Accepted by default: answers the game takes only because a trait is missing (a rule with `not` passes on missing data), so a wrong one can count. A possible answer missing two traits counts under each; "settled by it alone" counts those it is the only one missing from.',
  ];
}

export function gapReport(
  prompts: readonly GapPromptRow[],
  traits: readonly TraitGap[],
  animalCount: number,
): string {
  return [
    ...intro(prompts, animalCount),
    '',
    '## Traits to fill, by popularity band',
    '',
    ...bandTable(traits),
    '',
    '## Traits to fill, by class',
    '',
    ...classTable(traits),
    '',
    '## Answers accepted only because data is missing',
    '',
    ...byDefaultTable(prompts),
    '',
    '## Prompts, most possible answers first',
    '',
    ...promptTable(prompts),
    '',
  ].join('\n');
}
