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
- mammoth: the woolly mammoth (and the database's mammoths). Reddish brown,
  shaggy locks hanging from the belly and chin, a high domed head and
  shoulder hump, little ears, great tusks sweeping down and curling up.

### Rabbits and hares (`rabbit.ts`)

Hopping, ears tilting back in the air, pink ear insides and nose.

- rabbit: European. White cottontail.
- pygmy-rabbit: tiny, short ears, no white tail.
- hare: European and Arctic. Long legs, long black-tipped ears.
- snowshoe-hare: big pale feet.

### Small mammals (`critter.ts`, looks in `critterLooks*.ts`, parts in `critterParts.ts` and `critterCoats*.ts`)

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
- wolverine: dark brown, a pale tan band along its side and a pale brow, a
  fluffy tail.
- badger: grey, dark legs and belly, a white face with black eye stripes.
- honey-badger: black, a silver cape from crown to rump.
- raccoon: grey, the black mask with pale brows, a black-ringed tail.
- red-panda: rusty red, dark legs, white cheeks and brow spots, a ringed tail.
- tasmanian-devil: black, big pink-lined ears, a white band across the
  chest and a white spot on the rump.
- opossum (the database's opossums): pale grey, a white face with dark
  rings round the eyes, bare dark ears, a long naked pink tail.
- wombat (and the database's wombats): a chunky brown barrel low on its legs,
  no tail, a big bare dark nose on a pale muzzle.
- sugar-glider (and the database's Petaurus): pale grey, a black stripe
  from the brow down the back, big dark eyes, big pink ears, the gliding fold.
- quokka: sits up, round and brown, small round ears, a smile.
- numbat: rusty red, white bands across the lower back, a black stripe
  through the eye, a bushy plume of a tail.
- monotreme: the short-beaked echidna (and the echidna group): a dome of
  pale dark-tipped spines, a dark tube of a snout. western-long-beaked-echidna:
  darker, a long snout.
- platypus: brown, a flat dark duck bill, a flat tail.
- otter: the Eurasian otter (and the otter group): long and low, a thick
  tapering tail, a pale whiskered muzzle. north-american-river-otter: lighter.
  giant-otter: dark, a cream throat blotch.
- sea-otter: sits up holding a clam on its chest, a pale grey head.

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

### Bigger mammals (`beast.ts`, looks in `beastLooks*.ts`, parts in `beastEars.ts`, `beastTails.ts`, `beastMarks.ts`, `beastStances.ts`)

On four legs that step (or, for sea lions and walruses, propped on front
flippers with the hind ones fanned behind), a neck as long as the look wants,
a big round head that rises over the back (heavy grazers carry it low and
forward), set off by a shadow crescent, the cute eye and blush. Cats have
flat faces (a pale muzzle inside the head, a pink nose); dogs and the rest a
muzzle. Slots: fur, far legs and dark marks (shadow), belly, muzzle and pale
marks (highlight), ear insides, pink noses and blush (accent), the glint
(eye); black marks are outline-dark. Every species has a palette of its own.

- mammal: the plain look, for every mammal with no look of its own (about
  2,000 in the database): brown, round ears, a bushy tail, a pale belly.
- cougar: plain tawny, a pale muzzle with a dark whisker patch, a
  dark-tipped tail curling up.
- lynx: pale, faint spots, black ear tufts, a pale ruff on the cheeks, a
  black-tipped bob tail.
- serval: golden, black spots, huge tall ears, long legs, a ringed tail.
- caracal: red-gold, plain, black ear tufts, black tear lines.
- ocelot: tawny with dark chains of rosettes, a cheek stripe, a ringed tail.
- sand-cat: pale sand, a big head with wide, low ears, faint stripes.
- dingo: ginger, white socks, chest and tail tip.
- wild-dog: the African wild dog. Patches of black, tan and white, big round
  dark ears, a black muzzle, a white tail tip.
- hyena (and the database's hyenas): sandy, a high shoulder and sloping
  back, dark spots, a bristly mane, a black muzzle.
- thylacine: sandy, black stripes across the back and rump, a stiff tail.
- bison: a great dark hump and head, a beard, short black horns, the rump
  paler.
- yak: dark, a shaggy skirt, a hump, long pale horns, a grey muzzle.
- muskox: dark, a long coat almost to the ground, a pale saddle and socks,
  pale horns across the brow that sweep down and hook up.
- wild-boar (and the database's Sus): dark brown, bristles along the back, a
  long snout, little pale tusks.
- warthog (and the database's warthogs): grey, a long dark mane, white
  whiskery cheeks, warts, big tusks curving up, the tail held straight up.
- pygmy-hippo: slate, round, short legs, a broad muzzle, pink cheeks, a sheen
  on its back.
- llama: white with a brown patch, a long neck, banana ears.
- alpaca: fawn, fluffy, a pom-pom topknot.
- vicuna: cinnamon, slim and long-legged, a white bib and belly.
- pronghorn: tan, white belly, rump and throat bands, black prongs, a black
  cheek patch.
- okapi: chocolate, a pale face, dark and white stripes across the rump and
  legs.
- anteater (and the database's anteaters): grey, a long thin snout, a black
  band edged in white over the shoulder, white front feet, a great flag of a
  tail.
- aardvark: pinkish, long pink-lined ears, a long snout with a pink tip, a
  thick tail.
- sloth (and the database's sloths): a pale round face with a dark mask back
  from the eye and a smile, a brown throat, shaggy, long pale claws.
- walrus: propped on its flippers, pinkish brown, whiskers, long white tusks.
- sea-lion (and the database's eared seals): sleek dark brown, a long neck,
  little ears, whiskers.
- seal: the harbour seal (and the seal group), on the beast plan's flipper
  stance (`beastLooksSeals.ts`): dappled grey, whiskers. grey-seal: a long
  Roman nose, blotched. leopard-seal: a big head, black spots. weddell-seal:
  dark with silver blotches. harp-seal: silver, a dark harp saddle and
  muzzle. southern-elephant-seal: big and brown, a drooping trunk.
  hawaiian-monk-seal: plain grey, a pale belly.

The big ones. Generic family looks (`big-cat`, `canine`, `hoofed`,
`deer`, `antelope`, `camel`, `rhino`, `hippo`) are what the catalogue's
groups, and the database animals under them, draw with.

- big-cat: the plain big cat, tawny with a dark tail tip, like a lioness.
- lion: a shaggy brown mane round the head and over the chest, a tufted tail.
- tiger: orange with black stripes, white cheeks, stripes on the brow, a
  ringed tail.
- snow-leopard: pale grey, dark rosettes, a long thick tail curling up.
- cheetah: pale and slim, long legs, solid black spots, black tear lines.
- leopard: golden with rosettes.
- jaguar: deep gold, stocky with a big head, rosettes with spots inside.
- clouded-leopard: grey-tan, big cloudy blotches, short legs, a thick tail.
- canine: the plain wild dog (and the wolf group's database animals): grey,
  a pale chin, a bushy tail.
- grey-wolf: grey, a dark saddle, a pale mask, a dark-tipped brush.
- red-wolf: tawny-brown, a dark saddle.
- ethiopian-wolf: red, a long snout, a white throat and chest.
- red-fox (and the fox group): orange, black socks and ears, a white chin and
  a white-tipped brush.
- arctic-fox: all white, small round ears.
- fennec-fox: cream, enormous ears.
- kit-fox: silver-grey, big ears, a black-tipped tail.
- gray-fox: grey, rusty sides, a black stripe down the back.
- hoofed: a plain brown horse-like animal, for the days compiled before
  these looks.
- plains-zebra (and the zebra group): broad black stripes with brown shadow
  stripes between, a plain white face with a black muzzle, an upright mane.
- grevys-zebra: thin dense stripes, a white belly, big round ears.
- mountain-zebra: a white belly, a dewlap.
- giraffe: a long neck, orange patches parted by a pale network, pale legs,
  ossicones with dark tufts.
- malayan-tapir (and the tapir group): black with a white saddle, a short
  drooping trunk, white-rimmed ears.
- bairds-tapir: grey with pale cheeks. south-american-tapir: brown with a
  dark crest of a mane. mountain-tapir: woolly and dark, white lips.
- deer: the red deer (and the deer group): red-brown, high branching antlers.
- moose: dark, broad flat antlers, a long drooping nose, a dewlap, a shoulder
  hump, pale legs.
- reindeer: grey-brown, a white neck, big sweeping antlers with a brow tine.
- white-tailed-deer: tawny, antlers curving forward, a white flag of a tail.
- roe-deer: red, small antlers, a white rump and chin.
- fallow-deer: white spots, flat antlers. chital: bright rufous, rows of
  white spots, three-tined antlers.
- antelope: the plain antelope (and the antelope group): tan, white belly,
  short curved black horns.
- springbok: a dark flank band, a white face with a dark eye stripe, lyre
  horns.
- impala: two-toned, long lyre horns.
- wildebeest: the blue wildebeest. Slate grey, a sloping back, a dark mane
  and beard, cow-like horns.
- greater-kudu: thin white stripes, big ears, tall spiral horns.
- gemsbok: grey, a black-and-white face, a flank stripe, long straight horns.
- saiga-antelope: pale, a bulbous drooping nose, short pale horns.
- sable-antelope: black, a white belly and face stripe, long scimitar horns.
- addax: white, a brown forelock, long twisted horns.
- camel: the dromedary (and the camel group): one hump. bactrian-camel:
  darker, two humps, a shaggy neck.
- rhino: the white rhino (and the rhinoceros group): grey, a square lip, the
  head held low, a neck hump, two ivory horns.
- black-rhino: darker, a hooked lip, the head held higher, two long horns.
- indian-rhinoceros: one horn, armour folds studded with bumps.
- sumatran-rhinoceros: red-brown and hairy, two small horns.
- javan-rhinoceros: dark slate, one small horn, armour folds.
- hippo: grey, a barrel on short legs, a huge wide muzzle with nostrils on
  top, pink cheeks and belly.

### Lizards (`lizard.ts`, looks in `lizardLooks*.ts`, tails in `lizardTails.ts`, marks in `lizardMarks.ts`)

A low body on four splayed legs stepping in a diagonal gait, a long tail
sweeping behind, a big round head with the cute eye, blush and a smile
curling up. Slots: scales, far legs and dark marks (shadow), belly and pale
marks (highlight), the frill, tongue and blush (accent), the glint (eye).

- lizard: the plain lizard (and the lizard group, and the database's
  salamanders): green, a pale belly.
- green-iguana: green, a spiky crest, a dewlap, a pale cheek scale, a banded
  tail.
- marine-iguana: dark slate, a spiky crest, white salt crusted on its head,
  red cheeks.
- gila-monster: beaded black and orange blotches, a fat banded tail.
- frilled-lizard: brown, a great ribbed orange frill round its neck.
- thorny-devil: tan and red, spikes all over, the knob of a false head.
- komodo-dragon (and the database's monitors): grey, a long snout, a yellow
  forked tongue flicking.
- tuatara (and its order): olive, a white spiny crest, pale speckles.
- veiled-chameleon (and the database's chameleons): green, a tall casque,
  yellow bands, a curled tail.
- panther-chameleon: blue, red bars, a white side stripe, a small casque.
- leopard-gecko: yellow with black spots, a fat white-banded tail.
- tokay-gecko: blue-grey with orange spots, sticky pale toes, a banded tail.
- gecko (the database's geckos): sandy, a big head, faint spots.

### Crocodiles and salamanders (on the lizard plan, `lizardLooksCrocs.ts`, `lizardLooksSalamanders.ts`)

- reptile: the plain crocodile (and the crocodile group, and the database's
  reptiles without a look): green, a long toothy grin, scutes along the back.
- saltwater-crocodile: slate, dark tail bands. nile-crocodile: bronze, dark
  spots. american-crocodile: pale grey, a narrow snout. mugger-crocodile:
  brown, a broad short snout.
- gharial: a long thin snout with the knob on its tip.
- american-alligator: black, a broad rounded snout.
- spectacled-caiman: olive-yellow, the ridge between its eyes.
- amphibian: the plain newt (and the salamander group, and the database's
  amphibians without a look): green, a yellow belly.
- axolotl: pink, red feathery gills, a white fin along the back.
- chinese-giant-salamander (and the giant salamander group): flat and
  brown, mottled, a wrinkled fold along the side. japanese-giant-salamander:
  more mottled. hellbender: grey, folds.
- olm: pale and slender, tiny eyes, red gills.
- fire-salamander: black with bold yellow blotches.
- great-crested-newt: dark, a jagged crest, an orange belly.

### Snakes (`snake.ts`, looks in `snakeLooks.ts` and `snakeSpecies.ts`)

A body waving along the ground from a tapering tail, the neck rising to a
big round head with the cute eye, blush and a smile, a forked tongue
flicking out. Each look sets the thickness, how high the head is held and a
pattern along the body.

- snake: the plain snake (and the snake group, and the database's
  caecilians): tan, a yellow belly.
- king-cobra (and the database's Naja): its hood spread behind the raised
  head, pale bands.
- black-mamba (and the database's mambas): slim and grey, an inky black mouth.
- reticulated-python (and the database's pythons): thick, a black net with
  white spots.
- green-anaconda: the thickest, olive with black ovals.
- inland-taipan: brown, a glossy dark head.
- eastern-diamondback-rattlesnake: pale-edged diamonds, the rattle raised
  and shaking.
- boa-constrictor: pale, dark saddles turning red towards the tail.
- grass-snake: olive, a yellow-and-black collar, dark side bars.
- viper (the database's vipers): a big head, a zigzag down the back.

### Turtles and tortoises (`turtle.ts`, looks in `turtleLooks.ts`)

A shell with its pattern of scutes and a pale rim, a big round head poking
out on its neck with the cute eye, blush and a smile. Sea turtles paddle
with long front flippers under a flat shell; tortoises plod on stumpy legs
under a high dome, neck stretched out. Slots: the shell (base), its seams
and dark marks (shadow), skin, rim and pale marks (highlight), blush
(accent), the glint (eye).

- turtle (the database's turtles): a pond turtle, brown shell, green skin,
  little legs.
- green-sea-turtle (and the sea turtle group): olive-green scutes, cream skin.
- hawksbill-turtle: amber tortoiseshell streaked dark, a hooked beak.
- leatherback-turtle: dark and leathery, ridges along it, white flecks.
- loggerhead-sea-turtle: red-brown shell, a big yellow-orange head.
- olive-ridley-sea-turtle: dark olive, grey skin. kemps-ridley-sea-turtle:
  small and grey.
- tortoise (and the tortoise group): the plain tortoise, a brown dome of
  scutes.
- galapagos-tortoise: a huge slate dome, its neck stretched far out.
- aldabra-giant-tortoise: dark brown, a very high dome.
- african-spurred-tortoise: sandy scutes with dark centres, a spur on the
  thigh.
- hermanns-tortoise: yellow scutes, each with a black blotch.
- gopher-tortoise: tan, flatter, a broad shovel foot.

### Butterflies (`butterfly.ts`, looks in `butterflyLooks.ts`)

Two pairs of wings spread in a V over a slim body, each rimmed dark so they
read apart, beating in the flap tag and resting together upright while
perched (walk); a round head with the cute eye, blush and clubbed antennae.
Slots: the wings (base), the body, veins and borders (shadow), pale spots
and bands (highlight), blush (accent), the glint (eye).

- butterfly (the database's butterflies and moths; the butterfly group in
  the monarch's colours): yellow, a soft border, a pale spot.
- monarch-butterfly: orange, a black vein, a black border dotted with white.
- queen-alexandras-birdwing: long narrow black forewings with a turquoise
  band, turquoise hindwings, a yellow body.
- menelaus-blue-morpho: brilliant blue, a black border with white dots.
- painted-lady: orange, black forewing tips with white spots, a dotted
  hindwing border.
- atlas-moth: huge rusty wings, each with a white window, pale borders.
- luna-moth: pale green, an eyespot on every wing, a white furry body, long
  tails trailing from its hindwings.

### Bats (`bat.ts`), rays (`ray.ts`), jellyfish (`jelly.ts`), crabs (`crab.ts`)

Bats: a furry body, a big head with the cute face, membrane wings with a
scalloped trailing edge fanned up behind them in flight (flap), folded like a
cloak on the ground (walk).

- bat (and the bat group): brown, tall pink-lined ears.
- grey-headed-flying-fox (and the flying fox group): grey, a fox face, an
  orange collar, dark wings. indian-flying-fox: brown, a golden mantle.
  large-flying-fox: black, a red mantle.
- common-vampire-bat: a leaf nose, two little fangs.
- little-brown-bat: tiny, huge ears. mexican-free-tailed-bat: grey, its tail
  free of the wings.

Rays, seen from above at a slant: a wide disc whose wing tips rise and fall,
a pale rim of belly, a whip of a tail, the cute face at the front.

- ray (and the ray group, and the database's rays and skates): grey, a barb.
- giant-oceanic-manta-ray: black, broad wings, horn-like head fins, white
  shoulders. spotted-eagle-ray: dark with white spots, a duck snout.
  common-stingray: a round brown disc, a barbed tail.

Jellyfish: a domed bell with a scalloped rim that pulses, the cute face on
it, tentacles and frilly arms waving.

- jellyfish (and the group, and the database's jellies, corals and
  anemones): magenta. portuguese-man-o-war (and the database's
  siphonophores): a pale floating bladder with a ruffled magenta crest, long
  blue tentacles. moon-jellyfish: pale, four pink rings, a short fringe.
  lions-mane-jellyfish: red, long tentacles. box-jellyfish: cyan, a square
  bell, long corner tentacles.

Crabs, from the front: a wide shell with a blush and smile, big eyes on
stalks, a claw held up at each side snapping, legs splayed out.

- crab (and the group, and the database's decapods): orange.
- red-king-crab: red, spiky. japanese-spider-crab: a small spotted body on
  very long legs. coconut-crab: purple, huge claws. blue-crab: an olive shell
  with side spines, blue legs and claws, red claw tips.

### Octopuses, squid and the nautilus (`cephalopod.ts`)

A big round head with the cute face and arms that curl and wave.

- octopus: the common octopus (and the octopus group, and the database's
  cuttlefish): brown, mottled. giant-pacific-octopus: big, red, wrinkled.
  greater-blue-ringed-octopus: yellow, ringed in blue. mimic-octopus: banded
  brown and white.
- giant-squid: red, a tall mantle with fins on top, two long clubbed
  tentacles.
- chambered-nautilus: a white coiled shell striped red, its head and many
  tentacles peeking out.

### Frogs and toads (`frog.ts`)

Squat and round, hopping (squat, crouch, leap with the hind leg kicked
straight, land), a big eye bulging on top, a wide smile.

- frog: the American bullfrog (and the frog group): green, a round eardrum.
- strawberry-poison-dart-frog: red, blue legs, black flecks.
- red-eyed-tree-frog: green, red eyes, blue flanks barred with yellow,
  orange toes.
- common-frog: brown, spotted, a dark mask through the eye.
- african-clawed-frog: flat and grey, tiny eyes on top, black claws.
- goliath-frog: big and dark brown. cane-toad: warty, a big gland behind the
  eye. common-toad: warty orange-brown.

### Insects, spiders and scorpions (`insect.ts`, looks in `insectLooks*.ts`, wings in `insectWings.ts`)

A head, thorax and abdomen in a row, legs stepping in turn (a spider's
arching high over it), antennae, the cute face and a smile; wings that buzz
in flight or fold over the back.

- insect: the plain one for the database's insects: brown, clear wings.
- bee: the honey bee (and the bee group): golden with black stripes, a
  brown thorax, a stinger. buff-tailed-bumblebee: round and black, yellow
  bands, a white tail.
- european-mantis: green, a long neck, folded praying arms.
- desert-locust: yellow with dark flecks, a big jumping hind leg.
- emperor-dragonfly: a green thorax, a long blue tail with a black line,
  long clear wings.
- ant: the bullet ant (and the ant group): dark red-brown, a thin waist,
  elbowed antennae. red-wood-ant: a red head and thorax on black.
- beetle (and the beetle group): a dome of hard wing cases.
  hercules-beetle: olive cases with black spots, a long horn.
  european-stag-beetle: chestnut cases, great antler jaws.
  seven-spot-ladybird: a red dome with black spots, white cheeks.
  sacred-scarab: black and gleaming, rolling its ball.
- spider: the goliath birdeater (and the spider group): big, hairy, brown.
  southern-black-widow: glossy black, a red hourglass. peacock-spider: a
  raised fan of blue and orange. european-garden-spider: orange, a white
  cross.
- scorpion: the emperor scorpion (and the scorpion group): black, big claws,
  its tail curled over its back to a red sting. deathstalker: yellow,
  slender claws.

### Lobsters, shrimp and krill (`shrimp.ts`), starfish and blobs (`star.ts`)

Shrimp: a carapace and a curving tail of segments ending in a fan that
flicks, an eye up on a stalk with the cute face, long antennae sweeping
back, legs stepping.

- crustacean: the plain shrimp, for the database's crustaceans: sandy orange.
- american-lobster (and the database's lobsters): dark blue-green, big
  claws, orange antennae, legs and claw tips.
- antarctic-krill (and the database's krill): small, see-through pink, big
  eyes.
- peacock-mantis-shrimp (and the database's mantis shrimps): green with blue
  bands, orange legs, its pink clubs folded under its head.

Starfish stand up and face us: a disc with two big eyes, two blushes and a
smile, arms all round that rock as it walks.

- animal: a soft round lilac blob with the same face, for any animal with no
  class and no look of its own.
- starfish (the database's sea stars): orange, five bumpy arms.
- crown-of-thorns-starfish: purple, a wide disc, many short spiny arms with
  orange tips.

### Fish (`finfish.ts`, looks in `finfishLooks*.ts`, parts in `finfishFins.ts`, `finfishMouths.ts`, `finfishMarks.ts`, `finfishShapes.ts`)

Swimming, facing right, bobbing as the tail beats (on land, in a bubble,
they keep swimming): a round body with a darker back and a pale belly, a
big eye with a glint, a pink blush, a little smile, a paddling side fin.
Slots: scales (base), the back, far fins and dark marks (shadow), belly and
pale marks (highlight), the species' colour mark or the blush (accent), the
glint (eye); black marks are outline-dark. Dolphins and sea cows are fish
looks too; seals are beast looks and rays have their own plan.

- fish: the plain look, for every fish with no look of its own (about
  12,000 in the database): blue, a forked tail.
- clownfish (and the database's clownfish): orange, three white bands edged
  in black, a round tail and fin.
- lionfish (and the database's Pterois): cream with red stripes, long red
  spines, a great fan of striped side fins.
- goldfish: orange, round, a pale gold double fan of a tail.
- piranha: silver-grey with spangles, a red belly, a toothy underbite.
- anglerfish (and the database's anglerfish): brown, a huge toothy gape, a
  glowing yellow lure arching over it.
- blobfish (and the database's fatheads): pink, a soft drooping nose and a
  frown.
- barracuda (and the database's barracudas): long and silver, dark bars,
  scattered black spots, a jutting jaw with a fang.
- dolphin: the bottlenose (and the dolphin group): grey, a short beak, a
  curved fin, flat flukes, a smile. short-beaked-common-dolphin: a yellow
  hourglass. amazon-river-dolphin: pink, a long thin beak, a round melon.
  rissos-dolphin: blunt, pale, scarred. hectors-dolphin: small, a round
  black fin, a black face. spinner-dolphin: slim, a long beak. vaquita: dark
  rings round its eyes, dark lips.
- atlantic-cod: olive-brown, speckled, a pale side line, three back fins, a
  chin barbel.
- west-indian-ocean-coelacanth (and the database's coelacanths): deep blue
  with white spots, fleshy lobed fins like little legs, an extra tail lobe.
- sirenian: the dugong (and the sea cow group): chubby and pale, a whiskery
  round muzzle, flukes. west-indian-manatee (and the manatee group): grey, a
  flat round paddle of a tail. amazonian-manatee: dark, a pale chest patch.
  west-african-manatee: brownish. stellers-sea-cow: huge, dark brown, its
  bark-like skin wrinkled.
- sawfish: the smalltooth sawfish. A shark's shape and a long toothed saw.
- salmon: silver, a pink stripe, black spots on the back, the little fatty
  fin.
- tuna: a dark blue back and silver belly, crescent fins, yellow finlets.
- swordfish (and the database's billfish): dark back, a long flat sword, a
  tall sickle fin, a crescent tail.
- sunfish: a great round grey body, tall fins above and below, a frilled
  edge for a tail.
- electric-eel: long, dark and wavy, an orange throat and belly, a fin along
  its underside, a spark crackling over its head.
- eel (the database's eels and morays): long and wavy, brown, a fin along
  its back.
- seadragon: the leafy seadragon. Slim and yellow, a tube of a snout, a tail
  curling down, green leafy lobes swaying all over.
- catfish (the database's catfish): long and brown, whiskers.
- flatfish (the database's flatfish): a flat disc fringed with fin, orange
  spots, both eyes on top.

### Primates (`primate.ts`, looks in `apeLooks.ts`, `monkeyLooks.ts` and `nightPrimateLooks.ts`)

Four stances: knuckle (apes: sloping back, long front arms), monkey (on all
fours, a tail), lemur (an arched tail), upright (gibbons, arms raised). Tails
are a registry (`primateTail.ts`).

- gorilla: silver saddle, crest.
- chimpanzee: big ears.
- bonobo: black, a black face with pink lips.
- orangutan: Bornean. Cheek pads, shaggy hair.
- sumatran-orangutan: Sumatran, Tapanuli. A pale beard.
- snow-monkey: Japanese macaque. Red face, snow on its head.
- macaque: rhesus. Orange rump.
- proboscis: droopy nose, pot belly.
- mandrill: red and blue muzzle.
- snub-nosed: golden mane, blue face.
- howler: golden mantle, beard, gripping tail.
- squirrel-monkey: white mask, black muzzle, yellow legs.
- titi (the database's titi monkeys): fluffy red-brown, a pale brow band, a
  ruff round its cheeks, a bushy tail.
- tamarin: lion mane.
- ring-tailed-lemur: banded tail, eye mask.
- ruffed-lemur: black-and-white and red ruffed. A ruff, a dark muzzle.
- mouse-lemur: tiny, big ears.
- aye-aye: huge ears, a long finger.
- lar-gibbon: white hands.
- siamang: throat sac.
- slow-loris (and the database's slow lorises): golden, a dark patch round
  the eye, a white stripe between the eyes, a dark stripe over the crown and
  back, no tail.
- tarsier (and the database's tarsiers): tiny, a big head with enormous
  eyes, big pink-lined ears, a thin tail curling up.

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
