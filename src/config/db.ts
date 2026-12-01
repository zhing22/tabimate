// The offline animal database (v3 Step 4, scripts/db/, npm run db:build).
// Build-time settings only: nothing here ships to players.
import type { AnimalClass } from './traits';

/** Where the build writes and caches (relative to the repo root). */
export const DB_PATHS = {
  dir: 'db',
  cache: 'db/cache',
  taxa: 'db/taxa.jsonl.gz',
  curated: 'db/curated.json',
  ambiguous: 'db/ambiguous.json',
  report: 'db/report.md',
  animals: 'public/data/animals.json',
  // v3 Step 5: traits by inheritance (npm run db:traits).
  traitRules: 'db/trait-rules.json',
  traits: 'db/traits.jsonl.gz',
  traitReport: 'db/trait-report.md',
  colourBatches: 'db/colour-batches',
  // v3 Step 6: prompt rules, day sources and what they compile to (npm run puzzles:compile).
  prompts: 'db/prompts',
  daySources: 'puzzles-src',
  days: 'public/data/days',
  shards: 'public/data/animals',
  // v3 Step 7: every database name, by its first letters ("is an animal, but not one that fits").
  names: 'public/data/names',
  palettes: 'public/data/palettes.json',
  released: 'scripts/released-puzzles.json',
  elton: {
    mammals: 'db/sources/EltonTraits/MamFuncDat.txt',
    birds: 'db/sources/EltonTraits/BirdFuncDat.txt',
  },
} as const;

export interface DbRoot {
  readonly qid: string;
  readonly name: string;
  /** Our class trait, where the root maps onto one (config/traits.ts). */
  readonly class?: AnimalClass;
}

/**
 * The taxa the build lists orders under. Order matters: an order found under
 * two roots (Wikidata nests Aves in Reptilia, tetrapods in Sarcopterygii)
 * belongs to the first, so specific roots come before the ones that hold them.
 */
export const DB_ROOTS: readonly DbRoot[] = [
  { qid: 'Q7377', name: 'Mammalia', class: 'mammal' },
  { qid: 'Q5113', name: 'Aves', class: 'bird' },
  { qid: 'Q10811', name: 'Reptilia', class: 'reptile' },
  { qid: 'Q10908', name: 'Amphibia', class: 'amphibian' },
  { qid: 'Q127282', name: 'Actinopterygii', class: 'fish' },
  { qid: 'Q25371', name: 'Chondrichthyes', class: 'fish' },
  { qid: 'Q2637499', name: 'Actinistia', class: 'fish' },
  { qid: 'Q168422', name: 'Dipnoi', class: 'fish' },
  { qid: 'Q15100334', name: 'Myxini', class: 'fish' },
  { qid: 'Q188549', name: 'Hyperoartia', class: 'fish' },
  { qid: 'Q1390', name: 'Insecta', class: 'insect' },
  { qid: 'Q1358', name: 'Arachnida', class: 'arachnid' },
  { qid: 'Q182978', name: 'Malacostraca', class: 'crustacean' },
  { qid: 'Q188360', name: 'Branchiopoda', class: 'crustacean' },
  { qid: 'Q150628', name: 'Thecostraca', class: 'crustacean' },
  { qid: 'Q189973', name: 'Copepoda', class: 'crustacean' },
  { qid: 'Q276412', name: 'Ostracoda', class: 'crustacean' },
  { qid: 'Q19105', name: 'Merostomata' },
  { qid: 'Q43447', name: 'Chilopoda' },
  { qid: 'Q167367', name: 'Diplopoda' },
  { qid: 'Q25326', name: 'Mollusca', class: 'mollusc' },
  { qid: 'Q25441', name: 'Cnidaria' },
  { qid: 'Q44631', name: 'Echinodermata' },
  { qid: 'Q18960', name: 'Porifera' },
  { qid: 'Q25522', name: 'Annelida' },
  { qid: 'Q102778', name: 'Ctenophora' },
  { qid: 'Q124900', name: 'Platyhelminthes' },
  { qid: 'Q165118', name: 'Tunicata' },
  { qid: 'Q123252', name: 'Cephalochordata' },
  { qid: 'Q178272', name: 'Brachiopoda' },
  { qid: 'Q5191', name: 'Onychophora' },
  { qid: 'Q5194', name: 'Tardigrada' },
  { qid: 'Q5185', name: 'Nematoda' },
];

