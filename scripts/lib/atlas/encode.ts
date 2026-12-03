// The atlases as PNGs (v3 Step 10): each one's sheets drawn at their packed
// places, then encoded with sharp. build.ts packs; this draws.
import sharp from 'sharp';
import type { SpriteTier } from '../../../src/config/data.ts';
import type { BuiltAtlas, ReadSheet } from './build.ts';
import type { Packing } from './pack.ts';
import type { SheetRow } from './sheetRow.ts';

function compose(
  width: number,
  height: number,
  parts: readonly { row: SheetRow; x: number; y: number }[],
) {
  const data = new Uint8Array(width * height * 4);
  for (const { row, x, y } of parts) {
    const { pixels } = row;
    for (let r = 0; r < pixels.height; r++) {
      const src = r * pixels.width * 4;
      data.set(pixels.data.subarray(src, src + pixels.width * 4), ((y + r) * width + x) * 4);
    }
  }
  return sharp(data, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Each atlas's pixels drawn and encoded, named by tier and number ("placeholder-0.png"). */
export function encodeAtlases(
  packing: Packing,
  rows: ReadonlyMap<string, ReadSheet>,
): Promise<BuiltAtlas[]> {
  const counts = new Map<string, number>();
  return Promise.all(
    packing.atlases.map(async (a, i) => {
      const n = counts.get(a.group) ?? 0;
      counts.set(a.group, n + 1);
      const parts = packing.placed
        .filter((p) => p.atlas === i)
        .map((p) => ({ ...p, row: rows.get(p.name)!.row }));
      const png = await compose(Math.max(1, a.width), Math.max(1, a.height), parts);
      return {
        name: a.group + '-' + n + '.png',
        tier: a.group as SpriteTier,
        width: a.width,
        height: a.height,
        png,
      };
    }),
  );
}
