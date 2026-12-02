// Encounter sounds for services/audio.ts, driven by the bus like every sound.
import type { GameBus } from '@/core/events';
import type { SoundName } from './sounds';

/** The encounters' sounds (v3 Step 9): one as the wild animal appears, then befriended or fled. */
export function encounterSounds(bus: GameBus, play: (name: SoundName) => void): (() => void)[] {
  return [
    bus.on('encounterStarted', () => play('wildAppears')),
    bus.on('encounterAnswered', ({ result }) => play(result.correct ? 'befriend' : 'flee')),
  ];
}