/** Wikidata rank items (P105). */
export const RANKS = {
  species: 'Q7432',
  genus: 'Q34740',
  family: 'Q35409',
  order: 'Q36602',
} as const;
/**
 * A record's rank: these four, a root (DB_ROOTS), or 'other' for any other named
 * higher taxon (suborder, superfamily, subfamily, an unranked clade...): every
 * higher taxon with a common name is a group (Serpentes is "Snake", Selachimorpha
 * "Shark").
 */
export type Rank = keyof typeof RANKS | 'root' | 'other';

/** Ranks below species: never fetched, not even as links in the tree. */
export const BELOW_SPECIES = ['Q68947', 'Q767728', 'Q279749'] as const;

/**
 * IUCN status items (P141) to their codes. Wikidata's endangered status is
 * Q96377276 (Q11394 is "endangered species", the general idea). A status not
 * listed here is stored as nothing and listed in db/report.md.
 */
export const IUCN: Readonly<Record<string, string>> = {
  Q211005: 'LC',
  Q719675: 'NT',
  Q278113: 'VU',
  Q96377276: 'EN',
  Q11394: 'EN',
  Q219127: 'CR',
  Q239509: 'EW',
  Q237350: 'EX',
  Q3245245: 'DD',
};

/** Markers that make a taxon extinct: an IUCN status (P141) or a kind of item (P31). */
export const EXTINCT_MARKERS = {
  statuses: ['Q237350'],
  types: ['Q23038290', 'Q98961713'],
} as const;

/** Ranks a species hangs off (genus, subgenus): the parents the titled-species pass asks under. */
export const SPECIES_PARENT_RANKS: readonly string[] = ['Q34740', 'Q3238261'];

export const DB_FETCH = {
  sparql: 'https://query.wikidata.org/sparql',
  /** Minimum gap between SPARQL requests. */
  intervalMs: 1000,
  /** Taxa whose children one query asks for, walking down a subtree too big for one query. */
  levelBatch: 100,
  /** Levels the walk goes down at most (order to species is rarely more than 12). */
  maxLevels: 30,
  /** QIDs per VALUES list in the small lookups (scientific names of old ids). */
  lookupBatch: 200,
  /** Parents per query in the pass for species named only by their Wikipedia title (titledSpecies.ts). */
  titleBatch: 1000,
} as const;

/**
 * An English label that differs from the scientific name counts as a common
 * name too: many well-known species have a label ("Siberian weasel") but no
 * P1843. Set false to keep only taxa with a P1843 name.
 */
export const LABEL_COUNTS_AS_COMMON_NAME = true;

/**
 * Whether the English Wikipedia article's title (its qualifier stripped) counts
 * as a common name when it differs from the scientific name. Wikipedia titles
 * taxa by their common name, and many higher taxa have no P1843 and only the
 * scientific name as their label (Strigiformes is "Owl", Cervidae "Deer").
 * Species without any other English name were already left out by the query.
 */
export const WIKI_TITLE_COUNTS_AS_COMMON_NAME = true;

export const PAGEVIEWS = {
  api: 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user',
  /** How many of the most-linked taxa get pageviews. */
  top: 20_000,
  months: 12,
  parallel: 10,
} as const;

/** Report sizes: lists longer than this show the first entries and a count. */
export const REPORT_LIST_MAX = 200;

