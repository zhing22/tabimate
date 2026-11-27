import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fromJsonl, readJsonOr, readTaxa, toJsonl, writeTaxa } from './files';
import type { DbRecord } from './types';

const record = (id: string): DbRecord => ({
  id,
  qid: `Q${id.length}`,
  kind: 'species',
  rank: 'species',
  scientific: null,
  display: id,
  aliases: [],
  parent: null,
  root: null,
  sitelinks: 1,
  extinct: false,
});

describe('db files', () => {
  it('round-trips records through gzipped JSON lines', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tabimate-files-'));
    try {
      const records = [record('lion'), record('tiger')];
      expect(fromJsonl(toJsonl(records))).toEqual(records);
      const file = join(dir, 'sub', 'taxa.jsonl.gz');
      expect(writeTaxa(file, records)).toBeGreaterThan(0);
      expect(readTaxa(file)).toEqual(records);
      expect(readTaxa(join(dir, 'none.gz'))).toEqual([]);
      expect(readJsonOr(join(dir, 'none.json'), { fallback: true })).toEqual({ fallback: true });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
