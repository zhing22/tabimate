// Sprite atlases in the dev server and the build (v3 Step 10;
// scripts/lib/atlas/build.ts packs them):
// - dev: /assets/atlas/index.json and its atlases, packed in memory from
//   public/assets/sprites/ on first ask and again after a sheet changes;
// - build: content-hashed atlases and the index in dist/assets/atlas/, and the
//   per-sheet copies Vite made of public/assets/sprites/ removed: the game
//   only ever loads the atlases.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { ATLAS } from '../../src/config/data.ts';
import { atlasIndex, buildAtlases, SPRITE_SOURCES, type BuiltAtlases } from '../lib/atlas/build.ts';
import { contentHash, hashedName } from '../lib/buildAssets.ts';

/** Writes the atlases into a build, hashed, and removes the source sheets' copies. */
export async function writeAtlases(outDir: string): Promise<BuiltAtlases> {
  const built = await buildAtlases();
  const dir = join(outDir, ATLAS.dir);
  await mkdir(dir, { recursive: true });
  const files = new Map<string, string>();
  for (const atlas of built.atlases) {
    const name = hashedName(atlas.name, contentHash(atlas.png));
    files.set(atlas.name, `${ATLAS.dir}/${name}`);
    await writeFile(join(dir, name), atlas.png);
  }
  const index = atlasIndex(built, (a) => files.get(a.name)!);
  await writeFile(join(outDir, ATLAS.index), JSON.stringify(index));
  await rm(join(outDir, SPRITE_SOURCES.replace(/^public\//, '')), { recursive: true, force: true });
  return built;
}

/** Answers one request under /assets/atlas/: the index, an atlas, or not ours (next). */
function serveAtlas(atlases: BuiltAtlases, file: string, res: ServerResponse, next: () => void) {
  if (ATLAS.dir + '/' + file === ATLAS.index) {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(atlasIndex(atlases, (a) => ATLAS.dir + '/' + a.name)));
    return;
  }
  const atlas = atlases.atlases.find((a) => a.name === file);
  if (!atlas) return next();
  res.setHeader('Content-Type', 'image/png');
  res.end(atlas.png);
}

/** The dev server's atlases: packed on first ask, and again after a sheet changes. */
export function spriteAtlasDev(): Plugin {
  let built: Promise<BuiltAtlases> | null = null;
  const current = () => (built ??= buildAtlases());
  return {
    name: 'tabimate-sprite-atlas-dev',
    apply: 'serve',
    configureServer(server) {
      server.watcher.on('all', (_event, path) => {
        if (path.replace(/\\/g, '/').includes(SPRITE_SOURCES)) built = null;
      });
      server.middlewares.use('/' + ATLAS.dir + '/', (req, res, next) => {
        const file = (req.url ?? '').split('?')[0]!.replace(/^\//, '');
        current().then(
          (atlases) => serveAtlas(atlases, file, res, next),
          (error: unknown) => {
            res.statusCode = 500;
            res.end('Sprite atlases could not be packed: ' + String(error));
          },
        );
      });
    },
  };
}
