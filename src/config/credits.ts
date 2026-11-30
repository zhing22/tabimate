// The About page's credits (ui/screens/about.ts): every data source, asset and
// library the game is built on, with its credit line and licence. A registry:
// a new source is one more entry. The database build's sources are listed in
// db/sources/README.md too.

export interface Credit {
  readonly name: string;
  /** What the game uses it for. */
  readonly use: string;
  /** The credit line, as its authors ask for it. */
  readonly credit: string;
  readonly licence: string;
  readonly url: string;
}

export const CREDITS: readonly Credit[] = [
  {
    name: 'Wikipedia',
    use: 'Animal descriptions, adapted from English Wikipedia articles. Each one links to its article ("Read more on Wikipedia").',
    credit: 'Text from English Wikipedia, by its contributors.',
    licence:
      'CC BY-SA 4.0. Our edited descriptions are shared under the same licence, CC BY-SA 4.0.',
    url: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    name: 'Wikidata',
    use: 'Animal names, scientific names, the tree of life, conservation status and ranges.',
    credit: 'Wikidata, by its contributors.',
    licence: 'CC0 1.0 (public domain).',
    url: 'https://www.wikidata.org/',
  },
  {
    name: 'EltonTraits 1.0',
    use: 'What birds and mammals eat, and when they are active.',
    credit:
      "Wilman, H., Belmaker, J., Simpson, J., de la Rosa, C., Rivadeneira, M. M. and Jetz, W. (2014). EltonTraits 1.0: Species-level foraging attributes of the world's birds and mammals. Ecology 95: 2027.",
    licence: 'No copyright or proprietary restrictions.',
    url: 'https://doi.org/10.1890/13-1917.1',
  },
  {
    name: 'GBIF',
    use: 'Which continents animals live on, counted from wild occurrence records.',
    credit: 'GBIF.org, from records shared by its publishing institutions.',
    licence: 'CC0 1.0 and CC BY 4.0, depending on the dataset.',
    url: 'https://www.gbif.org/',
  },
  {
    name: 'Pixelify Sans',
    use: 'The pixel font.',
    credit: 'The Pixelify Sans Project Authors.',
    licence: 'SIL Open Font License 1.1.',
    url: 'https://github.com/eifetx/Pixelify-Sans',
  },
  {
    name: 'KAPLAY',
    use: 'The game engine behind the scene.',
    credit: 'The KAPLAY contributors.',
    licence: 'MIT License.',
    url: 'https://kaplayjs.com/',
  },
];

/** A line under the credits: the descriptions' licence, in plain words. */
export const DESCRIPTIONS_NOTE =
  'The animal descriptions are adapted from Wikipedia under CC BY-SA 4.0, and our versions are shared under the same licence: you may reuse them if you credit Wikipedia and share alike.';
