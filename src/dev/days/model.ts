// The day editor's data (dev/days.html, v3 Step 8): prompt sources and day
// sources as their JSON files hold them, and the edits the page makes to them.
// Pure: the page renders these and sends them to the dev API.
import type { EncounterItem } from '@/core/types';
import type { AnimalFilter } from '@/core/traits';

export interface PromptJson {
  readonly id: string;
  readonly text: string;
  readonly category: string;
  readonly difficulty: 'easy' | 'medium' | 'hard';
  readonly rule: AnimalFilter;
  readonly include?: readonly string[];
  readonly exclude?: readonly string[];
  readonly levels?: Readonly<Record<string, number>>;
  readonly specific?: boolean;
  readonly tags?: readonly string[];
}

export interface DayPromptJson {
  readonly promptId: string;
  readonly cr: readonly string[];
  readonly levels?: Readonly<Record<string, number>>;
}

export interface DayJson {
  readonly date: string;
  readonly draft?: boolean;
  readonly prompts: readonly DayPromptJson[];
  /** The wild encounters (v3 Step 9), and whether they still wait for review. */
  readonly encounters?: readonly EncounterItem[];
  readonly encountersDraft?: boolean;
}

export interface PreviewRow {
  readonly id: string;
  readonly display: string;
  readonly kind: 'group' | 'species';
  readonly level: number;
}

export interface PreviewJson {
  readonly reach: number;
  readonly levels: Readonly<Record<string, number>>;
  readonly rows: readonly PreviewRow[];
  readonly problems: readonly string[];
  readonly warnings: readonly string[];
}

/** A hand-set level (1-4), or none (null: back to the automatic one). */
export function withLevel(
  levels: Readonly<Record<string, number>> | undefined,
  id: string,
  level: number | null,
): Record<string, number> {
  const out = { ...(levels ?? {}) };
  if (level === null) delete out[id];
  else out[id] = level;
  return out;
}

/** A day prompt's CRs with this species added or taken away, at most `max`. */
export function toggleCr(day: DayPromptJson, id: string, max: number): DayPromptJson {
  const cr = day.cr.includes(id) ? day.cr.filter((c) => c !== id) : [...day.cr, id].slice(-max); // over the limit, the oldest pick goes
  return { ...day, cr };
}

/** The rows a search shows: names containing every word typed, at most `limit`. */
export function searchRows(rows: readonly PreviewRow[], query: string, limit: number) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = rows.filter((r) => words.every((w) => r.display.toLowerCase().includes(w)));
  return { shown: hits.slice(0, limit), more: Math.max(0, hits.length - limit) };
}

/** A day's slot set to a prompt: a new prompt starts with no CR or day levels. */
export function setSlot(day: DayJson, slot: number, promptId: string): DayJson {
  const prompts = [...day.prompts];
  prompts[slot] = { promptId, cr: [] };
  return { ...day, prompts };
}

/** "LC 12 · NT 40 · VU 120 · EN 180 · CR 1" from a preview's split. */
export const splitText = (levels: Readonly<Record<string, number>>) =>
  (['LC', 'NT', 'VU', 'EN', 'CR'] as const)
    .map((code, i) => `${code} ${levels[String(i + 1)] ?? 0}`)
    .join(' · ');
