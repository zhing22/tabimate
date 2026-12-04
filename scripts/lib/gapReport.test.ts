import { describe, expect, it } from 'vitest';
import { rankTraitGaps } from '../../src/core/answerGaps.ts';
import { gapReport } from './gapReport.ts';

describe('gapReport', () => {
  const rows = [
    {
      id: 'few',
      text: 'Name a few',
      gaps: { answers: 3, possible: [], byDefault: [{ id: 'skink', traits: ['legs' as const] }] },
    },
    {
      id: 'blue',
      text: 'Name a blue | bird',
      gaps: {
        answers: 1,
        possible: [
          { id: 'jay', traits: ['colours' as const] },
          { id: 'tit', traits: ['colours' as const, 'habitat' as const] },
        ],
        byDefault: [],
      },
    },
  ];
  const traits = rankTraitGaps(
    rows.map((r) => r.gaps),
    () => ({ className: 'bird', band: 'top 1k' }),
  );
  const md = gapReport(rows, traits, 50);

  it('lists traits by band and class, and prompts most possible first with their top trait', () => {
    expect(md).toContain(
      'over 50 database animals and 2 prompts: 2 possible answers, 1 answers accepted by default',
    );
    expect(md).toContain('| colours | 2 | 1 | 2 | 0 | 0 | 0 |');
    expect(md).toContain('| Trait | bird |');
    const blue = md.indexOf('| blue | Name a blue / bird | 1 | 2 | colours (2) | 0 |');
    expect(blue).toBeGreaterThan(0);
    expect(md.indexOf('| few | Name a few | 3 | 0 | - | 1 |')).toBeGreaterThan(blue);
  });

  it('lists the prompts that accept answers only because data is missing', () => {
    expect(md).toContain('| few | Name a few | 1 | legs (1) | skink |');
  });
});
