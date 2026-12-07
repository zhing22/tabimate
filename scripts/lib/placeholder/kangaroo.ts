// Kangaroos, cute and hopping, facing right, laid out pixel by pixel: tall
// pink-lined ears, a big round head with the cute eye and blush, a dark nose
// on a short muzzle, a slim upright chest with little paws held in front, a
// round thigh set off by a shadow edge, a long flat foot and a thick tail
// along the ground. Each species has what sets it apart: the red kangaroo's
// white stripe along the jaw, the eastern grey's joey peeking from the
// pouch, the western grey's dark "sooty" face.
// Slots: fur (base), far ear, far foot and shadow edges (shadow), belly and
// chin (highlight), ear insides and blush (accent), the glint (eye); the eye
// and nose are outline-dark.
import { get, set, type Grid, type Key, type Pose } from './grid.ts';

export interface KangarooSpec {
  readonly plan: 'kangaroo';
  readonly look: 'red' | 'eastern' | 'western';
}

/** At rest, feet on the ground (row 22). Each row is 24 pixels. */
const BODY = [
  '........................',
  '........................',
  '........................',
  '..............bb.ss.....',
  '..............ba.ss.....',
  '..............ba.ss.....',
  '.............bbbbbb.....',
  '............bbbbbbbb....',
  '............bbboebbbb...',
  '............sbboobbbbo..',
  '.............baabbbhh...',
  '.............sbbbbb.....',
  '............sbbhhbb.....',
  '............bbbhh.b.....',
  '...........bbbbhh.......',
  '........bbbbbbbhh.......',
  '.......bbbbbbbbhs.......',
  '....bbbbbbbbbbbs........',
  '...bbbbsbbbbbbbs........',
  '..bbbbbsbbbbbbs.........',
  '.bbbbbssbbbbbs..........',
  '.bbb....bbbbbs..........',
  '......sssbbbbbbbb.......',
  '........................',
] as const;

/** How high each frame of the hop lifts it. */
const HOP = [0, 1, 2, 1];

type Mark = readonly [x: number, y: number, k: Key];

/** What each species adds over the body (rows at rest). */
const MARKS: Readonly<Record<KangarooSpec['look'], (at: (x: number, y: number) => Key) => Mark[]>> =
  {
    // A pale jaw: the white of the chin running back under the cheek.
    red: () => [
      [18, 10, 'h'],
      [17, 11, 'h'],
      [18, 11, 'h'],
    ],
    // A joey's head peeking out of the pouch past the white belly, under its
    // mother's paw: an ear, an eye, a nose, a blush.
    eastern: () => [
      [18, 13, '.'], // the mother's paw moves aside
      [17, 13, 'b'], // the joey's ear
      [17, 14, 'b'],
      [18, 14, 'b'],
      [19, 14, 'b'],
      [17, 15, 'b'],
      [18, 15, 'o'], // its eye
      [19, 15, 'b'],
      [20, 15, 'o'], // its nose
      [17, 16, 'a'], // its blush
      [18, 16, 'b'],
      [19, 16, 'b'],
      [15, 17, 's'], // the pouch's rim
      [16, 17, 's'],
      [17, 17, 's'],
    ],
    // A sooty face: the fur over the muzzle and round the eye darker.
    western: (at) => {
      const out: Mark[] = [];
      for (let y = 7; y <= 10; y++)
        for (let x = 15; x <= 21; x++)
          if (at(x, y) === 'b' || at(x, y) === 'h') out.push([x, y, 's']);
      return out;
    },
  };

export function drawKangaroo(g: Grid, pose: Pose, spec: KangarooSpec): void {
  const lift = HOP[pose.phase % HOP.length]!;
  const rest = (x: number, y: number) => (BODY[y]?.[x] ?? '.') as Key;
  BODY.forEach((row, y) =>
    [...row].forEach((k, x) => {
      if (k !== '.') set(g, x, y - lift, k as Key);
    }),
  );
  for (const [x, y, k] of MARKS[spec.look](rest)) set(g, x, y - lift, k);
  // In the air the tail's tip swings up off the ground.
  if (lift === 2) for (const x of [1, 2, 3]) if (get(g, x, 19) === 'b') set(g, x, 18, 'b');
}
