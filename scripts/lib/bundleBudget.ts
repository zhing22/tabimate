// Which chunks a first visit runs, and whether they are within budget. Pure;
// scripts/check-bundle.ts reads the build's Vite manifest and prints the table.

/** One chunk in dist/.vite/manifest.json (build.manifest), keyed by its source. */
export interface ManifestChunk {
  readonly file: string;
  readonly isEntry?: boolean;
  readonly imports?: readonly string[];
  readonly dynamicImports?: readonly string[];
}

export type ViteManifest = Readonly<Record<string, ManifestChunk>>;

export type ChunkKind = 'entry' | 'initial' | 'lazy';

/** The keys given and everything they import statically, transitively. */
function withStaticImports(manifest: ViteManifest, keys: readonly string[]): Set<string> {
  const found = new Set<string>();
  const visit = (key: string) => {
    const chunk = manifest[key];
    if (found.has(key) || !chunk) return;
    found.add(key);
    chunk.imports?.forEach(visit);
  };
  keys.forEach(visit);
  return found;
}

/**
 * Each JavaScript chunk's kind: the entry (index.html's script), initial (what
 * the entry imports, and the eager chunks with what they import) or lazy.
 */
export function classifyChunks(
  manifest: ViteManifest,
  eagerSources: readonly string[],
): Map<string, ChunkKind> {
  const entries = Object.keys(manifest).filter((key) => manifest[key]?.isEntry);
  const initial = withStaticImports(manifest, [...entries, ...eagerSources]);
  const kinds = new Map<string, ChunkKind>();
  for (const [key, chunk] of Object.entries(manifest)) {
    if (!chunk.file.endsWith('.js')) continue;
    kinds.set(chunk.file, chunk.isEntry ? 'entry' : initial.has(key) ? 'initial' : 'lazy');
  }
  return kinds;
}

export interface Budget {
  readonly entryKb: number;
  readonly initialKb: number;
}

/** What breaks the budget, one line each (empty: within it). */
export function budgetProblems(entryKb: number, initialKb: number, budget: Budget): string[] {
  const problems: string[] = [];
  if (entryKb > budget.entryKb) {
    problems.push(`Entry chunk is ${entryKb.toFixed(1)} KB, over its ${budget.entryKb} KB budget.`);
  }
  if (initialKb > budget.initialKb) {
    problems.push(
      `Initial JS is ${initialKb.toFixed(1)} KB, over its ${budget.initialKb} KB budget.`,
    );
  }
  return problems;
}

/** The loading kit's PNG against its budget (BUNDLE_BUDGET.loadingKitKb), or null when within it. */
export function kitProblem(bytes: number, budgetKb: number): string | null {
  return bytes > budgetKb * 1024
    ? `Loading kit is ${(bytes / 1024).toFixed(1)} KB, over its ${budgetKb} KB budget.`
    : null;
}

/**
 * The largest name-prefix file (public/data/names/) against its budget
 * (BUNDLE_BUDGET.namesShardKb, gzipped), or null when within it.
 */
export function namesProblem(
  largest: { readonly file: string; readonly gzipBytes: number } | null,
  budgetKb: number,
): string | null {
  return largest && largest.gzipBytes > budgetKb * 1024
    ? `Name file ${largest.file} is ${(largest.gzipBytes / 1024).toFixed(1)} KB gzipped, over its ` +
        `${budgetKb} KB budget (npm run puzzles:compile splits big ones: run it again).`
    : null;
}

/**
 * The sprite atlases (v3 Step 10) against their budgets: how many images and
 * how many KB of art in all (raw PNG bytes), or null when within both.
 */
export function atlasProblems(
  pngBytes: readonly number[],
  budget: { readonly atlasCount: number; readonly artKb: number },
): string[] {
  const kb = pngBytes.reduce((sum, b) => sum + b, 0) / 1024;
  return [
    ...(pngBytes.length > budget.atlasCount
      ? [`${pngBytes.length} sprite atlases, over the ${budget.atlasCount} budget.`]
      : []),
    ...(kb > budget.artKb
      ? [`Sprite art is ${kb.toFixed(1)} KB, over its ${budget.artKb} KB budget.`]
      : []),
  ];
}
