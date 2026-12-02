// The day editor's calls to the dev server (scripts/vite/devDaysApi.ts).
import type { EncounterItem } from '@/core/types';
import type { DayJson, DayPromptJson, PreviewJson, PromptJson } from './model';

/** A draft of the day's encounters (scripts/encounters/dayDraft.ts). */
export interface EncounterDraftJson {
  readonly items?: readonly EncounterItem[];
  readonly problems?: readonly string[];
}

const BASE = '/__dev/v3/';

export interface Reply<T> {
  readonly ok: boolean;
  readonly body: T & { readonly message?: string };
}

async function call<T>(path: string, body?: unknown): Promise<Reply<T>> {
  const response = await fetch(BASE + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { ok: response.ok, body: (await response.json()) as Reply<T>['body'] };
}

export const api = {
  prompts: () => call<PromptJson[]>('prompts'),
  day: (date: string) => call<DayJson>(`day/${date}`),
  preview: (prompt: PromptJson, day: DayPromptJson) =>
    call<PreviewJson>('preview', { prompt, day }),
  savePrompt: (prompt: PromptJson) => call<object>(`prompt/${prompt.id}`, prompt),
  saveDay: (day: DayJson) => call<object>(`day/${day.date}`, day),
  compile: (date: string) => call<{ ok: boolean; lines: string[] }>(`compile/${date}`, {}),
  draftEncounters: (date: string, body: object) =>
    call<EncounterDraftJson>(`encounters/${date}`, body),
};
