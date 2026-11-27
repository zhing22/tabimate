import { describe, expect, it } from 'vitest';
import type { Rank } from '../../src/config/db';
import type { TaxonRow } from './queries';
import type { Kept } from './records';
import { uniqueNames } from './unique';

const kept = (
  qid: string,
  rank: Rank,
  display: string,
  extra: {
    aliases?: string[];
    enwiki?: string | null;
    sitelinks?: number;
    scientific?: string;
  } = {},
): Kept => ({
  row: {
    qid,
    scientific: extra.scientific ?? null,
    rank: null,
    label: display,
    commonNames: [],
    parents: [],
    sitelinks: extra.sitelinks ?? 1,
    enwiki: extra.enwiki ?? null,
    iucn: null,
    unknownStatuses: [],
    extinct: false,
  } satisfies TaxonRow,
  rank,
  naming: { display, aliases: extra.aliases ?? [], displayAmbiguous: false },
  popularity: { qid, sitelinks: extra.sitelinks ?? 1 },
});

const displays = (list: readonly Kept[]) =>
  Object.fromEntries(list.map((k) => [k.row.qid, k.naming.display]));

describe('uniqueNames', () => {
  it('keeps one species per name: the one with an English article, and says what it dropped', () => {
    const old = kept('Q2', 'species', "Abbott's starling", { sitelinks: 0 });
    const current = kept('Q9', 'species', "Abbott's starling", {
      enwiki: "Abbott's starling",
      sitelinks: 23,
    });
    const out = uniqueNames([old, current], new Map());
    expect(out.kept.map((k) => k.row.qid)).toEqual(['Q9']);
    expect(out.dropped).toMatchObject([{ qid: 'Q2', reason: 'duplicate species', keptBy: 'Q9' }]);
  });

  it('folds a group into the species of its name inside it; nested groups keep the broader', () => {
    const family = kept('Q10', 'family', 'Aardvark', { sitelinks: 50 });
    const genus = kept('Q11', 'genus', 'Aardvark', { sitelinks: 40 });
    const species = kept('Q12', 'species', 'Aardvark', { sitelinks: 90 });
    const parents = new Map([
      ['Q12', ['Q11']],
      ['Q11', ['Q10']],
    ]);
    const out = uniqueNames([family, genus, species], parents);
    expect(out.kept.map((k) => k.row.qid)).toEqual(['Q12']);
    const reasons = Object.fromEntries(out.dropped.map((d) => [d.qid, d.reason]));
    expect(reasons).toEqual({
      Q10: 'group named like its only species',
      Q11: 'group named like its only species',
    });
  });

  it('never folds a big group into one species Wikidata labels with its name', () => {
    // Its articles sit on a common-name item, so the taxon has fewer sitelinks.
    const snakes = kept('Q20', 'other', 'Snake', { scientific: 'Serpentes', sitelinks: 8 });
    const one = kept('Q21', 'species', 'Snake', {
      scientific: 'Etheridgeum pulchrum',
      sitelinks: 11,
      aliases: ['Sumatran Burrowing Snake', 'Etheridgeum pulchrum'],
    });
    const other = kept('Q22', 'species', 'Corn snake', { sitelinks: 80 });
    const parents = new Map([
      ['Q21', ['Q20']],
      ['Q22', ['Q20']],
    ]);
    const out = uniqueNames([snakes, one, other], parents);
    expect(out.dropped).toEqual([]);
    expect(displays(out.kept)).toEqual({
      Q20: 'Snake',
      Q21: 'Sumatran Burrowing Snake',
      Q22: 'Corn snake',
    });
  });

  it('gives an unrelated group of the same name its scientific name too', () => {
    const bird = kept('Q20', 'genus', 'Darter', { scientific: 'Anhinga', sitelinks: 60 });
    const fish = kept('Q21', 'genus', 'Darter', { scientific: 'Etheostoma', sitelinks: 10 });
    expect(displays(uniqueNames([bird, fish], new Map()).kept)).toEqual({
      Q20: 'Darter',
      Q21: 'Darter (Etheostoma)',
    });
  });

  it("never lets a species alias be a group's name, or any alias another record's name", () => {
    const group = kept('Q30', 'genus', 'African elephant', { aliases: ['Loxodonta'] });
    const bush = kept('Q31', 'species', 'African bush elephant', {
      aliases: ['African Elephant', 'Loxodonta', 'Loxodonta africana', 'Savanna elephant'],
    });
    const out = uniqueNames([group, bush], new Map());
    const aliases = out.kept.find((k) => k.row.qid === 'Q31')!.naming.aliases;
    expect(aliases).toEqual(['Loxodonta africana', 'Savanna elephant']);
  });
});
