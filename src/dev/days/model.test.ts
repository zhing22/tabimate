import { describe, expect, it } from 'vitest';
import { searchRows, setSlot, splitText, toggleCr, withLevel, type PreviewRow } from './model';

describe('the day editor model', () => {
  it('sets and clears a hand-set level', () => {
    expect(withLevel({ a: 2 }, 'b', 4)).toEqual({ a: 2, b: 4 });
    expect(withLevel({ a: 2 }, 'a', null)).toEqual({});
    expect(withLevel(undefined, 'a', 1)).toEqual({ a: 1 });
  });

  it('toggles CRs up to the day theme’s limit, dropping the oldest pick', () => {
    const day = { promptId: 'p', cr: ['x'] };
    expect(toggleCr(day, 'y', 1).cr).toEqual(['y']);
    expect(toggleCr(day, 'y', 3).cr).toEqual(['x', 'y']);
    expect(toggleCr(day, 'x', 1).cr).toEqual([]);
  });

  it('searches names by every word typed, up to a limit', () => {
    const rows: PreviewRow[] = ['Red fox', 'Arctic fox', 'Red panda', 'Fennec fox'].map(
      (display, i) => ({
        id: `a${i}`,
        display,
        kind: 'species',
        level: 2,
      }),
    );
    expect(searchRows(rows, 'fox', 2)).toEqual({ shown: [rows[0], rows[1]], more: 1 });
    expect(searchRows(rows, 'red fox', 9).shown).toEqual([rows[0]]);
    expect(searchRows(rows, '', 9).shown).toHaveLength(4);
  });

  it('sets a slot to a prompt with no CR yet, and spells out a level split', () => {
    const day = { date: '2026-12-03', prompts: [{ promptId: 'a', cr: ['x'] }] };
    expect(setSlot(day, 0, 'b').prompts[0]).toEqual({ promptId: 'b', cr: [] });
    expect(splitText({ 1: 3, 4: 9, 5: 1 })).toBe('LC 3 · NT 0 · VU 0 · EN 9 · CR 1');
  });
});
