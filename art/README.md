# Tabimate art notes

How the code-drawn placeholder sprites look, and why. The rules for the
sprite pipeline itself (sheets, palettes, the meta.app redraw rule) are in
CLAUDE.md; this file is the art direction and each species' look.

## Direction

- **Cute.** A big head, a slim body (never a fat belly), a dark 2 x 2 eye
  with a glint, and a pink blush where it suits (`scripts/lib/placeholder/face.ts`).
- **Collectible.** Every species has something of its own (a mark, a shape,
  its colours), so each find feels new, not a recolour of its neighbour.
- **Bright** where the animal is (parrots), true to life where it isn't.
- Preview a contact sheet of every species before regenerating, and keep
  every frame inside 24 x 24 with a free pixel all round (a test checks).

## How a look is built

`npm run art:placeholders` draws each archetype from a body plan
(`scripts/lib/placeholder/plans.ts`, a registry). Hand-tuned plans colour
every pixel themselves instead of the generic lit-top shading; each slot
means something per plan, and a species' palette in `public/data/palettes.json`
(colours from the master palette) turns the slots into its colours. Species
that share a shape share an archetype and differ by palette.

The accent is usually the species' colour mark; a look that uses it for
something other than pink skips the blush.

## Looks by family

### Penguins (`penguin.ts`)

Stand and waddle on the ground. Slots: back, beak and feet, white front,
marks, eye.

- great-penguin: emperor, king. Yellow or orange ear patch and throat, long beak.
- crested-penguin: macaroni, rockhopper. Yellow brow plumes, red eyes.
- brush-penguin: Adélie, gentoo, chinstrap, little, yellow-eyed. A mark round the eye.
- penguin: African, Humboldt, Galápagos. Face stripe, chest band, pink eye patch.

### Bears (`bear.ts`)

Slots: fur, far legs and belly, muzzle, pattern, eye; the nose is outline-dark.

- bear: brown, American black, polar. One fur, a lighter muzzle.
- panda: black legs, shoulder band, ears and eye patches on white.
- chest-mark-bear: Asian black, sun, sloth. A pale or orange chest V, a shoulder ruff.
- spectacled-bear: cream rings round the eyes running to the throat.

### Sharks (`shark.ts`, on `marine.ts`)

Cute and chunky: a big round head tapering to a forked tail, a large
swept-back dorsal, a smile over a pale lower jaw with only a thin pale belly
strip, spaced gill stripes, a blush.

- shark: great white, bull, mako, blue, nurse, Greenland.
- tiger-shark: stripes over the back.
- hammerhead: the hammer, an eye at its tip.
- filter-shark: whale shark (white spots), basking shark. A wide mouth at the front.

### Whales (`whale.ts`, on `marine.ts`)

Countershaded, flukes beating.

- rorqual: blue, fin, minke. Throat pleats.
- humpback-whale: long white flipper, knobbly head.
- right-whale: bowhead, right, gray. No dorsal, pale patches.
- orca: tall dorsal, white eye patch, grey saddle.
- sperm-whale: the square head, wrinkles.
- beluga: white, a round melon.
- narwhal: the tusk, a mottled back.

### Elephants (`elephant.ts`)

A curled, swinging trunk, pale toenails, a tufted tail.

- elephant: African. Huge ears, long curved tusks.
- forest-elephant: rounder ears, straight tusks, darker.
- asian-elephant: small ears, twin-domed head, arched back, pink freckles.

### Rabbits and hares (`rabbit.ts`)

Hopping, ears tilting back in the air, pink ear insides and nose.

- rabbit: European. White cottontail.
- pygmy-rabbit: tiny, short ears, no white tail.
- hare: European and Arctic. Long legs, long black-tipped ears.
- snowshoe-hare: big pale feet.

### Small mammals (`critter.ts`, looks in `critterLooks.ts`, parts in `critterParts.ts` and `critterCoats.ts`)

A slim body scurrying on short legs (a bounce each step), a big round head
set off from the body by a shadow crescent, the cute eye, blush, a pink nose
and a pale chin. Slots: fur, far legs and markings (shadow), belly and pale
marks (highlight), ear insides, nose and blush (accent), the glint (eye);
black marks are outline-dark. Species within a look differ by palette.

