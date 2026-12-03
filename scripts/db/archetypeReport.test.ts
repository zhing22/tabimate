import { describe, expect, it } from 'vitest';
import { archetypeReport, unmappedTaxa, type ReportTaxon } from './archetypeReport';

const diptera: ReportTaxon = { scientific: 'Diptera', display: 'Fly', rank: 'order' };
const culicidae: ReportTaxon = { scientific: 'Culicidae', display: 'Mosquito', rank: 'family' };
const insecta: ReportTaxon = { scientific: 'Insecta', display: 'Insect', rank: 'root' };
const ancestors: Record<string, ReportTaxon[]> = {
  mosquito: [culicidae, diptera, insecta],
  housefly: [diptera, insecta],
  monarch: [insecta],
};
const animals = [
  { id: 'mosquito', archetype: 'insect', palette: 'bee' },
  { id: 'housefly', archetype: 'insect' },
  { id: 'monarch', archetype: 'butterfly', palette: 'monarch' },
];
const of = (id: string) => ancestors[id] ?? [];

describe('the archetype report', () => {
  it('lists orders and families above animals left on a class sheet, most first', () => {
    expect(unmappedTaxa(animals, of).map(([t, n]) => [t.scientific, n, t.sheet])).toEqual([
      ['Diptera', 2, 'insect'],
      ['Culicidae', 1, 'insect'],
    ]);
  });

  it('counts animals per archetype and those without a palette', () => {
    const md = archetypeReport(animals, of, 50);
    expect(md).toContain('3 database animals');
    expect(md).toContain('2 by a whole-class sheet, 1 without a palette');
    expect(md).toContain('| insect (class) | 2 |');
    expect(md).toContain('| Diptera (Fly) | order | 2 | insect |');
  });
});
