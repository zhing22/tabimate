// validate-data's sprite checks: every sheet the manifest lists exists and
// parses, and all of them pack into the atlases the game loads (v3 Step 10).
import { existsSync, readFileSync } from 'node:fs';
import { parseAsepriteSheet } from '../../src/scene/sprites/sheet.ts';
import { buildAtlases } from './atlas/build.ts';

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Problems with the sprite sheets in `dir`; none when every sheet is fine and packs. */
export async function spriteProblems(dir: string): Promise<string[]> {
  let names: string[];
  try {
    names = JSON.parse(readFileSync(`${dir}/manifest.json`, 'utf8')) as string[];
  } catch (error) {
    return [`sprite manifest: ${message(error)}`];
  }
  const problems = names.flatMap((name) => {
    try {
      if (!existsSync(`${dir}/${name}.png`)) throw new Error(`${name}.png is missing`);
      parseAsepriteSheet(JSON.parse(readFileSync(`${dir}/${name}.json`, 'utf8')));
      return [];
    } catch (error) {
      return [`sprite sheet ${name}: ${message(error)}`];
    }
  });
  if (problems.length > 0) return problems; // packing would only fail on the same sheets
  return buildAtlases(dir).then(
    () => [],
    (error: unknown) => [`sprite atlases: ${message(error)}`],
  );
}
