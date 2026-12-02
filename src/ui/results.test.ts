// @vitest-environment jsdom
// The results screen's team rows and answer lists (v2 Step 6).
import { describe, expect, it } from 'vitest';
import { RESULTS_LIST } from '@/config/game';
import type { AnswerLevel } from '@/config/levels';
import { ANIMALS } from '@/core/matcher/testFixtures';
import type { Animal, Prompt } from '@/core/types';
import { answerList } from './components/answerList';
import type { AnswerLine } from './components/answerRow';
import { teamCard, type TeamRound } from './components/teamCard';
import { answerLines } from './resultsProps';

const line = (i: number, extra: Partial<AnswerLine> = {}): AnswerLine => ({
  animalId: `a${i}`,
  name: `Animal ${i}`,
  level: 2,
  points: 25,
  picked: false,
  ...extra,
});
/** n answers, rarest first like answerLines: one CR on top, then the rest. */
const answers = (n: number, pickedAt = -1): AnswerLine[] =>
  Array.from({ length: n }, (_, i) =>
    line(i, {
      ...(i === 0 ? { level: 5, points: 100 } : {}),
      picked: i === pickedAt,
    }),
  );
const rows = (el: HTMLElement) => [...el.querySelectorAll<HTMLLIElement>('.answer')];
const buttons = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('.answer__row')];

describe('answerLines', () => {
  it('lists every answer rarest first, with what an opened row shows', () => {
    const lion: Animal = {
      ...ANIMALS.get('tiger')!,
      id: 'tiger',
      description: 'A big striped cat.',
      wiki: 'https://en.wikipedia.org/wiki/Tiger',
    };
    const animals = new Map([...ANIMALS, ['tiger', lion]]);
    const prompt: Prompt = {
      id: 'p',
      text: 'P',
      answers: [
        { animalId: 'penguin', level: 1 },
        { animalId: 'tiger', level: 4 },
      ],
    };
    expect(answerLines(prompt, animals, 'tiger')).toEqual([
      {
        animalId: 'tiger',
        name: 'Tiger',
        level: 4,
        points: 85,
        picked: true,
        description: 'A big striped cat.',
        wiki: 'https://en.wikipedia.org/wiki/Tiger',
      },
      {
        animalId: 'penguin',
        name: 'Penguin',
        level: 1,
        points: 10,
        picked: false,
        description: undefined,
        wiki: undefined,
      },
    ]);
  });
});

