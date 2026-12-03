// The committed archetype map (db/archetypes.json) against the sheets and
// palettes that exist: every animal's last resorts (its class sheet, then
// 'animal') must have a sheet and a hand-set animal to borrow a palette from.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLASS_ART, DEFAULT_ART } from '../../src/config/animalArt';
import { DB_PATHS } from '../../src/config/db';
import { readArchetypes } from './files';

const manifest = new Set(JSON.parse(readFileSync(DB_PATHS.spriteManifest, 'utf8')) as string[]);
const curated = JSON.parse(readFileSync(DB_PATHS.curated, 'utf8')) as Record<
  string,
  { archetype?: string; palette?: string }
>;

describe('db/archetypes.json', () => {
  it('reads, naming only sheets and palettes that exist', () => {
    expect(readArchetypes().taxa.size).toBeGreaterThan(0);
  });

  it('leaves no animal without a sheet or a palette: every last-resort sheet has both', () => {
    const fallbacks = [...Object.values(CLASS_ART), DEFAULT_ART].map((a) => a.archetype);
    const file = readArchetypes();
    const withPalette = new Set(
      Object.values(curated)
        .filter((e) => e.archetype && e.palette)
        .map((e) => e.archetype),
    );
    for (const sheet of [...fallbacks, ...file.taxa.values()]) {
      expect(manifest.has(sheet), sheet).toBe(true);
      expect(withPalette.has(sheet) || file.palettes.has(sheet), sheet).toBe(true);
    }
  });
});
