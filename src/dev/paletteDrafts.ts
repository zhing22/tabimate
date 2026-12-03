// Dev only (dev/palettes.html, v3 Step 10): the proposed palettes from
// npm run palettes:auto, each with what it was made from. Edit loads one into
// the editor; Approve saves the editor's colours for it (palettes.json and the
// animal's curated.json entry), Reject drops it for good. Through the dev
// server's art API (scripts/vite/devArtApi.ts).
import type { HexColour } from '@/config/colour';

interface Draft {
  readonly display: string;
  readonly colours: readonly string[];
  readonly pattern?: readonly string[];
  readonly palette: readonly HexColour[];
}

export interface DraftHooks {
  /** Shows a draft's colours in the editor, to tune before approving. */
  edit(id: string, palette: readonly HexColour[]): void;
  /** The editor's colours now, when it is showing this draft; else null. */
  colours(id: string): readonly HexColour[] | null;
}

const API = '/__dev/art/drafts';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '') =>
  Object.assign(document.createElement(tag), { textContent: text });

function swatches(palette: readonly string[]): HTMLElement {
  const row = el('span');
  row.className = 'swatches';
  for (const hex of palette) {
    const s = el('span');
    s.className = 'swatch';
    s.style.background = hex;
    s.title = hex;
    row.append(s);
  }
  return row;
}

async function decide(id: string, approve: boolean, palette?: readonly HexColour[]) {
  const response = await fetch(`${API}/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ approve, ...(palette ? { palette } : {}) }),
  });
  return ((await response.json()) as { message?: string }).message ?? String(response.status);
}

function row(id: string, draft: Draft, hooks: DraftHooks, done: (note: string) => void) {
  const item = el('li');
  const made = `${draft.colours.join(', ')}${draft.pattern ? ` · ${draft.pattern.join(', ')}` : ''}`;
  const button = (label: string, act: () => Promise<string> | void) => {
    const b = el('button', label);
    b.type = 'button';
    b.addEventListener(
      'click',
      () => void Promise.resolve(act()).then((note) => note && done(note)),
    );
    return b;
  };
  item.append(
    swatches(draft.palette),
    ` ${draft.display} (${made}) `,
    button('Edit', () => hooks.edit(id, draft.palette)),
    button('Approve', () => decide(id, true, hooks.colours(id) ?? draft.palette)),
    button('Reject', () => decide(id, false)),
  );
  return item;
}

/** Lists the drafts in `root`, refreshing after each decision. */
export async function mountPaletteDrafts(root: HTMLElement, hooks: DraftHooks): Promise<void> {
  const status = el('p');
  const list = el('ul');
  const refresh = async (note = '') => {
    const body = (await (await fetch(API)).json()) as { drafts?: Record<string, Draft> };
    const drafts = Object.entries(body.drafts ?? {});
    status.textContent = `${note ? `${note}. ` : ''}${drafts.length} drafts to review (npm run palettes:auto).`;
    list.replaceChildren(...drafts.map(([id, d]) => row(id, d, hooks, (n) => void refresh(n))));
  };
  root.replaceChildren(el('h2', 'Palette drafts'), status, list);
  await refresh();
}
