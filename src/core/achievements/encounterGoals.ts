// The encounter achievements (v3 Step 9): the first encounter won, a day with
// every encounter won, and BEFRIEND_GOAL animals befriended. Read from the
// record (history and journal), like every achievement.
import { BEFRIEND_GOAL } from '@/config/collection';
import { befriendedCount } from '../journal/journal';
import { upTo } from './progress';
import type { Achievement } from './registry';

export const ENCOUNTER_ACHIEVEMENTS: readonly Achievement[] = [
  {
    id: 'first-befriend',
    name: 'New friend',
    description: 'Answer a wild encounter right.',
    icon: '🤝',
    section: 'encounters',
    check: ({ history, journal }) =>
      befriendedCount(journal) > 0 || history.some((day) => (day.encounters?.correct ?? 0) > 0),
  },
  {
    id: 'perfect-encounters',
    name: 'Animal whisperer',
    description: 'Win every encounter in one day.',
    icon: '🎯',
    section: 'encounters',
    check: ({ history }) =>
      history.some(
        (day) =>
          !!day.encounters &&
          day.encounters.total > 0 &&
          day.encounters.correct === day.encounters.total,
      ),
  },
  {
    id: `befriend-${BEFRIEND_GOAL}`,
    name: 'Friend of the wild',
    description: `Befriend ${BEFRIEND_GOAL} wild animals.`,
    icon: '🐾',
    section: 'encounters',
    progress: ({ journal }) => upTo(befriendedCount(journal), BEFRIEND_GOAL),
    check: ({ journal }) => befriendedCount(journal) >= BEFRIEND_GOAL,
  },
];
