import { describe, expect, it } from 'vitest';
import { routeDays } from './devDaysApi';

describe('routeDays', () => {
  it.each([
    ['GET', '/prompts', { action: 'prompts' }],
    ['GET', '/day/2026-12-03', { action: 'day', date: '2026-12-03' }],
    ['POST', '/day/2026-12-03', { action: 'saveDay', date: '2026-12-03' }],
    ['POST', '/preview', { action: 'preview' }],
    ['POST', '/prompt/a-rodent', { action: 'prompt', id: 'a-rodent' }],
    ['POST', '/compile/2026-12-03?x=1', { action: 'compile', date: '2026-12-03' }],
    ['POST', '/encounters/2026-12-03', { action: 'encounters', date: '2026-12-03' }],
  ])('%s %s', (method, path, route) => {
    expect(routeDays(method, path)).toEqual(route);
  });

  it.each([
    ['POST', '/prompts'],
    ['GET', '/preview'],
    ['POST', '/prompt/../../etc/passwd'],
    ['POST', '/prompt/Bad_Id'],
    ['POST', '/compile/12-03'],
    ['GET', '/encounters/2026-12-03'],
    ['GET', '/day/../secrets'],
    ['GET', '/other'],
  ])('refuses %s %s', (method, path) => {
    expect(routeDays(method, path)).toBeNull();
  });
});
