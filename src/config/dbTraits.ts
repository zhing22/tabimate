// The animal database's trait settings (v3 Step 5, npm run db:traits and
// npm run db:colour-batches; scripts/db/traits/). Build-time only, like config/db.ts.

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
