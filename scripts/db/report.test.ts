import { describe, expect, it } from 'vitest';
import { renderReport, type ReportInput } from './report';
import { SECTIONS } from './reportSections';

const input: ReportInput = {
  records: [],
  oldMatch: {
    byQid: new Map(),
    how: new Map([['lion', 'previous']]),
    unmatched: [
      {
        old: { id: 'whale', display: 'Whale', kind: 'group', qid: null, scientific: null },
        candidates: [],
      },
    ],
  },
  ambiguous: { robin: { taxa: [{ qid: 'Q1', scientific: 'Erithacus rubecula' }], use: null } },
  dropped: [],
  unknownStatuses: new Map([['Q158862', 2]]),
  drift: [{ id: 'lion', field: 'palette' }],
  nameFlags: [
    {
      id: 'don-hugo',
      display: 'Don Hugo',
      reason: 'looks like a person or nickname',
      hint: 'Bombyx mori',
    },
  ],
  excluded: 12,
  skipped: [],
  generated: '2026-11-27',
  pageviews: false,
};

describe('renderReport', () => {
  it('has one heading per registered section, and lists what needs a person', () => {
    const md = renderReport(input);
    expect(md.match(/^## /gm)).toHaveLength(SECTIONS.length);
    expect(md).toContain('Kept from the previous build: 1');
    expect(md).toContain('- `whale` (group, "Whale")');
    expect(md).toContain('"robin": Q1 *Erithacus rubecula*');
    expect(md).toContain('- Q158862: 2 taxa');
    expect(md).toContain('- `lion`: palette');
    expect(md).toContain('### looks like a person or nickname (1)');
    expect(md).toContain('- `don-hugo` "Don Hugo"; try "Bombyx mori"');
    expect(md).toContain('12 named taxa left out');
    expect(md).toContain('## Subtrees not fetched (0)');
  });
});
