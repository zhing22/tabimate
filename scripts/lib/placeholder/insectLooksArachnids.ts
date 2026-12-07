// Spiders and scorpions (insectLooks.ts), on eight legs: `spider`, the
// goliath birdeater's big hairy brown body; the black widow's glossy black
// and red hourglass; the peacock spider's raised fan of blue and orange;
// the garden spider's round orange abdomen with its white cross; `scorpion`,
// the emperor scorpion's black armour, big claws and tail curled over its
// back with a red sting; the deathstalker's yellow and slender claws.
import type { InsectLook, InsectMark } from './insectLooks.ts';
import { onAbdomen } from './insectMarks.ts';
import { ellipse, line, set } from './grid.ts';

const SPIDER = {
  head: 2,
  thorax: [2.5, 2],
  abdomen: [3.5, 3],
  drop: -1,
  reach: 3,
  legs: 8,
  legLen: 5,
  legStyle: 'arch',
  antennae: 'none',
} as const;

/** A scorpion's claws held forward, and its tail curled up over its back to a sting. */
const scorpion =
  (claw: number): InsectMark =>
  (g, { tx, by, hx, r, ax, phase }) => {
    const x = Math.round(hx + r);
    line(g, Math.round(tx + 1), by + 1, x + 1, by, 'b'); // the arm
    ellipse(g, x + 1, by - 1, claw, claw, 'b'); // the claw
    set(g, x + 1 + Math.round(claw), by - 1, phase % 2 ? 'b' : '.');
    const tail = [
      [-4, 0],
      [-5, -2],
      [-5, -4],
      [-4, -6],
      [-2, -7],
      [0, -7],
      [1, -6],
    ] as const;
    tail.forEach(([dx, dy]) => ellipse(g, ax + dx, by + dy, 0.8, 0.8, 'b'));
    set(g, ax + 2, by - 5, 'a'); // the sting
  };

export const ARACHNID_LOOKS = {
  spider: {
    ...SPIDER,
    marks: [onAbdomen(3.5, 3, (dx, dy) => ((Math.round(dx) + dy + 20) % 3 === 0 ? 'h' : null))],
  },
  'southern-black-widow': {
    ...SPIDER,
    abdomen: [3, 3],
    marks: [
      onAbdomen(3, 3, (dx, dy) =>
        Math.abs(Math.round(dx)) <= 1 - Math.abs(dy - 2) && dy >= 1 ? 'a' : null,
      ),
    ],
  },
  // A fan raised over its back, banded blue and orange.
  'peacock-spider': {
    ...SPIDER,
    marks: [
      (g, { ax, by }) => {
        ellipse(g, ax, by - 3, 3.5, 2.5, 'h');
        ellipse(g, ax, by - 3, 2, 1.2, 'a');
      },
    ],
  },
  'european-garden-spider': {
    ...SPIDER,
    marks: [onAbdomen(3.5, 3, (dx, dy) => (Math.round(dx) === 0 || dy === -1 ? 'h' : null))],
  },
  scorpion: {
    head: 2,
    thorax: [2.5, 1.5],
    abdomen: [3, 1.5],
    legs: 8,
    legLen: 2,
    antennae: 'none',
    reach: 3,
    marks: [scorpion(1.8)],
  },
  deathstalker: {
    head: 2,
    thorax: [2.5, 1.5],
    abdomen: [3, 1.5],
    legs: 8,
    legLen: 2,
    antennae: 'none',
    reach: 3,
    marks: [scorpion(1.2)],
  },
} as const satisfies Record<string, InsectLook>;
