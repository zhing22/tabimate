import { describe, expect, it } from 'vitest';
import { decide, type PaletteDraftFile } from './drafts';

const palette = ['#181425', '#aa5533', '#773322', '#cc7755', '#221111', '#181425'] as const;
const file: PaletteDraftFile = {
  drafts: {
    fox: { display: 'Fox', colours: ['orange'], palette },
    owl: { display: 'Owl', colours: ['brown'], palette },
  },
  rejected: ['emu'],
};

describe('palette draft decisions', () => {
  it('removes an approved draft, and remembers a rejected one so it is not proposed again', () => {
    expect(decide(file, 'fox', true)).toEqual({
      drafts: { owl: file.drafts.owl },
      rejected: ['emu'],
    });
    expect(decide(file, 'owl', false).rejected).toEqual(['emu', 'owl']);
    expect(decide(file, 'emu', false).rejected).toEqual(['emu']);
  });
});
