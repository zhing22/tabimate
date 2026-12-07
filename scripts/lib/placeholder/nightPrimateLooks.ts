// The night primates (primateLooks.ts), big-eyed: the slow loris with its
// dark eye rings and the stripe over its crown and back, and the tarsier with
// its enormous eyes, big ears and long thin tail.
import { ellipse, line, rect } from './grid.ts';
import { paint, type PrimateLook } from './primateMarks.ts';

export const NIGHT_PRIMATE_LOOKS = {
  'slow-loris': {
    stance: 'lemur',
    size: [4, 3],
    head: 3.5,
    tail: 'none',
    blush: true,
    body: (g, f) => {
      for (let x = f.bx - f.rx + 1; x <= f.bx + f.rx; x++) paint(g, x, f.by - f.ry, 's'); // the back stripe
    },
    face: (g, f) => {
      rect(g, f.hx - 1, f.hy - 2, f.hx + 1, f.hy - 2, 'o'); // a dark patch round the eye
      rect(g, f.hx - 1, f.hy - 1, f.hx - 1, f.hy + 1, 'o');
      rect(g, f.hx + 2, f.hy - 3, f.hx + 2, f.hy - 1, 'h'); // a white stripe between the eyes
      line(g, f.hx - 1, f.hy - 3, f.hx - 3, f.hy - 3, 's'); // the dark stripe over the crown
    },
  },
  tarsier: {
    stance: 'lemur',
    size: [3, 2.5],
    head: 4,
    tail: 'curl',
    blush: true,
    face: (g, f) => {
      ellipse(g, f.hx - 3, f.hy - 3.5, 1.5, 2, 'b'); // big ears...
      rect(g, f.hx - 3, f.hy - 4, f.hx - 3, f.hy - 3, 'a'); // ...pink inside
      ellipse(g, f.hx + 0.5, f.hy - 1, 1.5, 1.5, 'o'); // and enormous eyes
    },
  },
} as const satisfies Record<string, PrimateLook>;
