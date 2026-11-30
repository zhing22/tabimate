// db/report.md: what the build kept and what needs a person. Pure. The
// sections after the summary are a registry in reportSections.ts.
import type { AmbiguousFile } from './assemble.ts';
import type { OldMatch } from './ids.ts';
import type { Drift } from './merge.ts';
import type { NameFlag } from './nameCheck.ts';
import { SECTIONS } from './reportSections.ts';
import type { DbRecord } from './types.ts';
import type { Dropped } from './unique.ts';

export interface ReportInput {
  readonly records: readonly DbRecord[];
  readonly oldMatch: OldMatch;
  readonly ambiguous: AmbiguousFile;
  /** Taxa left out so every name is unique (unique.ts). */
  readonly dropped: readonly Dropped[];
  /** IUCN status items config/db.ts doesn't list, with how many kept taxa have each. */
  readonly unknownStatuses: ReadonlyMap<string, number>;
  /** Fields where curated.json no longer matches animals.json (merge.ts curatedDrift). */
  readonly drift: readonly Drift[];
  /** Displays that look like bad labels, less those curated.json already fixes. */
  readonly nameFlags: readonly NameFlag[];
  /** Kept taxa left out as, or below, a config/db.ts DB_EXCLUDE taxon. */
  readonly excluded: number;
  /** Subtrees the query service never answered, even split. */
  readonly skipped: readonly string[];
  readonly generated: string;
  readonly pageviews: boolean;
}

function summary(input: ReportInput): string[] {
  const { records } = input;
  const groups = records.filter((r) => r.kind === 'group').length;
  const labelOnly = records.filter((r) => r.labelOnly).length;
  return [
    '# Animal database report',
    '',
    `Generated ${input.generated} by \`npm run db:build\`${input.pageviews ? ' --pageviews' : ''}. Do not edit; rerun the build.`,
    '',
    `${records.length} records: ${records.length - groups} species, ${groups} groups. ` +
      `${labelOnly} kept without a P1843 name (on their English label or Wikipedia title alone).`,
  ];
}

export function renderReport(input: ReportInput): string {
  const sections = SECTIONS.flatMap((s) => ['', `## ${s.title(input)}`, '', ...s.lines(input)]);
  return [...summary(input), ...sections, ''].join('\n');
}
