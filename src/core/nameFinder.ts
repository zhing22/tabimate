/**
 * Whether a guess names a real animal at all (v3 Step 7): its display name, or
 * null. For a guess that fits none of today's answers, so the game can say it
 * is an animal, just not one for this prompt. data/nameFinder.ts reads the
 * name-prefix shards. Never rejects: an unknown or unreachable name is null.
 */
export type NameFinder = (guess: string) => Promise<string | null>;
