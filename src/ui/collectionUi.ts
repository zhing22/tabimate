// The collection's part of the UI: the Field Journal, Achievements and
// History screens, and toasts for achievements (tap one to open its page)
// and new journal animals. Driven by bus events; reads the
// saved collection through an injected getter (main.ts passes progress), and
// the animals each page shows through the animal directory (core/animalDirectory.ts:
// the catalogue, today's animals and finds from other days).
import type { Collection } from '@/core/collection';
import { dailyKey } from '@/core/date';
import type { GameBus } from '@/core/events';
import { isInJournal, journalSize } from '@/core/journal/journal';
import type { Portraits } from '@/core/portrait';
import type { Stats } from '@/core/streak';
import type { Clock } from '@/core/clock';
import type { AnimalDirectory } from '@/core/animalDirectory';
import type { AnimalId, AnimalLookup, RoundResult } from '@/core/types';
import { createToaster } from './components/toaster';
import type { Delay } from './frames';
import type { ScreenHost } from './host';
import { pageOpen, sceneHidden } from './layout/shell';
import { createScreenLoader, type OpenScreen } from './screenLoader';

// The collection pages load on first open (screenLoader.ts): they are not needed to play.
const loadJournal = () => Promise.all([import('./screens/journal'), import('./journalView')]);
const loadAchievements = () =>
  Promise.all([import('./screens/achievements'), import('./achievementsView')]);
const loadHistory = () => import('./screens/history');
const loadAbout = () => import('./screens/about');

export interface CollectionUiDeps {
  readonly host: ScreenHost;
  readonly bus: GameBus;
  /** Today's animals. */
  readonly animals: AnimalLookup;
  /** Animals beyond today's; without one, the pages show today's animals only. */
  readonly directory?: AnimalDirectory | undefined;
  readonly getCollection: () => Collection;
  readonly getStats: () => Stats;
  readonly clock: Clock;
  readonly portraits?: Portraits | undefined;
  readonly delay?: Delay | undefined;
  /** Shared with the results, so only the screen asked for last shows. */
  readonly openScreen?: OpenScreen | undefined;
  /** True while a wild encounter is on screen: toasts wait for it too. */
  readonly inEncounter?: (() => boolean) | undefined;
}

const animalsText = (n: number) => (n === 1 ? '1 new animal' : `${n} new animals`);

export function createCollectionUi(deps: CollectionUiDeps) {
  const { host, bus } = deps;
  const directory = deps.directory ?? { lookup: () => Promise.resolve(deps.animals) };
  const journalIds = () => Object.keys(deps.getCollection().journal);
  const historyIds = () =>
    deps.getStats().history.flatMap((day) => (day.animalIds ?? []).filter((id) => id !== null));
  // Toasts show over the scene: they wait while a reveal, an encounter or a
  // pop-up is open, or the scene is hidden.
  const toaster = createToaster(
    host.toasts,
    deps.delay,
    () => host.hasOverlay || deps.inEncounter?.() === true || pageOpen() || sceneHidden(),
  );
  const stops = [
    bus.on('journalUpdated', ({ newlyFound }) => {
      if (newlyFound.length === 0) return;
      toaster.show({
        icon: '📖',
        title: 'Field Journal',
        text: `${animalsText(newlyFound.length)} added`,
      });
    }),
    bus.on('achievementUnlocked', ({ achievement }) =>
      toaster.show({
        icon: achievement.icon,
        title: achievement.name,
        text: achievement.description,
        openLabel: 'Open achievements',
        // Back from the page goes to the screen the toast showed over.
        open: () => ui.openAchievements(lastBack, achievement.id),
      }),
    ),
  ];

  // The start or results screen last shown: where a tapped toast's page goes back to.
  let lastBack: () => void = () => {};
  const open = deps.openScreen ?? createScreenLoader();

  const ui = {
    /** Opens the journal; closing it (`back`) shows the screen it was opened from. */
    openJournal(back: () => void) {
      const load = () => Promise.all([loadJournal(), directory.lookup(journalIds())]);
      open(load, ([[{ journalScreen }, { journalTabs }], animals]) => {
        const collection = deps.getCollection();
        host.show(
          journalScreen,
          {
            tabs: journalTabs(animals, collection),
            found: journalSize(collection.journal),
            total: animals.size,
            portraits: deps.portraits,
          },
          { close: back },
        );
      });
    },
    /** Opens the Achievements page, at one achievement if given; `back` as for the journal. */
    openAchievements(back: () => void, focusId?: string) {
      const load = () => Promise.all([loadAchievements(), directory.lookup(journalIds())]);
      open(load, ([[{ achievementsScreen }, { badgeSections }], animals]) => {
        const stats = deps.getStats();
        const record = { history: stats.history, stats, animals };
        host.show(
          achievementsScreen,
          { sections: badgeSections(deps.getCollection(), record), focusId },
          { close: back },
        );
      });
    },
    /** Opens the history calendar; `back` as for the journal. */
    openHistory(back: () => void) {
      const load = () => Promise.all([loadHistory(), directory.lookup(historyIds())]);
      open(load, ([{ historyScreen }, animals]) =>
        host.show(
          historyScreen,
          {
            stats: deps.getStats(),
            animals,
            todayKey: dailyKey(deps.clock.now()),
          },
          { close: back },
        ),
      );
    },
    /** Opens the About page (sources and credits); `back` as for the journal. */
    openAbout(back: () => void) {
      open(loadAbout, ({ aboutScreen }) => host.show(aboutScreen, {}, { close: back }));
    },
    /**
     * The start, results and summary screens' Journal, Achievements and History
     * tiles: closing a page returns to `back`.
     */
    links(back: () => void) {
      lastBack = back;
      return {
        journal: () => ui.openJournal(back),
        achievements: () => ui.openAchievements(back),
        history: () => ui.openHistory(back),
        about: () => ui.openAbout(back),
      };
    },
    /** A first-ever find: not in the saved journal, nor answered earlier today. */
    isNewToJournal(id: AnimalId, earlier: readonly RoundResult[]): boolean {
      return (
        !isInJournal(deps.getCollection().journal, id) &&
        !earlier.some((r) => r.match.animalId === id)
      );
    },
    destroy() {
      for (const stop of stops) stop();
      toaster.destroy();
    },
  };
  return ui;
}