describe('answerList', () => {
  it('is a labelled region that says how many answers there are, and how many you found', () => {
    const { el } = answerList(answers(3, 1), { question: 'Q3' });
    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('aria-label')).toBe('All answers to Q3');
    expect(el.querySelector('.answer-list__summary')?.textContent).toBe('You found 1 of 3');
    const missed = answerList(answers(2143), { question: 'Q3' }).el;
    expect(missed.querySelector('.answer-list__summary')?.textContent).toBe(
      '2,143 possible answers',
    );
    expect(answerList(answers(1), { question: 'Q1' }).el.textContent).toContain(
      '1 possible answer',
    );
  });

  it("tints each row with its level's colour, the CR on top, and marks yours", () => {
    const { el } = answerList(answers(3, 2), { question: 'Q1' });
    const [top, , mine] = rows(el);
    expect(top!.getAttribute('style')).toBe('--answer-tint: var(--level-5)');
    expect(top!.textContent).toContain('CR · 100');
    expect(mine!.getAttribute('style')).toBe('--answer-tint: var(--level-2)');
    expect(mine!.classList.contains('answer--picked')).toBe(true);
    // A visible tag beside the name, not only text for screen readers.
    expect(mine!.querySelector('.answer__name .answer__mine')?.textContent).toBe(' (your answer)');
    expect(mine!.querySelector('.sr-only')).toBeNull();
    expect(rows(el)[1]!.querySelector('.answer__mine')).toBeNull();
  });

  it('shows just the name, level and points: no group tag', () => {
    const { el } = answerList([line(0), line(1)], { question: 'Q1' });
    expect(el.querySelector('.tag')).toBeNull();
    expect(rows(el)[0]!.querySelector('button')!.textContent).toBe('Animal 0NT · 25');
  });

  it('opens a row to its description and Wikipedia link, in a new tab', () => {
    const wiki = 'https://en.wikipedia.org/wiki/Tiger';
    const { el } = answerList(
      [line(0, { description: 'A big cat.', wiki }), line(1, { wiki }), line(2)],
      { question: 'Q1' },
    );
    const [full, linkOnly, bare] = rows(el);
    const button = full!.querySelector('button')!;
    const panel = full!.querySelector<HTMLElement>('.answer__details')!;
    expect(panel.hidden).toBe(true);
    button.click();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(panel.hidden).toBe(false);
    expect(panel.textContent).toBe('A big cat.Read more on Wikipedia');
    const link = panel.querySelector('a')!;
    expect([link.href, link.target, link.rel]).toEqual([wiki, '_blank', 'noopener']);
    button.click();
    expect(panel.hidden).toBe(true);
    expect(linkOnly!.querySelector('.answer__details')!.textContent).toBe('Read more on Wikipedia');
    expect(bare!.querySelector('.answer__details')!.textContent).toBe('No details yet.');
  });

  it(`adds a search box past ${RESULTS_LIST.searchFrom} answers that filters as you type`, () => {
    expect(
      answerList(answers(RESULTS_LIST.searchFrom), { question: 'Q1' }).el.querySelector('input'),
    ).toBeNull();
    const list = [...answers(RESULTS_LIST.searchFrom), line(99, { name: 'Kākāpō' })];
    const { el } = answerList(list, { question: 'Q1' });
    const search = el.querySelector<HTMLInputElement>('input[type=search]')!;
    expect(search.getAttribute('aria-label')).toBe('Search the answers to Q1');
    search.value = 'kakapo'; // accents and case don't matter
    search.dispatchEvent(new Event('input'));
    expect(rows(el).map((r) => r.querySelector('.answer__name')!.textContent)).toEqual(['Kākāpō']);
    search.value = 'zebra';
    search.dispatchEvent(new Event('input'));
    expect(el.querySelector('.answer-list__empty')?.textContent).toBe('No answers match.');
    search.value = '';
    search.dispatchEvent(new Event('input'));
    expect(rows(el)).toHaveLength(list.length);
  });

  it('moves between rows with the arrow keys, Home and End', () => {
    const { el } = answerList(answers(4), { question: 'Q1' });
    document.body.append(el);
    const all = buttons(el);
    const press = (key: string) =>
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    all[0]!.focus();
    press('ArrowDown');
    expect(document.activeElement).toBe(all[1]);
    press('End');
    expect(document.activeElement).toBe(all[3]);
    press('ArrowDown'); // stays on the last
    expect(document.activeElement).toBe(all[3]);
    press('Home');
    expect(document.activeElement).toBe(all[0]);
    press('ArrowUp'); // stays on the first
    expect(document.activeElement).toBe(all[0]);
    el.remove();
  });

  it('with 150 answers, opens at the top with your answer highlighted where it falls', () => {
    const { el } = answerList(answers(150, 120), { question: 'Q1' });
    expect(rows(el)).toHaveLength(150);
    const box = el.querySelector<HTMLElement>('.answer-list__box')!;
    expect(box.scrollTop).toBe(0);
    expect(rows(el)[120]!.classList.contains('answer--picked')).toBe(true);
  });

  describe(`past ${RESULTS_LIST.virtualFrom} answers (a compiled prompt)`, () => {
    const n = 2000;
    const listRows = (el: HTMLElement) => [
      ...el.querySelectorAll<HTMLLIElement>('.answer-list__rows > .answer'),
    ];

    it('renders only the rows in view, and pins your answer above them', () => {
      const { el } = answerList(answers(n, 1500), { question: 'Q1' });
      expect(listRows(el).length).toBeGreaterThan(0);
      expect(listRows(el).length).toBeLessThan(100);
      const pinned = el.querySelector('.answer-list__pinned .answer--picked');
      expect(pinned?.textContent).toContain('Animal 1500 (your answer)');
      const list = el.querySelector<HTMLElement>('.answer-list__rows')!;
      expect(list.style.height).toBe(`${n * RESULTS_LIST.rowEstimatePx}px`);
      // Scrolled to the end: the last rows are rendered, the first are gone.
      const box = el.querySelector<HTMLElement>('.answer-list__box')!;
      box.scrollTop = n * RESULTS_LIST.rowEstimatePx - 300;
      box.dispatchEvent(new Event('scroll'));
      const names = listRows(el).map((r) => r.querySelector('.answer__name')!.textContent);
      expect(names).toContain(`Animal ${n - 1}`);
      expect(names).not.toContain('Animal 0');
    });

    it('says where each row sits in the whole list, and keeps the focused row through a scroll', () => {
      const { el } = answerList(answers(n), { question: 'Q1' });
      document.body.append(el);
      const first = listRows(el)[0]!;
      expect([first.getAttribute('aria-posinset'), first.getAttribute('aria-setsize')]).toEqual([
        '1',
        String(n),
      ]);
      const button = first.querySelector('button')!;
      button.focus();
      const box = el.querySelector<HTMLElement>('.answer-list__box')!;
      box.scrollTop = n * RESULTS_LIST.rowEstimatePx - 300; // a wheel or a swipe away
      box.dispatchEvent(new Event('scroll'));
      expect(button.isConnected).toBe(true);
      expect(document.activeElement).toBe(button);
      el.remove();
    });

    it('moves the keyboard past the rendered rows, scrolling as it goes', () => {
      const { el } = answerList(answers(n), { question: 'Q1' });
      document.body.append(el);
      el.querySelector<HTMLButtonElement>('.answer-list__rows .answer__row')!.focus();
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
      );
      expect(document.activeElement?.textContent).toContain(`Animal ${n - 1}`);
      el.remove();
    });

    it('shows one level at a time with the chips, or All, together with the search', () => {
      const list = answers(n).map((a, i) => (i % 2 ? { ...a, level: 4 as const } : a));
      const { el } = answerList(list, { question: 'Q1' });
      document.body.append(el); // so focus can move
      const chip = (code: string) =>
        [...el.querySelectorAll<HTMLButtonElement>('.level-chip')].find(
          (c) => c.textContent === code,
        )!;
      expect([...el.querySelectorAll('.level-chip')].map((c) => c.textContent)).toEqual([
        'All',
        'CR',
        'EN',
        'NT',
      ]);
      expect(chip('All').getAttribute('aria-checked')).toBe('true');
      chip('CR').click();
      expect(chip('CR').getAttribute('aria-checked')).toBe('true');
      expect(listRows(el).map((r) => r.querySelector('button')!.textContent)).toEqual([
        'Animal 0CR · 100',
      ]);
      chip('EN').click(); // one at a time: EN replaces CR
      expect(chip('CR').getAttribute('aria-checked')).toBe('false');
      expect(listRows(el).every((r) => r.querySelector('button')!.textContent.includes('EN'))).toBe(
        true,
      );
      // Arrow keys move the choice: Home is All again.
      chip('EN').dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      expect(chip('All').getAttribute('aria-checked')).toBe('true');
      expect(document.activeElement).toBe(chip('All'));
      const search = el.querySelector<HTMLInputElement>('input[type=search]')!;
      search.value = 'animal 1999';
      search.dispatchEvent(new Event('input'));
      chip('NT').click();
      expect(el.querySelector('.answer-list__empty')?.textContent).toBe('No answers match.');
      el.remove();
    });
  });
});

