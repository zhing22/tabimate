// The day editor's compiler (dev server only, v3 Step 8): the compile modules,
// loaded through Vite so "@/" imports resolve, and the database, loaded once
// and again whenever its files change (npm run db:build, db:traits, a
// curated.json edit), so previews and compiles never use a stale database.
import { statSync } from 'node:fs';
import type { ViteDevServer } from 'vite';
import { DB_PATHS } from '../../src/config/db.ts';
import type * as CompileModule from '../days/compileDates.ts';
import type * as EncountersModule from '../encounters/dayDraft.ts';
import type * as FilesModule from '../days/files.ts';
import type * as PreviewModule from '../days/preview.ts';
import type * as SourcesModule from '../days/sources.ts';

export interface DaysContext {
  readonly compile: typeof CompileModule;
  readonly files: typeof FilesModule;
  readonly preview: typeof PreviewModule;
  readonly sources: typeof SourcesModule;
  readonly encounters: typeof EncountersModule;
  readonly db: CompileModule.CompileContext;
}

/** The files the database is built from: a change to any means load it again. */
export const DB_FILES = [DB_PATHS.taxa, DB_PATHS.traits, DB_PATHS.curated] as const;

/** The files' change times together; a different stamp is a different database. */
export const databaseStamp = (files: readonly string[] = DB_FILES): string =>
  files.map((f) => statSync(f, { throwIfNoEntry: false })?.mtimeMs ?? 0).join('/');

let loaded: { stamp: string; db: Promise<CompileModule.CompileContext> } | null = null;

export async function compileContext(server: ViteDevServer): Promise<DaysContext> {
  const load = <T>(path: string) => server.ssrLoadModule(path) as Promise<T>;
  const compile = await load<typeof CompileModule>('/scripts/days/compileDates.ts');
  const stamp = databaseStamp();
  if (loaded?.stamp !== stamp) {
    if (loaded) server.config.logger.info('[day editor] the database changed: loading it again');
    loaded = { stamp, db: Promise.resolve(compile.loadCompileContext()) };
  }
  return {
    compile,
    files: await load<typeof FilesModule>('/scripts/days/files.ts'),
    preview: await load<typeof PreviewModule>('/scripts/days/preview.ts'),
    sources: await load<typeof SourcesModule>('/scripts/days/sources.ts'),
    encounters: await load<typeof EncountersModule>('/scripts/encounters/dayDraft.ts'),
    db: await loaded.db,
  };
}
