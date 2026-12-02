// Source: EltonTraits 1.0 (Wilman et al. 2014, Ecology 95:2027; no copyright
// restrictions, citation requested), diet and activity for the world's birds
// and mammals, read from its tab-separated files in db/sources/EltonTraits/.
// Each diet column is the estimated share of that food (0 to 100). Matched to
// our species by scientific name. Pure: text in, traits by name out.
import { DB_TRAITS } from '../../../src/config/dbTraits.ts';
import type { Diet } from '../../../src/config/traits.ts';
import type { AnimalTraits } from '../../../src/core/types.ts';
import { nameKey } from '../names.ts';

/** One species' row, as the shares and flags we read. */
export interface EltonRow {
  readonly scientific: string;
  readonly shares: Readonly<Record<string, number>>;
  readonly nocturnal: boolean | undefined;
}

/** Our diets, each from the EltonTraits columns that add up to it. */
const DIET_COLUMNS: readonly (readonly [Diet, readonly string[]])[] = [
  ['insectivore', ['Diet-Inv']],
  ['carnivore', ['Diet-Vend', 'Diet-Vect', 'Diet-Vunk']],
  ['piscivore', ['Diet-Vfish']],
  ['scavenger', ['Diet-Scav']],
  ['frugivore', ['Diet-Fruit']],
  ['nectarivore', ['Diet-Nect']],
  ['herbivore', ['Diet-Seed', 'Diet-PlantO']],
];
const ANIMAL_FOOD = ['Diet-Inv', 'Diet-Vend', 'Diet-Vect', 'Diet-Vfish', 'Diet-Vunk', 'Diet-Scav'];
const PLANT_FOOD = ['Diet-Fruit', 'Diet-Nect', 'Diet-Seed', 'Diet-PlantO'];

/** Mammals have three activity flags; birds one (Nocturnal). Either can be missing. */
function nocturnalOf(cells: Readonly<Record<string, string>>): boolean | undefined {
  if (cells['Nocturnal'] !== undefined && cells['Nocturnal'] !== '')
    return cells['Nocturnal'] === '1';
  const night = cells['Activity-Nocturnal'];
  const day = cells['Activity-Diurnal'];
  if (night === '1' && day === '0') return true;
  if (day === '1' && night === '0') return false;
  return undefined;
}

/** The rows of one EltonTraits file; blank rows and rows without diet data are skipped. */
export function parseElton(text: string): EltonRow[] {
  const [header, ...lines] = text.split(/\r?\n/);
  const names = (header ?? '').split('\t');
  const columns = [...ANIMAL_FOOD, ...PLANT_FOOD];
  return lines.flatMap((line) => {
    const values = line.split('\t');
    const cells = Object.fromEntries(names.map((n, i) => [n, (values[i] ?? '').trim()]));
    const scientific = cells['Scientific'] ?? '';
    const shares = Object.fromEntries(columns.map((c) => [c, Number(cells[c])]));
    if (scientific === '' || columns.some((c) => cells[c] === '' || !Number.isFinite(shares[c])))
      return [];
    return [{ scientific, shares, nocturnal: nocturnalOf(cells) }];
  });
}

const sum = (shares: Readonly<Record<string, number>>, columns: readonly string[]) =>
  columns.reduce((t, c) => t + (shares[c] ?? 0), 0);

/**
 * Our diets from the shares, conservatively: each diet that is at least
 * DB_TRAITS.dietMainShare of the food, plus omnivore when animal and plant food
 * are both at least omnivoreShare. A spread diet with neither gives none.
 */
export function dietOf(shares: Readonly<Record<string, number>>): Diet[] {
  const main = DIET_COLUMNS.filter(([, cols]) => sum(shares, cols) >= DB_TRAITS.dietMainShare).map(
    ([diet]) => diet,
  );
  const mixed =
    sum(shares, ANIMAL_FOOD) >= DB_TRAITS.omnivoreShare &&
    sum(shares, PLANT_FOOD) >= DB_TRAITS.omnivoreShare;
  return mixed ? [...main, 'omnivore'] : main;
}

/** Traits by nameKey(scientific name), from the rows of both files. */
export function eltonTraits(rows: readonly EltonRow[]): Map<string, AnimalTraits> {
  const out = new Map<string, AnimalTraits>();
  for (const row of rows) {
    const diet = dietOf(row.shares);
    const traits: AnimalTraits = {
      ...(diet.length > 0 ? { diet } : {}),
      ...(row.nocturnal === undefined ? {} : { nocturnal: row.nocturnal }),
    };
    if (Object.keys(traits).length > 0) out.set(nameKey(row.scientific), traits);
  }
  return out;
}
