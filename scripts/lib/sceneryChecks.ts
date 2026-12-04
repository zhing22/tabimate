// validate-data's scenery art check (v3 Step 11): every PNG the scenery
// manifest lists exists, so the game never asks for art that isn't there.
// (Whether each is the right size is checked as the game paints it.)
import { existsSync, readFileSync } from 'node:fs';

export function sceneryArtProblems(dir: string): string[] {
  let paths: unknown;
  try {
    paths = JSON.parse(readFileSync(`${dir}/manifest.json`, 'utf8'));
  } catch (error) {
    return [`scenery manifest: ${error instanceof Error ? error.message : String(error)}`];
  }
  if (!Array.isArray(paths) || !paths.every((p) => typeof p === 'string')) {
    return ['scenery manifest: must be a list of art paths'];
  }
  return paths
    .filter((p) => !existsSync(`${dir}/${p}.png`))
    .map((p) => `scenery art ${p}: ${p}.png is missing`);
}