describe('teamCard', () => {
  const tiger = ANIMALS.get('tiger')!;
  const penguin = ANIMALS.get('penguin')!;
  const prompt: Prompt = {
    id: 'p',
    text: 'Name an animal with stripes that lives in Asia and hunts alone at night',
    answers: [],
  };
  const round = (animal: Animal | null, level: AnswerLevel | 0, list: AnswerLine[]): TeamRound => ({
    prompt,
    animal,
    answers: list,
    result: {
      promptId: 'p',
      timeMs: 1,
      match:
        animal && level
          ? { level, animalId: animal.id, strategy: 'exact', input: animal.display }
          : { level: 0, animalId: null, strategy: null, input: '' },
    },
  });

  it("names each prompt's rarest answer under yours, marked when it was yours", () => {
    const card = teamCard([
      round(tiger, 2, [line(0, { name: 'Okapi', level: 5, points: 100 }), line(1)]),
      round(tiger, 5, [line(0, { name: 'Tiger', level: 5, points: 100, picked: true })]),
      round(null, 0, [line(1)]),
    ]);
    const rarest = [...card.el.querySelectorAll('.team-card__rarest')].map((r) => r.textContent);
    expect(rarest).toEqual(['Rarest: Okapi', 'Rarest: Tiger (yours!)']);
  });

  it('shows the question over the animal, with level and points in their own column', () => {
    const { el } = teamCard([round(tiger, 4, []), round(null, 0, []), round(penguin, 1, [])]);
    const summaries = [...el.querySelectorAll('summary')];
    // Picture, question over answer, score: the score is the summary's own column.
    expect([...summaries[0]!.children].map((c) => c.className)).toEqual([
      'team-card__picture',
      'team-card__text',
      'team-card__score',
    ]);
    const text = summaries[0]!.querySelector('.team-card__text')!;
    expect(text.querySelector('.team-card__prompt')!.textContent).toBe(`Q1 · ${prompt.text}`);
    expect(text.querySelector('.team-card__name')!.textContent).toBe('Tiger');
    expect(summaries[0]!.querySelector('.team-card__score')!.textContent).toBe('EN · 85');
    expect(summaries[1]!.querySelector('.team-card__name')!.textContent).toBe('No match');
    expect(summaries[1]!.querySelector('.team-card__score')!.textContent).toBe('No match · 0');
    // A group answer is just its name: no tag.
    expect(summaries[2]!.querySelector('.team-card__name')!.textContent).toBe('Penguin');
    expect(el.querySelector('.tag')).toBeNull();
  });

  it('puts every picture, sprite or emoji, in the same fixed slot', () => {
    const { el } = teamCard([round(tiger, 4, []), round(null, 0, []), round(penguin, 1, [])]);
    const slots = [...el.querySelectorAll('summary')].map((s) => s.firstElementChild!);
    expect(slots.every((s) => s.classList.contains('team-card__picture'))).toBe(true);
    expect(slots.every((s) => s.querySelector('.portrait'))).toBe(true);
  });

  it('builds the answer list on first open, then scrolls to your answer each time', () => {
    const { el } = teamCard([round(tiger, 4, answers(30, 20))]);
    const details = el.querySelector('details')!;
    expect(details.querySelector('.answer-list')).toBeNull();
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    const list = details.querySelector('.answer-list')!;
    expect(list.getAttribute('aria-label')).toBe('All answers to Q1');
    expect(list.querySelector('img, .portrait')).toBeNull(); // names only
    details.open = false;
    details.dispatchEvent(new Event('toggle'));
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    expect(details.querySelectorAll('.answer-list')).toHaveLength(1);
  });
});
