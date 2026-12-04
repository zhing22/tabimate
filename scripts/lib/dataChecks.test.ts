import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { encounterProblems, type CompiledDays } from './compiledDays';
import { sceneryArtProblems } from './sceneryChecks';
import { spriteProblems } from './spriteChecks';

const dirWith = (files: Record<string, string>) => {
  const dir = mkdtempSync(join(tmpdir(), 'sprites-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
};

describe('encounterProblems', () => {
  const days: CompiledDays = { problems: [], files: [], withEncounters: new Set(['2026-12-05']) };
  it('names upcoming days without encounters, never today (frozen once live)', () => {
    const needed = ['2026-12-04', '2026-12-05', '2026-12-06'];
    expect(encounterProblems(days, needed, '2026-12-04')).toEqual([
      expect.stringContaining('2026-12-06 (npm run encounters:draft'),
    ]);
    expect(encounterProblems(days, ['2026-12-05'], '2026-12-04')).toEqual([]);
  });
});

describe('spriteProblems', () => {
  it('names a missing manifest, a missing image and a sheet that does not parse', async () => {
    expect(await spriteProblems(dirWith({}))).toEqual([expect.stringContaining('sprite manifest')]);
    const dir = dirWith({
      'manifest.json': JSON.stringify(['bear', 'owl']),
      'bear.json': '{}',
      'owl.png': 'not a real png',
      'owl.json': JSON.stringify({ frames: [] }),
    });
    expect(await spriteProblems(dir)).toEqual([
      'sprite sheet bear: bear.png is missing',
      'sprite sheet owl: sheet JSON has no frames',
    ]);
  });

  it('passes the real sheets, which all pack into the atlases', async () => {
    expect(await spriteProblems('public/assets/sprites')).toEqual([]);
  });
});

describe('sceneryArtProblems', () => {
  it('names listed art that is missing, and passes the committed manifest', () => {
    const dir = dirWith({ 'manifest.json': JSON.stringify(['biomes/town/far']) });
    expect(sceneryArtProblems(dir)).toEqual([
      'scenery art biomes/town/far: biomes/town/far.png is missing',
    ]);
    expect(sceneryArtProblems('public/assets/scenery')).toEqual([]);
  });
});
