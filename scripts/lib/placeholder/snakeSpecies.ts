// Each snake's look (snakeLooks.ts): `snake`, the plain one for every snake
// without a look of its own; the king cobra's raised hood and pale bands;
// the black mamba's slim grey body and inky black mouth; the reticulated
// python's black net and white spots; the green anaconda's great thickness
// and black ovals; the inland taipan's glossy dark head; the diamondback's
// diamonds and rattle; the boa's dark saddles and red tail; the grass
// snake's yellow-and-black collar; `viper`, the database's vipers, with a
// zigzag down the back.
import type { SnakeLook, SnakeMark } from './snakeLooks.ts';
import { ellipse, get, rect, set, type Key } from './grid.ts';

/** The pale belly, the bottom row. */
const belly = (v: number, t: number): Key | null => (v === t - 1 && t > 1 ? 'h' : null);

/** The head's scales in another colour, the eye and mouth left alone. */
const darkHead =
  (k: Key): SnakeMark =>
  (g, { hx, hy, r }) => {
    for (let y = Math.round(hy - r); y <= hy + r; y++)
      for (let x = Math.round(hx - r); x <= hx + r; x++) if (get(g, x, y) === 'b') set(g, x, y, k);
  };

export const SNAKE_SPECIES = {
  snake: { thick: 4, rise: 4, head: 3.5, wave: 1.5 },
  'king-cobra': {
    thick: 3,
    rise: 7,
    head: 3.5,
    wave: 1,
    pattern: (u, v, t) => belly(v, t) ?? (u % 4 === 0 ? 'h' : null),
    // The hood spread behind its head, ringed in pale bands.
    marks: [
      (g, { hx, hy, r }) => {
        ellipse(g, hx - 1.5, hy + r, 3, 3.5, 's');
        ellipse(g, hx - 1, hy + r, 2, 2.5, 'b');
        rect(
          g,
          Math.round(hx - 2),
          Math.round(hy + r + 1),
          Math.round(hx - 1),
          Math.round(hy + r + 1),
          'h',
        );
      },
    ],
  },
  'black-mamba': {
    thick: 3,
    rise: 5,
    head: 3,
    wave: 1.5,
    // Its inky black mouth.
    face: [(g, { tip, hy }) => rect(g, tip - 2, Math.round(hy + 1), tip, Math.round(hy + 1), 'o')],
  },
  'reticulated-python': {
    thick: 5,
    rise: 3,
    head: 3.5,
    wave: 1,
    pattern: (u, v, t) =>
      belly(v, t) ??
      ((u + v) % 4 === 0 || (u - v + 8) % 4 === 0 ? 'o' : u % 4 === 2 && v === 1 ? 'h' : null),
  },
  'green-anaconda': {
    thick: 5,
    rise: 2,
    head: 3.5,
    wave: 1,
    pattern: (u, v, t) =>
      belly(v, t) ?? (u % 4 === 1 && v < 2 ? 'o' : u % 4 === 3 && v === 2 ? 'o' : null),
  },
  'inland-taipan': { thick: 4, rise: 4, head: 3.5, wave: 1.5, face: [darkHead('s')] },
  'eastern-diamondback-rattlesnake': {
    thick: 4,
    rise: 4,
    head: 3.5,
    wave: 1,
    pattern: (u, v, t) => {
      if (u < 2) return v % 2 ? 'h' : 's'; // the rattle's rings
      const d = Math.abs((u % 4) - 2) + Math.abs(v - 1);
      return belly(v, t) ?? (d === 2 ? 'h' : d < 2 ? 's' : null);
    },
    // The rattle, raised and shaking.
    marks: [
      (g, { ground, t, phase }) => {
        const x = 2 + (phase % 2);
        for (let i = 1; i <= 3; i++) set(g, x, ground - t + 1 - i, i % 2 ? 'h' : 's');
      },
    ],
  },
  'boa-constrictor': {
    thick: 4,
    rise: 3,
    head: 3.5,
    wave: 1,
    pattern: (u, v, t) => belly(v, t) ?? (u % 5 < 2 && v < t - 1 ? (u < 7 ? 'a' : 's') : null),
  },
  'grass-snake': {
    thick: 3,
    rise: 4,
    head: 3.5,
    wave: 1.5,
    pattern: (u, v, t) => belly(v, t) ?? (u % 4 === 0 ? 's' : null),
    // The yellow collar behind its head, edged in black.
    face: [
      (g, { hx, hy, r }) => {
        const x = Math.round(hx - r + 1);
        for (let y = Math.round(hy - 1); y <= hy + 2; y++) {
          if (get(g, x, y) !== '.') set(g, x, y, 'h');
          if (get(g, x - 1, y) !== '.') set(g, x - 1, y, 'o');
        }
      },
    ],
  },
  viper: {
    thick: 4,
    rise: 3,
    head: 3.5,
    wave: 1,
    pattern: (u, v, t) => belly(v, t) ?? ((u % 4 < 2 ? v === 0 : v === 1) ? 's' : null),
  },
} as const satisfies Record<string, SnakeLook>;
