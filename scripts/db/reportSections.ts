// db/report.md's sections after the summary, in order (report.ts joins them).
// A registry: a new section is one more entry. Pure.
import { REPORT_LIST_MAX } from '../../src/config/db.ts';
import { NAME_FLAG_REASONS, type NameFlag } from './nameCheck.ts';
import type { ReportInput } from './report.ts';

export interface Section {
  readonly title: (input: ReportInput) => string;
  readonly lines: (input: ReportInput) => readonly string[];
}

const capped = (lines: readonly string[]): string[] =>
  lines.length <= REPORT_LIST_MAX
    ? [...lines]
    : [...lines.slice(0, REPORT_LIST_MAX), `- …and ${lines.length - REPORT_LIST_MAX} more`];

const orNone = (lines: readonly string[]) => (lines.length === 0 ? ['None.'] : capped(lines));

const RANK_COLUMNS = ['species', 'genus', 'family', 'order', 'other', 'root', 'extinct'] as const;

function countsTable({ records }: ReportInput): string[] {
  const rows = new Map<string, Record<string, number>>();
  for (const r of records) {
    const row = rows.get(r.root ?? '(no root)') ?? {};
    row[r.rank] = (row[r.rank] ?? 0) + 1;
    row.extinct = (row.extinct ?? 0) + (r.extinct && r.kind === 'species' ? 1 : 0);
    rows.set(r.root ?? '(no root)', row);
  }
  const line = (cells: readonly (string | number)[]) => `| ${cells.join(' | ')} |`;
  const total = (col: string) => [...rows.values()].reduce((t, r) => t + (r[col] ?? 0), 0);
  return [
    line(['Root (class)', ...RANK_COLUMNS]),
    line(['---', ...RANK_COLUMNS.map(() => '---:')]),
    ...[...rows].map(([root, r]) => line([root, ...RANK_COLUMNS.map((c) => r[c] ?? 0)])),
    line(['**Total**', ...RANK_COLUMNS.map(total)]),
  ];
}

function oldIdLines({ oldMatch }: ReportInput): string[] {
  const n = (how: string) => [...oldMatch.how.values()].filter((h) => h === how).length;
  return [
    `Kept from the previous build: ${n('previous')}; matched by their Wikipedia article's item: ${n('qid')}; ` +
      `by scientific name: ${n('scientific')}; by display name: ${n('name')}; unmatched: ${oldMatch.unmatched.length}.`,
    '',
    ...orNone(
      oldMatch.unmatched.map(
        ({ old, candidates }) =>
          `- \`${old.id}\` (${old.kind}, "${old.display}"${old.scientific ? `, *${old.scientific}*` : ''})` +
          (candidates.length > 0 ? `: candidates ${candidates.join(', ')}` : ''),
      ),
    ),
  ];
}

const flagLine = (f: NameFlag) =>
  `- \`${f.id}\` "${f.display}"` + (f.hint ? `; try "${f.hint}"` : '');

/** The flags grouped by reason, strongest first, each most popular first. */
const flagGroups = (flags: readonly NameFlag[]): string[] =>
  NAME_FLAG_REASONS.flatMap((reason) => {
    const group = flags.filter((f) => f.reason === reason);
    return group.length === 0
      ? []
      : ['', `### ${reason} (${group.length})`, '', ...capped(group.map(flagLine))];
  });

const noRepresentative = ({ records }: ReportInput) =>
  records.filter((r) => r.kind === 'group' && r.representative === undefined);

const unresolved = ({ ambiguous }: ReportInput) =>
  Object.entries(ambiguous).filter(([, a]) => a.use === null);

export const SECTIONS: readonly Section[] = [
  { title: () => 'Counts per class and rank', lines: countsTable },
  { title: () => 'Old animals.json ids', lines: oldIdLines },
  {
    title: (i) => `Groups without a representative (${noRepresentative(i).length})`,
    lines: (i) => [
      'No species with a common name below them.',
      '',
      ...orNone(
        noRepresentative(i).map(
          (g) => `- \`${g.id}\` ${g.display} (${g.rank}, *${g.scientific ?? '?'}*)`,
        ),
      ),
    ],
  },
  {
    title: (i) =>
      `Ambiguous names (${Object.keys(i.ambiguous).length}, ${unresolved(i).length} unresolved)`,
    lines: (i) => [
      'Shared by two or more species, so no species uses them as an alias. Resolve one in',
      'db/ambiguous.json by setting `use` to the QID that may keep it.',
      '',
      ...orNone(
        unresolved(i).map(
          ([key, a]) =>
            `- "${key}": ${a.taxa.map((t) => `${t.qid} *${t.scientific ?? '?'}*`).join(', ')}`,
        ),
      ),
    ],
  },
  {
    title: (i) => `Left out so every name is unique (${i.dropped.length})`,
    lines: (i) => [
      'A duplicate species item (the one with an English Wikipedia article and the most',
      'sitelinks keeps the name), a group named like its only species, or a group inside a group of its name.',
      '',
      ...orNone(
        i.dropped.map(
          (d) =>
            `- ${d.qid} "${d.display}" *${d.scientific ?? '?'}*: ${d.reason}, kept by ${d.keptBy}`,
        ),
      ),
    ],
  },
  {
    title: (i) => `IUCN statuses not stored (${i.unknownStatuses.size})`,
    lines: (i) => [
      'Status items (P141) config/db.ts IUCN does not list: the taxa have no stored status.',
      'Add a code there to keep one.',
      '',
      ...orNone([...i.unknownStatuses].map(([qid, n]) => `- ${qid}: ${n} taxa`)),
    ],
  },
  {
    title: (i) => `curated.json differs from animals.json (${i.drift.length} fields)`,
    lines: (i) => [
      'animals.json is the source of truth until the game reads the database; curated.json is',
      'a seeded copy that always wins once it does. Bring these fields into line by hand.',
      '',
      ...orNone(i.drift.map((d) => `- \`${d.id}\`: ${d.field}`)),
    ],
  },
  {
    title: (i) => `Display names to check (${i.nameFlags.length})`,
    lines: (i) => [
      'Neither a listed English common name nor close to the Wikipedia title (nameCheck.ts),',
      'strongest first: like a person or a nickname; different from a common-name title;',
      'nothing to confirm it (the article is under the scientific name). Most popular first.',
      'Fix one in curated.json: a display and aliases, or a new id pinned with its qid while',
      'it is in no released day.',
      ...(i.nameFlags.length === 0 ? ['', 'None.'] : flagGroups(i.nameFlags)),
    ],
  },
  {
    title: () => 'Excluded taxa',
    lines: (i) => [
      `${i.excluded} named taxa left out as, or below, a config/db.ts DB_EXCLUDE taxon.`,
    ],
  },
  {
    title: (i) => `Subtrees not fetched (${i.skipped.length})`,
    lines: (i) => [i.skipped.length === 0 ? 'None.' : i.skipped.join(', ')],
  },
];
