// Packing sprite sheets into atlases (v3 Step 10): a shelf packer, tallest
// first, each atlas at most `max` x `max`; one group (a tier) never shares an
// atlas with another, so the sheets of one tier load together. Pure.

export interface PackItem {
  readonly name: string;
  readonly group: string;
  readonly width: number;
  readonly height: number;
}

export interface Placed extends PackItem {
  /** Index into the atlases. */
  readonly atlas: number;
  readonly x: number;
  readonly y: number;
}

export interface PackedAtlas {
  readonly group: string;
  readonly width: number;
  readonly height: number;
}

export interface Packing {
  readonly atlases: readonly PackedAtlas[];
  readonly placed: readonly Placed[];
}

/** One group's items into as few atlases as the shelves allow. */
function packGroup(items: readonly PackItem[], max: number, first: number) {
  const atlases: { width: number; height: number }[] = [];
  const placed: Placed[] = [];
  let shelf = { y: 0, height: 0, x: 0 };
  const open = () => {
    atlases.push({ width: 0, height: 0 });
    shelf = { y: 0, height: 0, x: 0 };
  };
  open();
  const sorted = [...items].sort((a, b) => b.height - a.height || a.name.localeCompare(b.name));
  for (const item of sorted) {
    if (item.width > max || item.height > max) {
      throw new Error(`${item.name} (${item.width}x${item.height}) is bigger than ${max}x${max}`);
    }
    if (shelf.x + item.width > max) shelf = { y: shelf.y + shelf.height, height: 0, x: 0 };
    if (shelf.y + item.height > max) open();
    const atlas = atlases[atlases.length - 1]!;
    placed.push({ ...item, atlas: first + atlases.length - 1, x: shelf.x, y: shelf.y });
    shelf.x += item.width;
    shelf.height = Math.max(shelf.height, item.height);
    atlas.width = Math.max(atlas.width, shelf.x);
    atlas.height = Math.max(atlas.height, shelf.y + shelf.height);
  }
  return { atlases, placed };
}

/** Every item placed, groups in the order given, names sorted within each. */
export function packAtlases(
  items: readonly PackItem[],
  groups: readonly string[],
  max: number,
): Packing {
  const atlases: PackedAtlas[] = [];
  const placed: Placed[] = [];
  for (const group of groups) {
    const mine = items.filter((i) => i.group === group);
    if (mine.length === 0) continue;
    const packed = packGroup(mine, max, atlases.length);
    atlases.push(...packed.atlases.map((a) => ({ group, ...a })));
    placed.push(...packed.placed);
  }
  const unknown = items.find((i) => !groups.includes(i.group));
  if (unknown) throw new Error(`${unknown.name} is in no known group ("${unknown.group}")`);
  return { atlases, placed };
}
