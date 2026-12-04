import { describe, expect, it } from 'vitest';
import { rankTraitGaps } from '../../src/core/answerGaps.ts';
import { gapReport } from './gapReport.ts';

describe('gapReport', () => {
  it('lists traits by band and class, and prompts most possible first with their top trait', () => {
    const rows = [
      { id: 'few', text: 'Name a few', gaps: { answers: 3, possible: [] } },
      {
        id: 'blue',
        text: 'Name a blue | bird',
        gaps: {
          answers: 1,
          possible: [
            { id: 'jay', traits: ['colours' as const] },
            { id: 'tit', traits: ['colours' as const, 'habitat' as const] },
          ],
        },
      },
    ];
    const traits = rankTraitGaps(
      rows.map((r) => r.gaps),
      () => ({ className: 'bird', band: 'top 1k' }),
    );
    const md = gapReport(rows, traits, 50);
    expect(md).toContain('over 50 database animals and 2 prompts: 2 possible answers');
    expect(md).toContain('| colours | 2 | 1 | 2 | 0 | 0 | 0 |');
    expect(md).toContain('| Trait | bird |');
    const blue = md.indexOf('| blue | Name a blue / bird | 1 | 2 | colours (2) |');
    expect(blue).toBeGreaterThan(0);
    expect(md.indexOf('| few | Name a few | 3 | 0 | - |')).toBeGreaterThan(blue);
  });
});
