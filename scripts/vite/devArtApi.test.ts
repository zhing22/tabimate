import { describe, expect, it } from 'vitest';
import { routeArt } from './devArtApi';

describe('routeArt', () => {
  it.each([
    ['GET', '/drafts', { action: 'drafts' }],
    ['POST', '/drafts/red-fox', { action: 'decide', id: 'red-fox' }],
    ['GET', '/review', { action: 'review' }],
    ['POST', '/review/big-cat?x=1', { action: 'mark', archetype: 'big-cat' }],
    ['GET', '/guide', { action: 'guide' }],
    ['GET', '/catalogue', { action: 'catalogue' }],
    ['GET', '/animal-review', { action: 'animal-review' }],
    ['POST', '/animal-review/red-fox', { action: 'flag', id: 'red-fox' }],
  ])('%s %s', (method, path, route) => {
    expect(routeArt(method, path)).toEqual(route);
  });

  it.each([
    ['POST', '/drafts'],
    ['GET', '/drafts/red-fox'],
    ['POST', '/review/../../secrets'],
    ['POST', '/review/Big_Cat'],
    ['POST', '/guide/x'],
    ['POST', '/catalogue'],
    ['POST', '/animal-review/../../x'],
  ])('refuses %s %s', (method, path) => {
    expect(routeArt(method, path)).toBeNull();
  });
});
