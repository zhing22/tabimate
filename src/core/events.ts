import type { BiomeDef } from '@/config/biomes';
import type { Achievement } from './achievements/registry';
import type { Journal } from './journal/journal';
import type {
  AnimalId,
  DateKey,
  EncounterItem,
  EncounterResult,
  GameMode,
  Prompt,
  RoundResult,
  RunState,
} from './types';

export type Listener<T> = (payload: T) => void;

export interface Bus<M> {
  /** Returns a function that removes this listener. */
  on<K extends keyof M>(type: K, listener: Listener<M[K]>): () => void;
  off<K extends keyof M>(type: K, listener: Listener<M[K]>): void;
  emit<K extends keyof M>(type: K, payload: M[K]): void;
}

export interface BusOptions<M> {
  /**
   * Called when a listener throws. The other listeners still run, and so does
   * the code that emitted: one broken listener must not leave the game half
   * way through a transition. By default the error is rethrown on a microtask,
   * so it still reaches the console (and fails tests) without stopping the emit.
   */
  readonly onError?: (error: unknown, type: keyof M) => void;
}

const rethrowLater = (error: unknown): void =>
  queueMicrotask(() => {
    throw error;
  });

/** A tiny typed event bus. M maps each event name to its payload type. */
export function createBus<M>(options: BusOptions<M> = {}): Bus<M> {
  const onError = options.onError ?? rethrowLater;
  const listeners: { [K in keyof M]?: Set<Listener<M[K]>> } = {};

  const off = <K extends keyof M>(type: K, listener: Listener<M[K]>): void => {
    listeners[type]?.delete(listener);
  };

  return {
    on(type, listener) {
      const set = listeners[type] ?? new Set();
      set.add(listener);
      listeners[type] = set;
      return () => off(type, listener);
    },
    off,
    emit(type, payload) {
      // A copy, so listeners may unsubscribe (or subscribe) while being called.
      for (const listener of [...(listeners[type] ?? [])]) {
        try {
          listener(payload);
        } catch (error) {
          onError(error, type);
        }
      }
    },
  };
}

/** Everything the game tells the UI and the scene. Both only listen. */
export interface GameEvents {
  runStarted: { mode: GameMode; puzzleDate: DateKey; promptCount: number };
  /** A saved run was loaded; listeners redraw everything from `state`. */
  runRestored: { state: RunState };
  /** endsAt is epoch ms from the injected clock. */
  roundStarted: { index: number; prompt: Prompt; endsAt: number };
  /** The round's countdown started early (the player focused the box): its new deadline. */
  roundTimerStarted: { index: number; endsAt: number };
  answerMatched: { round: number; result: RoundResult };
  /** A guess matched nothing in the answer key. The round goes on; try again. */
  answerRejected: { round: number; input: string };
  /**
   * A guess is close to an answer but not its exact name. `suggestion` is that
   * animal's name; submitting it scores. The round goes on meanwhile.
   */
  answerSuggested: { round: number; input: string; suggestion: string };
  revealFinished: { index: number };
  biomeEntered: { biome: BiomeDef };
  /** A wild animal appeared and asks its question; endsAt is epoch ms from the injected clock. */
  encounterStarted: { index: number; total: number; item: EncounterItem; endsAt: number };
  /** Befriended (right) or fled (wrong, or time ran out). */
  encounterAnswered: {
    index: number;
    total: number;
    item: EncounterItem;
    result: EncounterResult;
  };
  /**
   * score is the day total, base times multiplier (the encounters; 1 without
   * any). base is the answers' points alone: how far the walk went.
   */
  runFinished: {
    results: readonly RoundResult[];
    encounterResults: readonly EncounterResult[];
    base: number;
    multiplier: number;
    score: number;
  };
  /** A finished run was added to the Field Journal (main.ts, after recording it). */
  journalUpdated: { journal: Journal; newlyFound: readonly AnimalId[] };
  /** One per achievement a finished run unlocked, in registry order. */
  achievementUnlocked: { achievement: Achievement; unlockedKey: DateKey };
  /** After every state change, e.g. so the run can be saved. */
  stateChanged: { state: RunState };
}

export type GameBus = Bus<GameEvents>;
