// A small element builder for the day editor's dev page.

type Attrs = Readonly<Record<string, string | boolean | undefined>>;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Node | string | null | undefined)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === false || value === undefined) continue;
    node.setAttribute(name, value === true ? '' : value);
  }
  for (const child of children) if (child != null) node.append(child);
  return node;
}

/** A labelled field: "Text [input]". */
export const field = (label: string, control: HTMLElement) =>
  el('label', { class: 'field' }, el('span', {}, label), control);

/** An async handler for addEventListener, its promise handed off (errors go to the console). */
export const run =
  (handler: () => Promise<void>): (() => void) =>
  () => {
    handler().catch((error: unknown) => console.error(error));
  };
