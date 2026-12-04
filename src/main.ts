// Composition root: the only place that picks real implementations and wires
// config, core, data, services and ui together.
import { cosmeticsFor } from '@/config/cosmetics';
import './ui/styles/index.css';
import {
  DAY_BUNDLE_VERSIONED_FILES,
  EARLY_FETCH_GLOBAL,
  VERSIONED_DATA_FILES,
} from '@/config/data';
import { DIRECTORY_WAIT_MS } from '@/config/days';
import { dailyKey, msUntilNextReset } from '@/core/date';
import { createBus, type GameBus, type GameEvents } from '@/core/events';
import { emitCollected } from '@/core/collectionEvents';
import { createGameController } from '@/core/gameController';
import { puzzleAnimals } from '@/core/puzzleAnimals';
import type { DayArt } from '@/core/puzzleSource';
import type { AnimalLookup, Puzzle, RunState } from '@/core/types';
import { readDebugParams } from '@/debug/debugParams';
import { createAnimalDirectory, type Directory } from '@/data/animalDirectory';
import { createPuzzleSourceByDate, playsFromBundle } from '@/data/puzzleSourceByDate';
import { createNameFinder } from '@/data/nameFinder';
import { createJsonLoader } from '@/data/jsonLoader';
import { browserScheduler } from '@/services/browserScheduler';
import { createInstallOffer } from '@/services/install';
import { createProgressService } from '@/services/progress';
import { createLocalStorageAdapter } from '@/services/storage';
import { systemClock } from '@/services/systemClock';
import { createApp } from '@/ui/app';
import { startLoading } from '@/ui/loadingFlow';
import { createScreenHost } from '@/ui/host';
import { startLayout } from '@/ui/layout/shell';
import { watchMuteKey } from '@/ui/layout/muteKey';
import { errorScreen, noPuzzleScreen } from '@/ui/screens/message';
import { reloadForNewVersion } from '@/ui/newVersion';
import { watchViewport } from '@/ui/viewport';
import { startAudio, startHaptics } from '@/wiring/startAudio';
import { prefetchRecentFinds } from '@/wiring/prefetchPortraits';
import { journalPortraits, preloadScene, startScene, startStillScene } from '@/wiring/startScene';
import { startShare } from '@/wiring/startShare';
import { startStats } from '@/wiring/startStats';

const root = document.querySelector<HTMLElement>('#ui');
if (!root) throw new Error('index.html is missing #ui');

watchViewport();
startLayout();
// A lazy chunk that fails to load (a new version deployed mid-session) reloads
// the page once (ui/newVersion.ts); the run is saved, so nothing is lost.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  reloadForNewVersion();
});
// The Town, painted as soon as its small chunk arrives: the loading screen
// shows over the scene, not a blank sky. The live scene's code (Kaplay) starts
// downloading now too, alongside the day's data.
const still = startStillScene();
void preloadScene().catch(() => {}); // startScene reports a failure
const host = createScreenHost(root);
const clock = systemClock;
// ?debug=1 shows the debug panel; with it, ?date=YYYY-MM-DD plays that day's puzzle.
const debug = readDebugParams(location.search);
const key = debug.date ?? dailyKey(clock.now());
// One loader for all of public/, so each file is fetched once for puzzles and sprites.
// index.html has already started the day's files (scripts/vite/earlyFetch.ts);
// the files that must come from one build are loaded and checked together. A
// compiled day (v3 Step 6) carries its own animals, so its set leaves out animals.json.
const early = (window as unknown as Record<string, Record<string, Promise<Response>> | undefined>)[
  EARLY_FETCH_GLOBAL
];
const loader = createJsonLoader({
  baseUrl: import.meta.env.BASE_URL,
  early,
  versionedSet: playsFromBundle(key) ? DAY_BUNDLE_VERSIONED_FILES : VERSIONED_DATA_FILES,
});
const source = createPuzzleSourceByDate(loader);
const storage = createLocalStorageAdapter();
const progress = createProgressService(storage, clock);
/** What the traveller wears for the achievements unlocked so far (v3 Step 11). */
const wornCosmetics = () => cosmeticsFor(progress.getCollection().achievements.map((a) => a.id));
// Made at load: the browser's install prompt can fire before the game starts.
const install = createInstallOffer(storage, () => progress.getStats().history.length);
const reload = () => location.reload();
const shareUrl = () => new URL(import.meta.env.BASE_URL, location.origin).href;
// Player stats: the API on the live site, nothing in development (a run that
// failed to send last time is retried once now).
const playerStats = startStats(storage, shareUrl());

// The loading screen goes up at once: the day's number and theme come from the date.
const loading = startLoading(host, key);

async function load() {
  const puzzle = await source.getPuzzle(key);
  const [animals, dayArt]: [AnimalLookup, DayArt | null] = puzzle
    ? await Promise.all([source.getAnimals(key), source.getDayArt(key)])
    : [new Map(), null];
  // Animals beyond today's (the Journal, History, achievements), loaded as asked for.
  const directory = createAnimalDirectory({ loader, today: animals, todayArt: dayArt });
  // Pixel portraits of any animal: the loading card's walker, then the Journal.
  const portraits = journalPortraits(directory, loader, wornCosmetics);
  loading.loaded(animals, portraits);
  return { puzzle, animals, dayArt, directory, portraits };
}

/**
 * The catalogue with the journal's animals and this run's finds (for the sets
 * and achievements), or what the directory has after DIRECTORY_WAIT_MS.
 */
