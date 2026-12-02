import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isQuizDay } from '../../src/config/bonus';
import { checkBonusFiles } from './bonusFiles';

const items = [1, 2, 3].map((i) => ({ statement: `S${i}`, answer: true, explanation: 'Short.' }));
function dirWith(files: Record<string, unknown>): string {
  const dir = mkdtempSync(join(tmpdir(), 'bonus-'));
  for (const [name, json] of Object.entries(files))
    writeFileSync(join(dir, name), JSON.stringify(json));
  return dir;
}

describe('checkBonusFiles', () => {
  it('reads older quiz files, and needs none (encounters replaced them)', () => {
    expect(checkBonusFiles(dirWith({})).problems).toEqual([]);
    const ok = checkBonusFiles(dirWith({ '2026-11-22.json': { date: '2026-11-22', items } }));
    expect(ok.problems).toEqual([]);
    expect([...ok.files.keys()]).toEqual(['2026-11-22']);
  });

  it('reports a bad file, and warns about a quiz the game never reads', () => {
    const result = checkBonusFiles(
      dirWith({
        '2026-11-22.json': { date: '2026-11-22', items: items.slice(1) },
        '2026-11-21.json': { date: '2026-11-21', items },
        '2026-12-06.json': { date: '2026-12-06', items },
      }),
    );
    expect(result.problems).toEqual([expect.stringContaining('bonus/2026-11-22.json')]);
    expect(result.warnings).toEqual([
      expect.stringContaining('2026-11-21 has no bonus quiz'),
      expect.stringContaining('2026-12-06 has no bonus quiz'),
    ]);
  });

  it('counts only Sunday Deep Dives before V3_FROM as quiz days', () => {
    expect(isQuizDay('2026-11-29')).toBe(true);
    expect(isQuizDay('2026-11-28')).toBe(false);
    expect(isQuizDay('2026-12-06')).toBe(false);
  });
});