/** Settings for npm run db:traits and npm run db:colour-batches (v3 Step 5). */
export const DB_TRAITS = {
  /** Wikidata continent items (P30, or the place itself) to config/traits.ts CONTINENTS. */
  continents: {
    Q15: 'africa',
    Q48: 'asia',
    Q46: 'europe',
    Q49: 'north-america',
    Q18: 'south-america',
    Q538: 'oceania',
    Q3960: 'oceania',
    Q55643: 'oceania',
    Q51: 'antarctica',
  },
  /** Species per Wikidata range query. */
  rangeBatch: 200,
  /** EltonTraits: a diet category at or above this share (of 100) is the animal's diet. */
  dietMainShare: 50,
  /** Both animal and plant food at or above this share: omnivore. */
  omnivoreShare: 30,
  /** Colour drafting: the top this many species by popularity, in batches of batchSize. */
  colourTop: 5000,
  colourBatchSize: 200,
  /** Sentences of each species' Wikipedia summary in a colour batch. */
  summarySentences: 3,
  /** Wikipedia intro extracts per request (the API allows 20 with exintro). */
  summariesPerRequest: 20,
  /** Popularity bands for the coverage report: the top N by popularity, then the rest. */
  bands: [1000, 5000, 20000],
  /**
   * GBIF occurrence counts per continent (gbif.ts). Only wild records count (no
   * living specimens: zoos, pets; no fossils), and a continent counts only with
   * at least minRecords records and minShare of the species' records, so strays
   * and misidentified sightings never add one.
   */
  gbif: {
    api: 'https://api.gbif.org/v1/occurrence/search',
    /**
     * Field observations first. Museum specimens and samples can be of captive
     * animals filed where the museum is (4,441 Asian elephant records from one US
     * collection), so they count only for a species with fewer than
     * specimensBelow observations (rarely seen insects, extinct animals).
     */
    observations: ['HUMAN_OBSERVATION', 'OBSERVATION', 'MACHINE_OBSERVATION'],
    specimens: ['PRESERVED_SPECIMEN', 'MATERIAL_SAMPLE', 'OCCURRENCE'],
    specimensBelow: 50,
    minRecords: 10,
    minShare: 0.05,
    /**
     * Or this many records, whatever the share: observers crowd Europe and North
     * America, so a real range elsewhere can be a small share (the barn swallow's
     * African winter range is 528,000 records, 3% of its total). No stray or zoo
     * makes this many wild, georeferenced records.
     */
    minAbsolute: 1000,
    /** GBIF's standard quality filters: coordinates, and no geospatial issue. */
    quality: { has_coordinate: 'true', has_geospatial_issue: 'false' },
    /**
     * Requests in flight at once, and the least gap between starting two. GBIF
     * takes 1.5 to 2 s an answer, so one at a time runs at 2,000 species an hour;
     * 4 and even 2 at a time got HTTP 429 (too many requests) within minutes.
     */
    parallel: 1,
    intervalMs: 200,
    /** After a 429, try again this many times, waiting retryMs, doubling each time. */
    retries: 6,
    retryMs: 30_000,
    /**
     * Only the most popular species are asked about (comparePopularity); the
     * rest keep Wikidata's ranges. 30,000 covers every animal a prompt is likely
     * to need, in hours instead of a day and a half.
     */
    topSpecies: 30_000,
    /** Species per Wikidata query for their GBIF taxon keys (P846). */
    keyBatch: 250,
    continents: {
      AFRICA: 'africa',
      ASIA: 'asia',
      EUROPE: 'europe',
      NORTH_AMERICA: 'north-america',
      SOUTH_AMERICA: 'south-america',
      OCEANIA: 'oceania',
      ANTARCTICA: 'antarctica',
    },
  },
} as const;

/**
 * Taxa left out of the database with everything below them. Humans (and the
 * extinct ones, labelled "Caveman", "Dali Man"...) make awkward answers in an
 * animal game.
 */
export const DB_EXCLUDE: readonly { readonly qid: string; readonly scientific: string }[] = [
  { qid: 'Q171283', scientific: 'Homo' },
];

/**
 * The display-name check (scripts/db/nameCheck.ts, db/report.md): first words
 * that make a display look like a person's name or nickname ("Don Hugo").
 * Possessives ("Steller's sea eagle") never count.
 */
export const PERSON_NAMES = [
  'bob',
  'bill',
  'charlie',
  'david',
  'don',
  'george',
  'hugo',
  'james',
  'jane',
  'jenny',
  'john',
  'jose',
  'juan',
  'maria',
  'mary',
  'michael',
  'mr',
  'mrs',
  'miss',
  'paul',
  'peter',
  'sir',
  'uncle',
  'aunt',
] as const;
/** Words that make a display a nickname rather than an animal's name. */
export const NICKNAME_WORDS = [
  'man',
  'woman',
  'men',
  'guy',
  'boy',
  'girl',
  'caveman',
  'mister',
] as const;
/** A display at least this similar to the Wikipedia title (0..1, by letters) counts as close. */
export const TITLE_SIMILARITY = 0.75;
