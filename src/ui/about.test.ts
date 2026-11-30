// @vitest-environment jsdom
// The About page and its link: every data source credited (config/credits.ts).
import { describe, expect, it, vi } from 'vitest';
import { CREDITS } from '@/config/credits';
import { aboutScreen } from './screens/about';
import { startScreen } from './screens/start';

const plainDay = {
  puzzleNumber: 1,
  promptCount: 7,
  streak: 0,
  savedByFreeze: false,
  freezeReady: false,
  theme: null,
};
const links = { journal: () => {}, achievements: () => {}, history: () => {} };

describe('aboutScreen', () => {
  it('credits every source with its licence and a link, and states the descriptions licence', () => {
    const root = document.createElement('div');
    document.body.replaceChildren(root);
    const close = vi.fn();
    const unmount = aboutScreen(root, {}, { close });
    const items = [...root.querySelectorAll('.credit')];
    expect(items).toHaveLength(CREDITS.length);
    const text = root.textContent ?? '';
    for (const name of ['Wikipedia', 'Wikidata', 'EltonTraits 1.0', 'GBIF'])
      expect(text).toContain(name);
    expect(text).toContain('Wilman, H.');
    expect(text).toContain('CC BY-SA 4.0');
    expect(
      root.querySelector('a[href="https://doi.org/10.1890/13-1917.1"]')?.getAttribute('rel'),
    ).toBe('noopener');
    root.querySelector<HTMLButtonElement>('.card__back')!.click();
    expect(close).toHaveBeenCalled();
    unmount?.();
  });
});

describe('start screen About link', () => {
  it('sits beside How to play and opens the About page', () => {
    const root = document.createElement('div');
    const about = vi.fn();
    startScreen(root, plainDay, { play: () => {}, ...links, about });
    const button = [...root.querySelectorAll<HTMLButtonElement>('.start__links .link-button')].find(
      (b) => b.textContent === 'About',
    )!;
    button.click();
    expect(about).toHaveBeenCalled();
  });

  it('is left out where there is no About page to open', () => {
    const root = document.createElement('div');
    startScreen(root, plainDay, { play: () => {}, ...links });
    expect(root.textContent).not.toContain('About');
  });
});
