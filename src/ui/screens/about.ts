// The About page: what Tabimate is built on, with every source's credit line
// and licence (config/credits.ts). A full-screen page like the Journal.
import { CREDITS, DESCRIPTIONS_NOTE, type Credit } from '@/config/credits';
import { card } from '../components/card';
import { pageTitle, type PageActions } from '../components/pageHeader';
import { focus, h } from '../dom';
import type { Screen } from '../host';
import { openPage } from '../layout/page';

export type AboutActions = PageActions;

const creditItem = (c: Credit) =>
  h(
    'li',
    { class: 'credit' },
    h('h3', { class: 'credit__name' }, c.name),
    h('p', { class: 'credit__use' }, c.use),
    h('p', { class: 'credit__line' }, c.credit),
    h(
      'p',
      { class: 'credit__licence' },
      `${c.licence} `,
      h('a', { href: c.url, target: '_blank', rel: 'noopener' }, 'Website'),
    ),
  );

export const aboutScreen: Screen<Record<string, never>, AboutActions> = (root, _props, actions) => {
  const heading = pageTitle('about-title', 'About');
  const shown = card({
    className: 'card--journal about',
    title: heading,
    back: () => actions.close(),
    body: [
      h('p', { class: 'about__intro' }, 'Tabimate is a daily animal journey. It is built on:'),
      h('ul', { class: 'credits' }, ...CREDITS.map(creditItem)),
      h('p', { class: 'about__note' }, DESCRIPTIONS_NOTE),
    ],
  });
  root.append(shown.el);
  const closePage = openPage(shown.el, () => actions.close());
  focus(heading);
  return () => closePage();
};