- small-mammal: mice (and the database's rodents and shrews). Big round
  pink-lined ears, long thin pink tail. House mouse grey, wood mouse brown.
- rat: bigger, longer snout, smaller ears, thick scaly pink tail.
- hamster: round, no snout or tail, white chest, stuffed cheek pouches.
- guinea-pig: a white loaf with a ginger patch, no tail.
- squirrel: tufted ears, a plume curling up over its back with a pale
  frosted edge. Red squirrel rusty orange, grey squirrel grey.
- flying-squirrel: big dark eyes, a flat tail, the gliding fold along its side.
- marmot: sits up on its hind legs, paws at the chest, a dark-tipped tail
  (prairie dog sandy, alpine marmot brown).
- chinchilla: soft grey, big pink-lined ears, big eyes, a fluffy curled tail.
- mole-rat: naked and pink, wrinkles, a tiny eye, white buck teeth.
- beaver: dark brown, orange buck teeth, a flat crosshatched paddle tail.
- porcupine: dark, long pale-tipped quills sweeping back over it.
- capybara: big barrel body, blunt snout, tiny ears, no tail.
- hedgehog: a spiky dome of dark spines with pale tips over a low tan face
  (the four-toed hedgehog grey spines and a white face).
- pangolin: rows of overlapping scales, a low head, a thick scaled tail.
- armadillo: a banded shell with a pale rim, low head, pointed ears, a banded tail.
- meerkat: sits up, dark smudges round the eyes, a dark-tipped tail.
- small-carnivore: the weasel (the database's mustelids and mongooses).
- badger: grey, dark legs and belly, a white face with black eye stripes.
- honey-badger: black, a silver cape from crown to rump.
- raccoon: grey, the black mask with pale brows, a black-ringed tail.
- red-panda: rusty red, dark legs, white cheeks and brow spots, a ringed tail.
- tasmanian-devil: black, big pink-lined ears, a white band across the
  chest and a white spot on the rump.
- opossum (the database's opossums): pale grey, a white face with dark
  rings round the eyes, bare dark ears, a long naked pink tail.

### Kangaroos (`kangaroo.ts`) and koalas (`koala.ts`)

Kangaroos are laid out pixel by pixel and hop: tall pink-lined ears, a big
round head, a dark nose on a short muzzle, a slim upright chest with little
paws, a round thigh set off by a shadow edge, a long flat foot, a thick
tail on the ground that swings up in the air.

- marsupial: the red kangaroo (and the kangaroo group): rusty red, white
  belly and a pale jaw. Days compiled before the other looks existed draw
  every kangaroo with it.
- grey-kangaroo: the eastern grey: soft grey, white belly, a joey peeking
  out of the pouch.
- western-grey-kangaroo: brown with a dark, sooty face.
- koala: a chunky grey body on stubby legs, a white chest, a big round head,
  two huge round ears full of white fluff, the big dark nose.

### Primates (`primate.ts`, looks in `apeLooks.ts` and `monkeyLooks.ts`)

Four stances: knuckle (apes: sloping back, long front arms), monkey (on all
fours, a tail), lemur (an arched tail), upright (gibbons, arms raised). Tails
are a registry (`primateTail.ts`).

- gorilla: silver saddle, crest.
- chimpanzee: big ears.
- orangutan: Bornean. Cheek pads, shaggy hair.
- sumatran-orangutan: Sumatran, Tapanuli. A pale beard.
- snow-monkey: Japanese macaque. Red face, snow on its head.
- macaque: rhesus. Orange rump.
- proboscis: droopy nose, pot belly.
- mandrill: red and blue muzzle.
- snub-nosed: golden mane, blue face.
- howler: golden mantle, beard, gripping tail.
- squirrel-monkey: white mask, black muzzle, yellow legs.
- tamarin: lion mane.
- ring-tailed-lemur: banded tail, eye mask.
- ruffed-lemur: black-and-white and red ruffed. A ruff, a dark muzzle.
- mouse-lemur: tiny, big ears.
- aye-aye: huge ears, a long finger.
- lar-gibbon: white hands.
- siamang: throat sac.

### Parrots (`parrot.ts`, looks in `parrotLooks.ts`)

Bright. Perched upright with a folded wing, or flying with a broad beating
wing; a chunky hooked beak.

- macaw: scarlet (white face, yellow wing band), hyacinth (cobalt, yellow eye ring).
- budgie: yellow face, cheek spot, barred wing.
- cockatiel: yellow crest and face, orange cheek.
- cockatoo: sulphur-crested. Yellow crest.
- kea: orange underwing, seen as it flaps.
- lorikeet: rainbow. Blue head, orange chest and beak.
- grey-parrot: African grey. Red tail, pale face.
- kakapo: flightless, moss green, an owl-like face disc.

### Birds (`avian.ts`, looks in `avianLooksPrey.ts`, `avianLooksGround.ts`, `avianLooksFlightless.ts`, `avianLooksSmall.ts`, `avianLooksWater.ts`)

Bright. A look is data: a pose (perched upright, or standing with legs and a
neck), a beak (`avianParts.ts`: short, hook, big hook, dagger, needle,
sword, flat, pouch, big, puffin, shoe, down-curved, bent), a tail (short,
long, forked, fan, train), a crest (`avianCrests.ts`: tuft, crown, quills,
casque, ear tufts, plume, spiky), which slot colours the head, neck, beak and
legs, and marks (`avianMarks.ts`: breast, cap, mask, moustache, throat,
pouch, owl disc, eye ring, cheek, wing bar, spots, ruff, wattle). On the
ground a bird steps with its wing folded; in the air it beats a broad wing
(a wader's legs trail); on water it floats. Flightless birds walk.

- Birds of prey: eagle (pale head and tail), crested-eagle (harpy,
  Philippine), falcon (moustache), vulture (bare coloured head, ruff), hawk
  (bright tail), osprey (eye mask), owl and horned-owl (face disc, ear tufts).
- Waders: flamingo (pink legs, bent beak), crane (red crown), crowned-crane
  (golden crown), secretarybird (quills), stork, heron (plume), shoebill,
  lapwing (crest, bright legs).
- Flightless: ostrich (bare neck, pale plumes; emu, rhea), cassowary (casque,
  wattle, blue neck), kiwi and spotted-kiwi, peacock (crown, a train with
  eyespots; lyrebird), turkey (fan, wattle, bare head), dodo.
- Small birds: songbird (breast and cap: robins, sparrow, blue tit),
  starling (spots), crested-songbird (jay, cardinal, hoatzin, crowned pigeon,
  roadrunner), hummingbird and swordbill (gorget), kingfisher (kookaburra),
  magpie (long tail: raven, quetzal), swallow (forked tail), woodpecker and
  crested-woodpecker (red cap), hornbill (casque), toucan.
- Sea and water birds: puffin and tufted-puffin (great auk), gull and
  hooded-gull (black-headed and laughing gulls, tern), albatross, booby (blue
  feet), frigatebird (red pouch), duck (coloured head) and fancy-duck
  (mandarin, wood duck), swan, goose (chinstrap), pelican.

## Art specs: scenery (v3 Step 11)

Real scenery art replaces the code-drawn placeholders one piece at a time. Export a PNG at
exactly the size below to `public/assets/scenery/<path>.png` and add `<path>` to
`public/assets/scenery/manifest.json` (the game only asks for listed art; a PNG of the wrong
size is ignored with a console warning, and validate-data fails on a listed file that is
missing). Pixel art at 1x, the master palette, no anti-aliasing; the scene scales it up.

| Piece | Path | Size (w x h) | Notes |
| --- | --- | --- | --- |
| Biome far layer | `biomes/<biome>/far` | 320 x 90 | Tiles left to right seamlessly; its bottom edge is the horizon (walk line y = 150). Parallax 0.2. |
| Biome mid layer | `biomes/<biome>/mid` | 320 x 110 | Tiles seamlessly; parallax 0.5. |
| Biome ground | `biomes/<biome>/ground` | 32 x 40 | Tiles seamlessly; its row 10 is the walk line. Stays opaque. |
| Border ground tile | `borders/<from>-<to>/ground` | 32 x 40 | Across the whole border segment, instead of the two grounds fading. |
| Border gateway | `borders/<from>-<to>/gateway` | as its placeholder (scene/borders/) | Stands on the walk line at the border's middle, where the outfit changes. |
| Landmark | `landmarks/<art>` | as its placeholder (scene/landmarks/registry.ts) | `<art>` from config/landmarks.ts; stands at the bottom of its layer's band. |

Biome ids: town, grassland, forest, rocky-hills, rainforest, wetland, snowy-peak.

The traveller is 16 x 24 per frame, 4 walk frames: a body, then an outfit (colours and a few
details) and a hat over the top 5 rows, all in `scene/traveller/`; achievement cosmetics add a
few pixels on the hat or outfit layer. Background animals reuse their species' sheets,
recoloured in the biome's muted tones with no outline, at half (far) or three-quarter (mid) size.
