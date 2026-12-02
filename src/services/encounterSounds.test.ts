import { describe, expect, it, vi } from 'vitest';
import { createBus, type GameEvents } from '@/core/events';
import { encounterItem, encounterResult } from '@/core/encounterFixtures';
import { encounterSounds } from './encounterSounds';

describe('encounterSounds', () => {
  it('plays one sound as the animal appears, then befriended or fled', () => {
    const bus = createBus<GameEvents>();
    const play = vi.fn<(name: string) => void>();
    const stops = encounterSounds(bus, play);
    const item = encounterItem(3);
    bus.emit('encounterStarted', { index: 0, total: 3, item, endsAt: 1 });
    bus.emit('encounterAnswered', { index: 0, total: 3, item, result: encounterResult(true) });
    bus.emit('encounterAnswered', { index: 1, total: 3, item, result: encounterResult(false) });
    expect(play.mock.calls.map((c) => c[0])).toEqual(['wildAppears', 'befriend', 'flee']);
    for (const stop of stops) stop();
    bus.emit('encounterStarted', { index: 2, total: 3, item, endsAt: 1 });
    expect(play).toHaveBeenCalledTimes(3);
  });
});
