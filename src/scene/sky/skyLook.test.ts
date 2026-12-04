import { describe, expect, it } from 'vitest';
import { TIME_OF_DAY, WEATHER } from '@/config/sky';
import { particleAt, tintAt, weatherOfDay } from './skyLook';

describe('the time of day', () => {
  it('has no tint at noon, a warm one at dusk and a dark one at night', () => {
    expect(tintAt(12).amount).toBe(0);
    expect(tintAt(18.5)).toEqual({ tint: '#ff7a59', amount: 0.28 });
    expect(tintAt(23).tint).toBe('#14183a');
    expect(tintAt(3).tint).toBe('#14183a'); // night wraps past midnight
  });

  it('blends into each stop over the hour before it', () => {
    const half = tintAt(17.5); // half way from day into dusk
    expect(half.amount).toBeCloseTo(0.14);
    expect(tintAt(16.9).amount).toBe(0);
    expect(TIME_OF_DAY.map((s) => s.hour)).toEqual(
      [...TIME_OF_DAY.map((s) => s.hour)].sort((a, b) => a - b),
    );
  });
});

describe('the weather', () => {
  it('is the same for everyone on a date, and rare', () => {
    expect(weatherOfDay('2026-12-09')).toBe(weatherOfDay('2026-12-09'));
    const days = Array.from({ length: 1000 }, (_, i) => weatherOfDay(`day-${i}`));
    const share = days.filter((d) => d !== null).length / days.length;
    const expected = WEATHER.reduce((s, w) => s + w.chance, 0);
    expect(share).toBeGreaterThan(expected / 2);
    expect(share).toBeLessThan(expected * 2);
  });

  it('keeps every particle inside the view as it falls', () => {
    const out = { x: 0, y: 0 };
    for (let i = 0; i < 48; i++)
      for (const t of [0, 1.3, 77]) {
        particleAt(i, t, WEATHER[0]!, 320, 180, out);
        expect(out.x).toBeGreaterThanOrEqual(0);
        expect(out.x).toBeLessThanOrEqual(320);
        expect(out.y).toBeGreaterThanOrEqual(0);
        expect(out.y).toBeLessThanOrEqual(180);
      }
  });
});
