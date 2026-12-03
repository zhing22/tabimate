// Checks the build's JavaScript (and the sprite atlases) against the budget (config/performance.ts) and
// prints every chunk, gzipped: the entry chunk, the initial JS (what a first
// visit runs before the start screen) and what loads later. Fails the run
// (npm run build, npm run check) when the entry or the initial JS is over.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { ATLAS } from '../src/config/data.ts';
import { BUNDLE_BUDGET } from '../src/config/performance.ts';
import {
  atlasProblems,
  budgetProblems,
  classifyChunks,
  kitProblem,
  namesProblem,
  type ViteManifest,
} from './lib/bundleBudget.ts';

const DIST = 'dist';
const manifestFile = join(DIST, '.vite', 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8')) as ViteManifest;
const kinds = classifyChunks(manifest, BUNDLE_BUDGET.eagerChunks);
const gzipKb = (file: string) => gzipSync(readFileSync(join(DIST, file))).length / 1024;
const rows = [...kinds]
  .map(([file, kind]) => ({ file, kind, kb: gzipKb(file) }))
  .sort((a, b) => a.kind.localeCompare(b.kind) || b.kb - a.kb);

const sum = (kind: string) => rows.filter((r) => r.kind === kind).reduce((s, r) => s + r.kb, 0);
const entryKb = sum('entry');
const initialKb = entryKb + sum('initial');
const kb = (n: number) => n.toFixed(1).padStart(7);

console.log('  gzip KB  kind     chunk');
for (const row of rows) console.log(`  ${kb(row.kb)}  ${row.kind.padEnd(7)}  ${row.file}`);
console.log(`  ${kb(entryKb)}  entry chunk (budget ${BUNDLE_BUDGET.entryKb})`);
console.log(`  ${kb(initialKb)}  initial JS (budget ${BUNDLE_BUDGET.initialKb})`);
console.log(`  ${kb(sum('lazy'))}  loaded on demand`);

// The loading kit is inlined into index.html as it is (a data URI): its raw size counts.
const kitBytes = readFileSync(join(DIST, 'assets', 'loading-kit.png')).length;
console.log(
  `  ${kb(kitBytes / 1024)}  loading kit PNG, raw (budget ${BUNDLE_BUDGET.loadingKitKb})`,
);

// One name-prefix file is fetched after a wrong guess (v3 Step 7): the largest counts.
const namesDir = join(DIST, 'data', 'names');
const largestName = existsSync(namesDir)
  ? readdirSync(namesDir)
      .map((file) => ({ file, gzipBytes: gzipSync(readFileSync(join(namesDir, file))).length }))
      .reduce<{ file: string; gzipBytes: number } | null>(
        (big, f) => (big && big.gzipBytes >= f.gzipBytes ? big : f),
        null,
      )
  : null;
if (largestName) {
  console.log(
    `  ${kb(largestName.gzipBytes / 1024)}  largest name file, ${largestName.file} (budget ${BUNDLE_BUDGET.namesShardKb})`,
  );
}

// The sprite atlases (v3 Step 10): how many requests all the art takes, and its weight.
const atlasDir = join(DIST, ATLAS.dir);
const atlasBytes = readdirSync(atlasDir)
  .filter((file) => file.endsWith('.png'))
  .map((file) => readFileSync(join(atlasDir, file)).length);
const artKb = atlasBytes.reduce((sum, b) => sum + b, 0) / 1024;
console.log(
  `  ${kb(artKb)}  sprite art in ${atlasBytes.length} atlas(es), raw (budget ${BUNDLE_BUDGET.artKb} KB, ${BUNDLE_BUDGET.atlasCount} atlases)`,
);

const kit = kitProblem(kitBytes, BUNDLE_BUDGET.loadingKitKb);
const names = namesProblem(largestName, BUNDLE_BUDGET.namesShardKb);
const problems = [
  ...budgetProblems(entryKb, initialKb, BUNDLE_BUDGET),
  ...(kit ? [kit] : []),
  ...(names ? [names] : []),
  ...atlasProblems(atlasBytes, BUNDLE_BUDGET),
];
if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  console.error('Load more lazily rather than raising the budget.');
  process.exit(1);
}
console.log('Within budget.');
