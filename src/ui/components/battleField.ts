// The battle view's field (v3 Step 9): the party on the left facing right,
// the traveller first, and the wild animal on the right at ENCOUNTERS.wildScale
// times their size, facing them, under a name plate in its level's colour.
// An older day's quiz question has no animal: a plain "Bonus question" plate.
import { ENCOUNTERS } from '@/config/encounters';
import { LEVELS } from '@/config/levels';
import { UI_SPRITE_SCALE } from '@/config/ui';
import type { Portraits } from '@/core/portrait';
import type { Animal } from '@/core/types';
import { h } from '../dom';
import { portrait } from './portrait';

export interface PartyMember {
  readonly animal: Animal;
  readonly shiny: boolean;
}

export interface BattleFieldProps {
  readonly party: readonly PartyMember[];
  /** Null for an older day's quiz question. */
  readonly wild: Animal | null;
  readonly shiny: boolean;
  readonly portraits?: Portraits | undefined;
}

const SCALE = UI_SPRITE_SCALE.lineup;

/** The wild animal's plate: its name, in its level's colour (EN). */
function namePlate(wild: Animal | null): HTMLElement {
  const level = LEVELS[ENCOUNTERS.animalLevel];
  const plate = h('p', { class: 'battle__plate' }, wild ? wild.display : 'Bonus question');
  if (wild) {
    plate.style.setProperty('--plate', `var(${level.colour})`);
    plate.style.setProperty('--plate-ink', `var(${level.colour}-ink)`);
  }
  return plate;
}

export function battleField(props: BattleFieldProps): HTMLElement {
  const sprite = { scale: SCALE, portraits: props.portraits, walking: true };
  const party = h(
    'div',
    { class: 'battle__party' },
    h('span', { class: 'battle__slot' }, portrait(null, false, sprite)),
    ...props.party.map((m) =>
      h('span', { class: 'battle__slot' }, portrait(m.animal, m.shiny, sprite)),
    ),
  );
  const wildScale = { ...sprite, scale: SCALE * ENCOUNTERS.wildScale };
  const wild = h(
    'div',
    { class: 'battle__wild' },
    namePlate(props.wild),
    props.wild
      ? h(
          'span',
          { class: 'battle__slot battle__foe' },
          portrait(props.wild, props.shiny, wildScale),
        )
      : h('span', { class: 'battle__slot battle__foe battle__foe--quiz' }, '❓'),
  );
  return h('div', { class: 'battle__field', 'aria-hidden': 'true' }, party, wild);
}
