// db/report.md: what the build kept and what needs a person. Pure.
import { REPORT_LIST_MAX } from '../../src/config/db.ts';
import type { AmbiguousFile } from './assemble.ts';
import type { OldMatch } from './ids.ts';
import type { DbRecord } from './types.ts';
import type { Dropped } from './unique.ts';

export interface ReportInput {
  readonly records: readonly DbRecord[];
  readonly oldMatch: OldMatch;
  readonly ambiguous: AmbiguousFile;
  /** Taxa left out so every name is unique (unique.ts). */
  readonly dropped: readonly Dropped[];
  /** Subtrees the query service never answered, even split. */
  readonly skipped: readonly string[];
  readonly generated: string;
  readonly pageviews: boolean;
}

const RANK_COLUMNS = ['species', 'genus', 'family', 'order', 'other', 'root'] as const;

const capped = (lines: readonly string[]): string[] =>
  lines.length <= REPORT_LIST_MAX
    ? [...lines]
    : [...lines.slice(0, REPORT_LIST_MAX), `- …and ${lines.length - REPORT_LIST_MAX} more`];

function countsTable(records: readonly DbRecord[]): string[] {
  const rows = new Map<string, Record<string, number>>();
  for (const r of records) {
    const key = r.root ?? '(no root)';
    const row = rows.get(key) ?? {};
    row[r.rank] = (row[r.rank] ?? 0) + 1;
    row.extinct = (row.extinct ?? 0) + (r.extinct && r.kind === 'species' ? 1 : 0);
    rows.set(key, row);
  }
  const cols = [...RANK_COLUMNS, 'extinct'];
  const line = (cells: readonly (string | number)[]) => `| ${cells.join(' | ')} |`;
  const total = (col: string) => [...rows.values()].reduce((t, r) => t + (r[col] ?? 0), 0);
  return [
    line(['Root (class)', ...cols]),
    line(['---', ...cols.map(() => '---:')]),
    ...[...rows].map(([root, r]) => line([root, ...cols.map((c) => r[c] ?? 0)])),
    line(['**Total**', ...cols.map(total)]),
  ];
}

function oldIdLines(match: OldMatch): string[] {
  const byHow = (how: string) => [...match.how.values()].filter((h) => h === how).length;
  return [
    `Matched by their Wikipedia article's item: ${byHow('qid')}; by scientific name: ${byHow('scientific')}; by display name: ${byHow('name')}; unmatched: ${match.unmatched.length}.`,
    '',
    ...(match.unmatched.length === 0
      ? ['None.']
      : match.unmatched.map(
          ({ old, candidates }) =>
            `- \`${old.id}\` (${old.kind}, "${old.display}"${old.scientific ? `, *${old.scientific}*` : ''})` +
            (candidates.length > 0 ? `: candidates ${candidates.join(', ')}` : ''),
        )),
  ];
}

export function renderReport(input: ReportInput): string {
  const { records } = input;
  const groups = records.filter((r) => r.kind === 'group');
  const noRep = groups.filter((g) => g.representative === undefined);
  const ambiguous = Object.entries(input.ambiguous);
  const unresolved = ambiguous.filter(([, a]) => a.use === null);
  return [
    '# Animal database report',
    '',
    `Generated ${input.generated} by \`npm run db:build\`${input.pageviews ? ' --pageviews' : ''}. Do not edit; rerun the build.`,
    '',
    `${records.length} records: ${records.length - groups.length} species, ${groups.length} groups. ` +
      `${records.filter((r) => r.labelOnly).length} kept without a P1843 name (on their English label or Wikipedia title alone).`,
    '',
    '## Counts per class and rank',
    '',
    ...countsTable(records),
    '',
    `## Old animals.json ids`,
    '',
    ...oldIdLines(input.oldMatch),
    '',
    `## Groups without a representative (${noRep.length})`,
    '',
    'No species with a common name below them.',
    '',
    ...capped(noRep.map((g) => `- \`${g.id}\` ${g.display} (${g.rank}, *${g.scientific ?? '?'}*)`)),
    '',
    `## Ambiguous names (${ambiguous.length}, ${unresolved.length} unresolved)`,
    '',
    'Shared by two or more species, so no species uses them as an alias. Resolve one in',
    'db/ambiguous.json by setting `use` to the QID that may keep it.',
    '',
    ...capped(
      unresolved.map(
        ([key, a]) =>
          `- "${key}": ${a.taxa.map((t) => `${t.qid} *${t.scientific ?? '?'}*`).join(', ')}`,
      ),
    ),
    '',
    `## Left out so every name is unique (${input.dropped.length})`,
    '',
    'A duplicate species item (the one with an English Wikipedia article and the most',
    'sitelinks keeps the name), a group named like its only species, or a group inside a group of its name.',
    '',
    ...capped(
      input.dropped.map(
        (d) =>
          `- ${d.qid} "${d.display}" *${d.scientific ?? '?'}*: ${d.reason}, kept by ${d.keptBy}`,
      ),
    ),
    '',
    `## Subtrees not fetched (${input.skipped.length})`,
    '',
    input.skipped.length === 0 ? 'None.' : input.skipped.join(', '),
    '',
  ].join('\n');
}
