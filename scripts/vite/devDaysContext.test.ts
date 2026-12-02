import { mkdtempSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { databaseStamp } from './devDaysContext';

describe('databaseStamp', () => {
  it('changes when a database file changes, so the day editor loads it again', () => {
    const dir = mkdtempSync(join(tmpdir(), 'db-'));
    const files = [join(dir, 'taxa.jsonl.gz'), join(dir, 'traits.jsonl.gz')];
    for (const f of files) writeFileSync(f, 'x');
    utimesSync(files[1]!, 1000, 1000);
    const before = databaseStamp(files);
    expect(databaseStamp(files)).toBe(before);
    utimesSync(files[1]!, 2000, 2000); // npm run db:traits wrote it again
    expect(databaseStamp(files)).not.toBe(before);
    expect(databaseStamp([join(dir, 'missing')])).toBe('0'); // not built yet
  });
});
