import { describe, expect, it } from 'vitest';
import { autoLevels, bandLevel, byPopularity, type LevelCandidate } from './autoLevels';

const species = (id: string, views: number, groups: string[] = []): LevelCandidate => ({
  id,
  kind: 'species',
  popularity: [views],
  groups,
});
const group = (id: string): LevelCandidate => ({ id, kind: 'group', popularity: [0], groups: [] });

describe('autoLevels', () => {
  it('splits species by popularity: top 3% LC, next 12% NT, 35% VU, the rest EN', () => {
    expect([0, 2, 3, 14, 15, 49, 50, 99].map((rank) => bandLevel(rank, 100))).toEqual([
      1, 1, 2, 2, 3, 3, 4, 4,
    ]);
    const many = Array.from({ length: 100 }, (_, i) => species(`s${i}`, 1000 - i));
    const levels = autoLevels({ candidates: many, cr: [] });
    expect(levels.get('s0')).toBe(1);
    expect(levels.get('s10')).toBe(2);
    expect(levels.get('s40')).toBe(3);
    expect(levels.get('s99')).toBe(4);
  });

  it('puts groups at LC and a species at least one level above its group', () => {
    const levels = autoLevels({
      candidates: [group('bear'), species('brown-bear', 100, ['bear']), species('x', 1)],
      cr: [],
    });
    expect(levels.get('bear')).toBe(1);
    // The most popular species would be LC, but its group is on the prompt.
    expect(levels.get('brown-bear')).toBe(2);
  });

  it('applies overrides after the automatic levels, then the CR', () => {
    const levels = autoLevels({
      candidates: [group('bear'), species('a', 9, ['bear']), species('b', 5), species('c', 1)],
      overrides: { a: 1, c: 2, unknown: 3 },
      cr: ['b'],
    });
    expect(levels.get('a')).toBe(1);
    expect(levels.get('c')).toBe(2);
    expect(levels.get('b')).toBe(5);
    expect(levels.has('unknown')).toBe(false);
  });

  it('is deterministic: equal popularity goes by id, whatever the input order', () => {
    const a = species('b', 5);
    const b = species('a', 5);
    expect([a, b].sort(byPopularity).map((c) => c.id)).toEqual(['a', 'b']);
    expect(byPopularity(species('x', 5), { ...species('y', 5), popularity: [5, 9] })).toBe(1);
    const one = autoLevels({ candidates: [a, b, species('c', 1)], cr: [] });
    const two = autoLevels({ candidates: [species('c', 1), b, a], cr: [] });
    expect([...one].sort()).toEqual([...two].sort());
  });
});