function collectionAnimals(directory: Directory, run: RunState): Promise<AnimalLookup> {
  const found = [
    ...run.results.flatMap((r) => (r.match.animalId ? [r.match.animalId] : [])),
    // Befriended in encounters: they join the journal too.
    ...run.encounterResults.flatMap((r) => (r.correct && r.animalId ? [r.animalId] : [])),
  ];
  const ids = [...Object.keys(progress.getCollection().journal), ...found];
  const late = new Promise<AnimalLookup>((resolve) =>
    setTimeout(() => resolve(directory.current(ids)), DIRECTORY_WAIT_MS),
  );
  return Promise.race([directory.lookup(ids), late]);
}

interface Game {
  readonly bus: GameBus;
  /** Today's sprites are loaded (or the scene couldn't start). */
  readonly ready: Promise<unknown>;
  /** Shows the start screen, or picks a saved run back up. */
  begin(): void;
}

type Loaded = Awaited<ReturnType<typeof load>>;

function play(day: Loaded & { readonly puzzle: Puzzle }): Game {
  const { puzzle, animals, dayArt, directory, portraits: stills } = day;
  const bus = createBus<GameEvents>({
    onError: (error, type) => console.error(`Listener for "${String(type)}" failed`, error),
  });
  const controller = createGameController({
    puzzle,
    animals,
    bus,
    clock,
    scheduler: browserScheduler,
  });
  bus.on('stateChanged', ({ state }) => progress.saveRun(state));
  // The journal's animals (the catalogue, finds from other days) load once
  // play is under way, not at start-up, and are ready by the results.
  const stopPrefetch = bus.on('answerMatched', () => {
    stopPrefetch();
    void directory.lookup(Object.keys(progress.getCollection().journal));
  });

  // The scene loads sprites for today's animals only, while the loading screen is up.
  // The results screen shows its sprites; without a scene it uses emoji.
  const scene = startScene(
    bus,
    puzzle,
    puzzleAnimals(puzzle, animals),
    loader,
    () => controller.getState(),
    dayArt,
    wornCosmetics(),
  );
  // The live scene covers the still; once it has its sprites the still goes.
  // Without a scene (no WebGL, or its code failed to load) the still stays.
  void scene.ready.then(
    () => still.dispose(),
    () => {},
  );
  const sound = startAudio(bus, storage, clock);
  if (sound) watchMuteKey(sound, (text) => host.announce(text));
  startHaptics(bus, storage);

  // The link is this site, whatever host serves it (dev, preview or the real domain).
  const sharing = startShare({
    puzzle,
    animals,
    portraits: scene.portraits,
    backdrops: scene.backdrops,
    url: shareUrl,
  });

  // Subscribe the UI before restoring, so it hears the restored run's events.
  const app = createApp({
    host,
    bus,
    controller,
    puzzle,
    animals,
    directory,
    knownName: createNameFinder(loader),
    tips: { seen: (id) => progress.tipSeen(id), markSeen: (id) => progress.markTipSeen(id) },
    clock,
    getStats: () => progress.getStats(),
    getCollection: () => progress.getCollection(),
    portraits: scene.portraits,
    backdrops: scene.backdrops,
    journalPortraits: stills,
    getStreakStatus: () => progress.streakStatus(),
    install,
    reload,
    share: sharing.share,
    saveImage: sharing.saveImage,
    dayStats: (dateKey) => playerStats.dayStats(dateKey),
    sound,
  });
  // One listener, in this order: record the run (streak, journal, achievements:
  // the sets need the journal's animals, from the directory), show results with
  // its streak, then announce what it added to the collection.
  bus.on('runFinished', (totals) => {
    // A reload of a finished run sends it again; the server keeps the first.
    playerStats.submit(puzzle, totals.results);
    const state = controller.getState();
    void collectionAnimals(directory, state).then((all) => {
      const collected = progress.completeRun(state, all);
      const run = { ...totals, stats: progress.getStats() };
      app.showResults(run);
      sharing.prepare(run);
      prefetchRecentFinds(stills, all, progress.getCollection().journal);
      if (collected) emitCollected(bus, collected, puzzle.date);
    });
  });
  return {
    bus,
    ready: scene.ready,
    begin() {
      const saved = progress.loadToday(puzzle.date);
      if (!(saved && controller.restore(saved))) app.showStart();
    },
  };
}

load()
  .then(async (day) => {
    const { puzzle, animals, directory } = day;
    const game = puzzle ? play({ ...day, puzzle }) : undefined;
    if (debug.enabled) {
      void directory.lookup([]); // the catalogue, for "Fill journal"
      const fillJournal = () => progress.fillJournal(directory.current([]));
      // Only with ?debug=1: the panel stays out of everyone else's download.
      void import('@/wiring/startDebug').then(({ startDebug }) =>
        startDebug({ bus: game?.bus, puzzle, animals, storage, dateKey: key, fillJournal }),
      );
    }
    if (game) {
      await loading.finish(game.ready);
      game.begin();
      return;
    }
    // A fixed target, so the countdown reaches zero instead of restarting at noon.
    const nextAt = clock.now().getTime() + msUntilNextReset(clock.now());
    const msUntilNext = () => nextAt - clock.now().getTime();
    host.show(noPuzzleScreen, { msUntilNext }, { reload });
  })
  .catch((error: unknown) => {
    console.error(error);
    host.show(
      errorScreen,
      { message: error instanceof Error ? error.message : String(error) },
      { reload },
    );
  });
