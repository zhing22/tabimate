import { describe, expect, it } from 'vitest';
import { chooseNames, commonNames, findAmbiguous, keptByLabelOnly } from './names';

const row = (extra: Partial<Parameters<typeof chooseNames>[0]> = {}) => ({
  qid: 'Q1',
  label: "Rüppell's fox",
  commonNames: ['Sand Fox', "Rüppell's Fox", 'Rüppell’s Fox'],
  scientific: 'Vulpes rueppellii',
  enwiki: "Rüppell's fox",
  ...extra,
});
const none = { ambiguous: new Map<string, string | null>() };

describe('commonNames', () => {
  it('puts the label first and lists each name once', () => {
    expect(commonNames(row())).toEqual(["Rüppell's fox", 'Sand Fox']);
  });

  it('never counts the scientific name, and counts the label only if allowed or listed', () => {
    const bare = { commonNames: [], enwiki: null };
    const only = { label: false, title: false };
    expect(commonNames(row({ ...bare, label: 'Vulpes rueppellii' }))).toEqual([]);
    expect(commonNames(row({ ...bare, label: 'Siberian weasel' }), only)).toEqual([]);
    expect(
      commonNames(row({ ...bare, label: 'Siberian weasel' }), { ...only, label: true }),
    ).toEqual(['Siberian weasel']);
    expect(keptByLabelOnly(row({ ...bare, label: 'Siberian weasel' }))).toBe(true);
  });

  it('counts the Wikipedia title, its qualifier stripped, when it is not the scientific name', () => {
    const owl = { label: 'Strigiformes', scientific: 'Strigiformes', commonNames: [] };
    expect(commonNames(row({ ...owl, enwiki: 'Owl' }))).toEqual(['Owl']);
    expect(
      commonNames(row({ ...owl, label: 'Gruidae', scientific: 'Gruidae', enwiki: 'Crane (bird)' })),
    ).toEqual(['Crane']);
    expect(commonNames(row({ ...owl, enwiki: 'Strigiformes' }))).toEqual([]);
    expect(commonNames(row({ ...owl, enwiki: 'Owl' }), { label: true, title: false })).toEqual([]);
    expect(keptByLabelOnly(row({ ...owl, enwiki: 'Owl' }))).toBe(true);
  });
});

describe('chooseNames', () => {
  it('shows the name matching the Wikipedia title; the rest and the scientific name are aliases', () => {
    expect(chooseNames(row({ label: 'sand fox', enwiki: "Rüppell's fox (canid)" }), none)).toEqual({
      display: "Rüppell's fox",
      aliases: ['sand fox', 'Vulpes rueppellii'],
      displayAmbiguous: false,
    });
  });

  it('keeps ambiguous names out of the aliases and the display', () => {
    const rules = { ambiguous: new Map([['sand fox', null]]) };
    expect(chooseNames(row({ enwiki: null, label: 'sand fox' }), rules)).toMatchObject({
      display: "Rüppell's Fox",
      aliases: ['Vulpes rueppellii'],
    });
  });

  it('lets the species a person picked keep an ambiguous name', () => {
    const rules = { ambiguous: new Map([['sand fox', 'Q1']]) };
    expect(chooseNames(row(), rules)?.aliases).toContain('Sand Fox');
  });

  it('falls back to an ambiguous display when every name is shared, and says so', () => {
    const rules = { ambiguous: new Map([['robin', null]]) };
    expect(
      chooseNames(row({ label: 'robin', commonNames: [], enwiki: null }), rules),
    ).toMatchObject({
      display: 'Robin',
      displayAmbiguous: true,
    });
  });

  it('returns null without a common name', () => {
    expect(chooseNames(row({ label: null, commonNames: [], enwiki: null }), none)).toBeNull();
  });
});

describe('findAmbiguous', () => {
  it('finds names two or more species share, however they are written', () => {
    const a = row({ qid: 'Q1', label: 'Robin', commonNames: [], enwiki: null });
    const b = row({ qid: 'Q2', label: null, commonNames: ['robins'], enwiki: null });
    const c = row({ qid: 'Q3', label: 'Wren', commonNames: [], enwiki: null });
    expect([...findAmbiguous([a, b, c])]).toEqual([['robin', ['Q1', 'Q2']]]);
  });
});
