// Dolphins and the sawfish (finfishLooks.ts): `dolphin` is the bottlenose's
// grey, short beak, curved fin and smile (and the dolphin group's); the
// common dolphin's yellow hourglass; the Amazon river dolphin's pink, long
// thin beak and round melon; Risso's blunt head, tall fin and white scars;
// Hector's round fin and black face; the spinner's long beak and three
// tones; the vaquita's dark eye rings and lips. The smalltooth sawfish: a
// shark-like body and its long toothed saw.
import type { FinLook, FinMark } from './finfishLooks.ts';
import { eachScale } from './finfishMarks.ts';
import { ellipse, line, rect, set } from './grid.ts';

/** A beak reaching past the head, its mouth line smiling. */
const beak =
  (len: number): FinMark =>
  (g, { tip, cy }) => {
    const y = Math.round(cy + 1);
    rect(g, tip, y - 1, tip + len - 1, y, 'b');
    rect(g, tip, y, tip + len - 2, y, 'h');
  };

const DOLPHIN = {
  body: [6.5, 3],
  bill: 2,
  tail: 'flukes',
  dorsal: 'crescent',
  top: [beak(2)],
} as const;

export const SEA_LOOKS = {
  dolphin: DOLPHIN,
  'short-beaked-common-dolphin': {
    ...DOLPHIN,
    blush: false,
    // The yellow hourglass on its flank.
    marks: [(g, f) => eachScale(g, f, (x, y) => (x > f.cx && y === Math.round(f.cy) ? 'a' : null))],
  },
  'amazon-river-dolphin': {
    ...DOLPHIN,
    body: [5.5, 3],
    bill: 4,
    dorsal: 'small',
    marks: [(g, { tip, cy }) => ellipse(g, tip - 1.5, cy - 1.5, 1.5, 1.5, 'b')], // the round melon
    top: [beak(4)],
  },
  'rissos-dolphin': {
    ...DOLPHIN,
    bill: 0,
    dorsal: 'tall',
    top: [],
    marks: [(g, f) => eachScale(g, f, (x, y) => ((x + y) % 4 === 0 && y < f.cy ? 'h' : null))], // scars
  },
  'hectors-dolphin': {
    ...DOLPHIN,
    body: [5.5, 2.5],
    bill: 0,
    dorsal: 'round',
    finKey: 'o',
    top: [],
    marks: [(g, { tip, cy }) => rect(g, tip - 2, Math.round(cy - 1), tip, Math.round(cy + 1), 'o')], // the black face
  },
  'spinner-dolphin': { ...DOLPHIN, body: [6, 2.5], bill: 3, dorsal: 'tall', top: [beak(3)] },
  vaquita: {
    ...DOLPHIN,
    body: [5, 2.5],
    bill: 0,
    dorsal: 'tall',
    eyeRing: 'o',
    top: [(g, { tip, cy }) => set(g, tip, Math.round(cy + 1), 'o')], // dark lips
  },
  // A shark's shape, and a long flat saw lined with teeth.
  sawfish: {
    body: [5, 2],
    bill: 6,
    tail: 'crescent',
    dorsal: 'tall',
    top: [
      (g, { tip, cy }) => {
        const y = Math.round(cy);
        line(g, tip, y, tip + 5, y, 'b');
        for (let x = tip + 1; x <= tip + 5; x += 2) {
          set(g, x, y - 1, 'h');
          set(g, x, y + 1, 'h');
        }
      },
    ],
  },
} as const satisfies Record<string, FinLook>;
