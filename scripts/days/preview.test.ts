import { describe, expect, it } from 'vitest';
import { indexDb } from './answers';
import { fixtureDb, prompt } from './fixtureDb';
import { previewPrompt } from './preview';

const index = indexDb(fixtureDb().animals);
const africa = prompt('africa', { op: 'includes', trait: 'continent', value: 'africa' });

describe('previewPrompt', () => {
  it('lists the answers by popularity with their levels, the reach and the split', () => {
    const preview = previewPrompt(
      africa,
      { promptId: 'africa', cr: ['springbok'], levels: {} },
      index,
    );
    expect(preview.rows.map((r) => r.id)).toEqual([
      'lion',
      'impala',
      'gemsbok',
      'springbok',
      'antelope', // a hand-made group: no popularity figures, so last
    ]);
    expect(preview.rows.find((r) => r.id === 'antelope')).toMatchObject({
      kind: 'group',
      level: 1,
    });
    expect(preview.reach).toBe(5);
    expect(preview.levels[5]).toBe(1);
    expect(preview.problems).toEqual([]);
  });

  it('says when the CR is not an answer, and takes hand-set levels', () => {
    const levelled = { ...africa, levels: { impala: 4 as const } };
    const preview = previewPrompt(
      levelled,
      { promptId: 'africa', cr: ['tiger'], levels: {} },
      index,
    );
    expect(preview.problems).toEqual(['the CR "tiger" is not one of its answers']);
    expect(preview.rows.find((r) => r.id === 'impala')?.level).toBe(4);
  });
});
