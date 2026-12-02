import { describe, expect, it } from 'vitest';
import { promptReport, type PromptRow } from './promptReport';

const row = (id: string, answers: number, specific: boolean): PromptRow => ({
  id,
  category: 'class',
  difficulty: 'easy',
  specific,
  answers,
  levels: { 1: 1, 2: 2, 3: 3, 4: answers - 6 },
});

describe('promptReport', () => {
  it('lists every prompt with its answers and level spread', () => {
    const lines = promptReport([row('a-bat', 1385, true)], []);
    expect(lines.find((l) => l.includes('a-bat'))).toMatch(
      /a-bat\s+class\s+easy\s+yes\s+1385\s+1\s+2\s+3\s+1379/,
    );
  });

  it('warns about a prompt that is not specific under 2,000, one with none, and a group CR', () => {
    const lines = promptReport(
      [
        row('narrow', 150, false),
        row('fine-narrow', 150, true),
        row('broad', 5000, false),
        row('empty', 0, true),
      ],
      [{ date: '2026-12-03', promptId: 'a-bat', cr: 'megabat' }],
    );
    const warnings = lines.slice(lines.indexOf('Prompt warnings:') + 1);
    expect(warnings).toEqual([
      '  - narrow: not specific, but only 150 answers (under 2000)',
      "  - empty: no answers at all (the data can't reach it yet)",
      '  - 2026-12-03 a-bat: the CR "megabat" is a group',
    ]);
  });
});
