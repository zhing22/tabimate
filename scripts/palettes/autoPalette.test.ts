import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { AUTO_PALETTE } from '../../src/config/autoPalette';
import type { HexColour } from '../../src/config/colour';
import { proposePalette } from './autoPalette';

const master = JSON.parse(readFileSync('public/data/master-palette.json', 'utf8')) as HexColour[];

describe('proposePalette', () => {
  it('takes base from the first colour and the accent from the second, all on the master palette', () => {
    const p = proposePalette(['orange', 'black'], ['stripes'], master)!;
    expect(p).toHaveLength(6);
    expect(p[0]).toBe(AUTO_PALETTE.outline);
    for (const c of p.slice(1, 5)) expect(master).toContain(c);
    expect(p[1]).not.toBe(p[4]);
  });

  it('gives a one-coloured marked animal a darker accent, a plain one its highlight', () => {
    const marked = proposePalette(['brown'], ['spots'], master)!;
    const plain = proposePalette(['brown'], ['plain'], master)!;
    expect(plain[4]).toBe(plain[3]);
    expect(marked[4]).not.toBe(marked[3]);
  });

  it('makes eyes show: light on a dark body, dark on a light one', () => {
    expect(proposePalette(['black'], undefined, master)![5]).toBe(AUTO_PALETTE.lightEye);
    expect(proposePalette(['white'], undefined, master)![5]).toBe(AUTO_PALETTE.darkEye);
    expect(proposePalette([], undefined, master)).toBeNull();
  });
});
