import { describe, expect, it } from 'vitest';
import { artTodo, percentiles, todoMarkdown, upcomingAppearances, type TodoDay } from './artTodo';

const day = (date: string, ids: string[]): TodoDay => ({
  date,
  prompts: [
    { answers: [...ids.map((id) => ({ id, kind: 'species' })), { id: 'owls', kind: 'group' }] },
  ],
  animals: Object.fromEntries(ids.map((id) => [id, { archetype: `${id}-sheet` }])),
});
const days = [
  day('2026-12-01', ['tiger']),
  day('2026-12-03', ['tiger', 'lynx']),
  day('2026-12-04', ['lynx', 'okapi']),
];

describe('the art to-do list', () => {
  it('counts species answers on upcoming days only, never groups', () => {
    const counts = upcomingAppearances(days, '2026-12-03');
    expect(Object.fromEntries([...counts].map(([id, c]) => [id, c.n]))).toEqual({
      tiger: 1,
      lynx: 2,
      okapi: 1,
    });
    expect(counts.get('lynx')?.archetype).toBe('lynx-sheet');
  });

  it('ranks popularity x appearances, leaving out species with a bespoke sprite', () => {
    const rows = artTodo(
      {
        appearances: upcomingAppearances(days, '2026-12-03'),
        popularity: percentiles(['tiger', 'okapi', 'emu', 'lynx']),
        display: (id) => id.toUpperCase(),
        bespoke: (id) => id === 'tiger',
      },
      10,
    );
    // okapi: 3/4 x 1; lynx: 1/4 x 2.
    expect(rows.map((r) => r.id)).toEqual(['okapi', 'lynx']);
    expect(todoMarkdown(rows, '2026-12-03')).toContain('| 1 | OKAPI (okapi) | okapi-sheet | 1 |');
  });
});
