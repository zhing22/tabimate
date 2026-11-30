# db/sources

Third-party data files the database build reads (`npm run db:traits`), committed
so every machine builds the same result. Never edited: replace a file with a newer
download and update its row here.

| File | What | Source | Downloaded | Licence |
| --- | --- | --- | --- | --- |
| `EltonTraits/MamFuncDat.txt` | Diet, foraging and activity of the world's mammals (tab-separated) | EltonTraits 1.0, Ecological Archives E095-178 | 2026-11-27 | No copyright or proprietary restrictions; cite the paper below |
| `EltonTraits/BirdFuncDat.txt` | Diet, foraging and activity of the world's birds (tab-separated) | as above | 2026-11-27 | as above |
| `EltonTraits/MamFuncDatSources.txt`, `BirdFuncDatSources.txt` | The references behind each value | as above | 2026-11-27 | as above |
| `EltonTraits/default.htm`, `metadata.htm` | The archive's description and metadata (licence terms, column definitions) | as above | 2026-11-27 | as above |

Citation (shown on the game's About page, `src/config/credits.ts`):

> Wilman, H., Belmaker, J., Simpson, J., de la Rosa, C., Rivadeneira, M. M. and
> Jetz, W. (2014). EltonTraits 1.0: Species-level foraging attributes of the
> world's birds and mammals. _Ecology_ 95: 2027.

The body-mass columns cite their own sources (Smith et al. 2003, Dunning 2007);
the build does not use them.

Data fetched over the network (Wikidata, Wikipedia, GBIF) is not kept here: it is
cached in `db/cache/` (not committed) and credited on the About page too.
