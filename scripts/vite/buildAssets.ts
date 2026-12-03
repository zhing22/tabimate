// Build only (v3 Step 3), after Vite has copied public/ into dist/:
// 1. The sprite sheets are packed into content-hashed atlases with one index
//    (v3 Step 10, spriteAtlas.ts), and the per-sheet copies go, so browsers
//    and the service worker can keep the atlases forever (public/_headers).
// 2. The data files that must come from one build (config/data.ts) are
//    wrapped as { dataVersion, data } with one version for the set; the
//    loader refuses a mix (data/jsonLoader.ts).
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { VERSIONED_DATA_FILES } from '../../src/config/data.ts';
import { setVersion, wrapVersioned } from '../lib/buildAssets.ts';
import { writeAtlases } from './spriteAtlas.ts';

async function versionDataSet(outDir: string): Promise<string> {
  const texts = await Promise.all(
    VERSIONED_DATA_FILES.map((file) => readFile(join(outDir, file), 'utf8')),
  );
  const version = setVersion(texts);
  await Promise.all(
    VERSIONED_DATA_FILES.map((file, i) =>
      writeFile(join(outDir, file), JSON.stringify(wrapVersioned(version, JSON.parse(texts[i]!)))),
    ),
  );
  return version;
}

export function buildAssets(): Plugin {
  let outDir = 'dist';
  return {
    name: 'tabimate-build-assets',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    // Sequential, before the service worker is generated (closeBundle).
    writeBundle: {
      sequential: true,
      order: 'pre',
      async handler() {
        // The atlas index is one of the versioned files: written first.
        const atlases = await writeAtlases(outDir);
        const version = await versionDataSet(outDir);
        this.info(`${atlases.atlases.length} sprite atlases; data set version ${version}`);
      },
    },
  };
}
