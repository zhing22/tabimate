// Proposed palettes from an animal's colours trait (v3 Step 10,
// scripts/auto-palettes.ts): build-time settings. The game never reads this.
import type { HexColour } from './colour';
import type { Colour } from './traits';

/** A starting colour for each colours-trait value, before it is snapped to the master palette. */
export const COLOUR_HEX: Readonly<Record<Colour, HexColour>> = {
  black: '#3a3a4a',
  white: '#f4f4f4',
  grey: '#8b9bb4',
  brown: '#8a5a3a',
  red: '#c0303a',
  orange: '#e07a2a',
  yellow: '#f0c83a',
  green: '#4a9a4a',
  blue: '#3a6ac8',
  purple: '#7a4aa8',
  pink: '#e89aaa',
};

export const AUTO_PALETTE = {
  /** Every sheet's outline (palettes.json uses it almost everywhere). */
  outline: '#181425',
  /** Eyes: dark on a light body, light on a dark one. */
  darkEye: '#181425',
  lightEye: '#ffffff',
  /** Below this contrast with the body, dark eyes would vanish: light ones instead. */
  eyeContrast: 3,
  /** Drafts for at most this many species, best known first. */
  top: 1000,
  drafts: 'art/palette-drafts.json',
} as const;
