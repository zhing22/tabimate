// Real scenery art (v3 Step 11, config/scenery.ts SCENERY_ART): the manifest
// of PNGs that exist, each loaded once; the scene paints them over their
// code-drawn placeholders. Missing or broken art is left out (the
// placeholder stays), never an error: scenery is decoration.
import { SCENERY_ART } from '@/config/scenery';
import { MISSING, type JsonLoader } from './jsonLoader';
import { createJsonReader } from './jsonReader';
import { loadImage } from './spriteArtSource';

/** Each art path ("biomes/town/far") listed in the manifest, as a loaded image. */
export async function loadSceneryArt(loader: JsonLoader): Promise<Map<string, HTMLImageElement>> {
  const json = await loader.load(SCENERY_ART.manifest).catch(() => MISSING);
  if (json === MISSING) return new Map();
  const paths = createJsonReader(SCENERY_ART.manifest).stringArray(json, '');
  const loaded = await Promise.all(
    paths.map((path) => {
      const file = `${SCENERY_ART.dir}/${path}.png`;
      return loadImage(loader.url(file), file).then(
        (image) => [path, image] as const,
        () => null,
      );
    }),
  );
  return new Map(loaded.filter((entry) => entry !== null));
}
