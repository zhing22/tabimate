# Answer gaps

Written by npm run content:gaps over 81197 database animals and 363 prompts: 5313797 possible answers, 0 answers accepted by default.

Answers: what the compiler accepts (the rule, its inferred groups, include and exclude, untypeable names and groups with nothing to draw left out), before the answer cap. Possible: playable animals that pass every condition whose data is there, with the deciding trait unknown. Accepted by default: answers the game takes only because a trait is missing (a rule with `not` passes on missing data), so a wrong one can count. A possible answer missing two traits counts under each; "settled by it alone" counts those it is the only one missing from.

## Traits to fill, by popularity band

| Trait | Possible answers | Settled by it alone | top 1k | 1k-5k | 5k-20k | rest |
| --- | --- | --- | --- | --- | --- | --- |
| colours | 1397095 | 1241856 | 10809 | 71338 | 267508 | 1047440 |
| habitat | 1229242 | 1229242 | 15229 | 61983 | 237040 | 914990 |
| continent | 630554 | 565719 | 3806 | 7721 | 24010 | 595017 |
| diet | 594049 | 570962 | 4965 | 17423 | 62149 | 509512 |
| pattern | 389206 | 389206 | 4119 | 19819 | 74310 | 290958 |
| iucn | 242103 | 231050 | 2461 | 6009 | 15448 | 218185 |
| class | 156509 | 23886 | 1898 | 1911 | 3973 | 148727 |
| blueSource | 155243 | 4 | 1210 | 7927 | 29722 | 116384 |
| venomous | 126201 | 111121 | 1488 | 5806 | 21767 | 97140 |
| longLegs | 92542 | 90588 | 1416 | 5795 | 22736 | 62595 |
| nocturnal | 79528 | 73667 | 895 | 2910 | 9810 | 65913 |
| migrates | 78008 | 78008 | 990 | 3964 | 14862 | 58192 |
| tail | 69463 | 67509 | 237 | 767 | 2167 | 66292 |
| horns | 64946 | 64946 | 490 | 1875 | 7012 | 55569 |
| flies | 52275 | 42505 | 325 | 959 | 2994 | 47997 |
| shell | 51890 | 51890 | 200 | 891 | 3042 | 47757 |
| pouch | 51688 | 51688 | 176 | 811 | 2965 | 47736 |
| legs | 50775 | 48187 | 283 | 631 | 2353 | 47508 |
| extinct | 44354 | 39689 | 585 | 1291 | 3144 | 39334 |
| gills | 28493 | 14407 | 127 | 376 | 1463 | 26527 |
| eggs | 28262 | 26308 | 149 | 643 | 2306 | 25164 |
| feathers | 1365 | 1365 | 19 | 26 | 42 | 1278 |

## Traits to fill, by class

| Trait | insect | fish | bird | no class | mammal | reptile | amphibian | mollusc |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| colours | 455249 | 235888 | 227308 | 35172 | 130008 | 110322 | 88578 | 65628 |
| habitat | 404784 | 209600 | 205616 | 18832 | 115242 | 98240 | 78768 | 54656 |
| continent | 293870 | 100442 | 23844 | 77414 | 31104 | 39845 | 24266 | 23869 |
| diet | 213790 | 118125 | 60236 | 40402 | 30616 | 35202 | 44307 | 32814 |
| pattern | 126463 | 65565 | 63976 | 9770 | 36317 | 30680 | 24610 | 18230 |
| iucn | 135511 | 18820 | 16472 | 20519 | 12419 | 6742 | 5410 | 14890 |
| class | 0 | 0 | 0 | 156509 | 0 | 0 | 0 | 0 |
| blueSource | 50584 | 26212 | 25257 | 3908 | 14450 | 12260 | 9842 | 7292 |
| venomous | 24876 | 39375 | 12859 | 5896 | 14715 | 7218 | 9846 | 7292 |
| longLegs | 25299 | 13125 | 25434 | 3908 | 7348 | 6140 | 4923 | 3646 |
| nocturnal | 25299 | 13125 | 8526 | 7815 | 7335 | 6140 | 4923 | 3646 |
| migrates | 25299 | 13125 | 12851 | 1954 | 7351 | 6140 | 4923 | 3646 |
| tail | 50598 | 103 | 9 | 5861 | 32 | 2 | 361 | 7292 |
| horns | 25299 | 13125 | 8 | 1954 | 7132 | 6140 | 4923 | 3646 |
| flies | 21914 | 13125 | 9 | 11724 | 26 | 2 | 0 | 3646 |
| shell | 25299 | 13125 | 8 | 1954 | 13 | 5764 | 0 | 3008 |
| pouch | 25299 | 13125 | 8 | 1954 | 13 | 1 | 4923 | 3646 |
| legs | 14 | 9 | 33 | 9058 | 62 | 21221 | 24 | 16190 |
| extinct | 22535 | 2633 | 3732 | 6220 | 2582 | 1626 | 763 | 2402 |
| gills | 6 | 5 | 16 | 5862 | 26 | 2 | 9846 | 7292 |
| eggs | 2 | 13125 | 1 | 3908 | 26 | 5725 | 0 | 3646 |
| feathers | 0 | 50 | 0 | 937 | 0 | 0 | 0 | 0 |

## Answers accepted only because data is missing

None.

## Prompts, most possible answers first

| Prompt | Text | Answers | Possible | Top missing trait | By default |
| --- | --- | --- | --- | --- | --- |
| migrates | Name an animal that migrates | 0 | 78008 | migrates (78008) | 0 |
| long-legs | Name an animal with long legs | 137 | 77871 | longLegs (77871) | 0 |
| pattern-mask | Name an animal with a face mask | 4 | 77843 | pattern (77843) | 0 |
| pattern-bands | Name an animal with bands | 11 | 77841 | pattern (77841) | 0 |
| pattern-spots | Name an animal with spots | 33 | 77841 | pattern (77841) | 0 |
| stripes | Name an animal with stripes | 18 | 77841 | pattern (77841) | 0 |
| pattern-mottled | Name an animal with mottled markings | 23 | 77840 | pattern (77840) | 0 |
| pigment-blue | Name an animal with a true blue pigment | 0 | 77624 | blueSource (77624) | 0 |
| black-and-white | Name an animal that is black and white | 34 | 77622 | colours (77622) | 0 |
| black-and-yellow | Name an animal that is black and yellow | 4 | 77622 | colours (77622) | 0 |
| blue-and-yellow | Name an animal that is blue and yellow | 2 | 77622 | colours (77622) | 0 |
| mostly-orange | Name an animal that is mostly orange | 20 | 77622 | colours (77622) | 0 |
| mostly-pink | Name an animal that is mostly pink | 8 | 77622 | colours (77622) | 0 |
| mostly-purple | Name an animal that is mostly purple | 0 | 77622 | colours (77622) | 0 |
| mostly-red | Name an animal that is mostly red | 8 | 77622 | colours (77622) | 0 |
| orange-and-black | Name an animal that is orange and black | 5 | 77622 | colours (77622) | 0 |
| red-and-black | Name an animal that is red and black | 1 | 77622 | colours (77622) | 0 |
| mostly-blue | Name an animal that is mostly blue | 11 | 77621 | colours (77621) | 0 |
| structural-blue | Name an animal whose blue comes from the structure of its feathers or scales, not a pigment | 13 | 77619 | blueSource (77619) | 0 |
| mostly-yellow | Name an animal that is mostly yellow | 31 | 77618 | colours (77618) | 0 |
| mostly-green | Name an animal that is mostly green | 32 | 77615 | colours (77615) | 0 |
| mostly-white | Name an animal that is mostly white | 115 | 77610 | colours (77610) | 0 |
| mostly-black | Name an animal that is mostly black | 101 | 77609 | colours (77609) | 0 |
| mostly-grey | Name an animal that is mostly grey | 154 | 77599 | colours (77599) | 0 |
| mostly-brown | Name an animal that is mostly brown | 249 | 77586 | colours (77586) | 0 |
| habitat-cave | Name an animal that lives in caves | 0 | 76828 | habitat (76828) | 0 |
| habitat-coast | Name an animal that lives in coastal waters | 0 | 76828 | habitat (76828) | 0 |
| habitat-deep-sea | Name an animal that lives in the deep sea | 0 | 76828 | habitat (76828) | 0 |
| habitat-desert | Name an animal that lives in the desert | 0 | 76828 | habitat (76828) | 0 |
| habitat-farmland | Name an animal that lives in farmland | 0 | 76828 | habitat (76828) | 0 |
| habitat-forest | Name an animal that lives in a forest | 0 | 76828 | habitat (76828) | 0 |
| habitat-freshwater | Name an animal that lives in rivers and lakes | 0 | 76828 | habitat (76828) | 0 |
| habitat-grassland | Name an animal that lives in grassland | 0 | 76828 | habitat (76828) | 0 |
| habitat-mountain | Name an animal that lives in the mountains | 0 | 76828 | habitat (76828) | 0 |
| habitat-polar | Name an animal that lives in the polar regions | 0 | 76828 | habitat (76828) | 0 |
| habitat-rainforest | Name an animal that lives in a rainforest | 0 | 76828 | habitat (76828) | 0 |
| habitat-reef | Name an animal that lives in a coral reef | 0 | 76828 | habitat (76828) | 0 |
| habitat-tundra | Name an animal that lives in the tundra | 0 | 76828 | habitat (76828) | 0 |
| habitat-urban | Name an animal that lives in towns and cities | 0 | 76828 | habitat (76828) | 0 |
| habitat-wetland | Name an animal that lives in wetlands | 0 | 76828 | habitat (76828) | 0 |
| habitat-ocean | Name an animal that lives in the ocean | 1186 | 76822 | habitat (76822) | 0 |
| venomous | Name a venomous animal | 2044 | 75882 | venomous (75882) | 0 |
| has-horns | Name an animal with horns | 219 | 64946 | horns (64946) | 0 |
| nocturnal | Name an animal that is active at night | 4434 | 64491 | nocturnal (64491) | 0 |
| eats-filter-feeder | Name an animal that eats plankton | 2 | 59489 | diet (59489) | 0 |
| eats-scavenger | Name an animal that eats dead animals | 41 | 59486 | diet (59486) | 0 |
| eats-nectarivore | Name an animal that eats nectar | 655 | 59481 | diet (59481) | 0 |
| eats-meat | Name an animal that eats meat | 5221 | 59465 | diet (59465) | 0 |
| eats-fish | Name an animal that eats fish | 337 | 59461 | diet (59461) | 0 |
| eats-fruit | Name an animal that eats fruit | 1880 | 59421 | diet (59421) | 0 |
| eats-omnivore | Name an animal that eats both plants and meat | 3026 | 59356 | diet (59356) | 0 |
| eats-plants | Name an animal that eats plants | 3828 | 59320 | diet (59320) | 0 |
| eats-insects | Name an animal that eats insects | 7130 | 59227 | diet (59227) | 0 |
| shell | Name an animal with a shell | 784 | 51890 | shell (51890) | 0 |
| has-pouch | Name an animal with a pouch | 3 | 51688 | pouch (51688) | 0 |
| lives-in-antarctica | Name an animal that lives in Antarctica | 39 | 47167 | continent (47167) | 0 |
| lives-in-europe | Name an animal that lives in Europe | 2844 | 47007 | continent (47007) | 0 |
| lives-in-oceania | Name an animal that lives in Australia or Oceania | 4992 | 46996 | continent (46996) | 0 |
| lives-in-africa | Name an animal that lives in Africa | 6465 | 46978 | continent (46978) | 0 |
| lives-in-north-america | Name an animal that lives in North America | 5512 | 46916 | continent (46916) | 0 |
| lives-in-south-america | Name an animal that lives in South America | 8446 | 46911 | continent (46911) | 0 |
| lives-in-asia | Name an animal that lives in Asia | 7899 | 46896 | continent (46896) | 0 |
| extinct-in-the-wild | Name an animal that is extinct in the wild | 22 | 36633 | iucn (36633) | 0 |
| critically-endangered | Name a critically endangered animal | 1816 | 36613 | iucn (36613) | 0 |
| near-threatened | Name a Near Threatened animal | 2594 | 36609 | iucn (36609) | 0 |
| vulnerable | Name an animal listed as Vulnerable | 3322 | 36577 | iucn (36577) | 0 |
| endangered | Name an endangered animal | 4849 | 36545 | iucn (36545) | 0 |
| threatened | Name a threatened animal (Vulnerable, Endangered or Critically Endangered) | 8260 | 36400 | iucn (36400) | 0 |
| extinct | Name an animal that is extinct | 1423 | 35719 | extinct (35719) | 0 |
| no-tail | Name an animal with no tail | 4153 | 33757 | tail (33757) | 0 |
| has-tail | Name an animal with a tail | 40117 | 33739 | tail (33739) | 0 |
| can-fly | Name an animal that can fly | 32213 | 27871 | flies (27871) | 0 |
| venomous-sea-animal | Name a venomous animal of the sea | 0 | 26392 | venomous (25255) | 0 |
| lays-eggs | Name an animal that lays eggs | 44385 | 26295 | eggs (26295) | 0 |
| insect-in-africa | Name an insect that lives in Africa | 189 | 24472 | continent (24443) | 0 |
| insect-in-asia | Name an insect that lives in Asia | 487 | 24472 | continent (24421) | 0 |
| insect-in-south-america | Name an insect that lives in South America | 181 | 24467 | continent (24437) | 0 |
| insect-in-oceania | Name an insect that lives in Australia or Oceania | 563 | 24454 | continent (24408) | 0 |
| insect-in-north-america | Name an insect that lives in North America | 869 | 24414 | continent (24365) | 0 |
| insect-in-europe | Name an insect that lives in Europe | 1237 | 24402 | continent (24345) | 0 |
| venomous-fish | Name a venomous fish | 0 | 15079 | venomous (14599) | 0 |
| bird-long-legs | Name a bird with long legs | 134 | 14671 | longLegs (14671) | 0 |
| has-gills | Name an animal with gills | 13124 | 13268 | gills (13268) | 0 |
| fish-in-europe | Name a fish that lives in Europe | 607 | 9606 | continent (9549) | 0 |
| fish-in-north-america | Name a fish that lives in North America | 1023 | 9587 | continent (9538) | 0 |
| fish-in-africa | Name a fish that lives in Africa | 1163 | 9569 | continent (9540) | 0 |
| fish-in-asia | Name a fish that lives in Asia | 1587 | 9566 | continent (9515) | 0 |
| fish-in-oceania | Name a fish that lives in Australia or Oceania | 1360 | 9549 | continent (9503) | 0 |
| fish-in-south-america | Name a fish that lives in South America | 1416 | 9531 | continent (9501) | 0 |
| venomous-mammal | Name a venomous mammal | 0 | 9305 | venomous (8825) | 0 |
| flightless-insect | Name an insect that cannot fly | 0 | 9264 | flies (9264) | 0 |
| flying-insect | Name an insect that can fly | 17997 | 9256 | flies (9256) | 0 |
| eight-legs | Name an animal with eight legs | 890 | 8933 | legs (8933) | 0 |
| more-than-eight-legs | Name an animal with more than eight legs | 997 | 8932 | legs (8932) | 0 |
| six-legs | Name an animal with six legs | 25297 | 8932 | legs (8932) | 0 |
| no-legs | Name an animal with no legs | 16727 | 8926 | legs (8926) | 0 |
| two-legs | Name an animal that walks on two legs | 14290 | 8926 | legs (8926) | 0 |
| nocturnal-bird | Name a bird that is active at night | 442 | 6217 | nocturnal (6217) | 0 |
| bird-eats-carnivore | Name a bird that eats meat | 535 | 6015 | diet (5985) | 0 |
| bird-eats-nectarivore | Name a bird that eats nectar | 607 | 5983 | diet (5983) | 0 |
| bird-eats-piscivore | Name a bird that eats fish | 253 | 5970 | diet (5970) | 0 |
| bird-eats-frugivore | Name a bird that eats fruit | 1288 | 5942 | diet (5942) | 0 |
| bird-eats-herbivore | Name a bird that eats plants | 1291 | 5934 | diet (5934) | 0 |
| bird-eats-insectivore | Name a bird that eats insects | 5208 | 5793 | diet (5793) | 0 |
| legless-lizard | Name a reptile with no legs that is not a snake | 4 | 5488 | legs (4828) | 0 |
| reptile-in-europe | Name a reptile that lives in Europe | 133 | 4933 | continent (4876) | 0 |
| reptile-in-oceania | Name a reptile that lives in Australia or Oceania | 636 | 4913 | continent (4867) | 0 |
| reptile-in-asia | Name a reptile that lives in Asia | 791 | 4909 | continent (4858) | 0 |
| reptile-in-north-america | Name a reptile that lives in North America | 601 | 4900 | continent (4851) | 0 |
| reptile-in-south-america | Name a reptile that lives in South America | 478 | 4900 | continent (4870) | 0 |
| reptile-in-africa | Name a reptile that lives in Africa | 652 | 4897 | continent (4868) | 0 |
| active-by-day | Name a mammal that is active by day | 1013 | 4444 | nocturnal (4444) | 0 |
| nocturnal-mammal | Name a mammal that is active at night | 3992 | 4376 | nocturnal (4376) | 0 |
| threatened-fish | Name a threatened fish | 1603 | 4331 | iucn (4241) | 0 |
| mammal-in-europe | Name a mammal that lives in Europe | 272 | 4280 | continent (4223) | 0 |
| mammal-in-oceania | Name a mammal that lives in Australia or Oceania | 574 | 4266 | continent (4220) | 0 |
| mammal-in-north-america | Name a mammal that lives in North America | 951 | 4236 | continent (4187) | 0 |
| mammal-in-south-america | Name a mammal that lives in South America | 1367 | 4214 | continent (4184) | 0 |
| mammal-in-asia | Name a mammal that lives in Asia | 1354 | 4211 | continent (4160) | 0 |
| mammal-in-africa | Name a mammal that lives in Africa | 1136 | 4199 | continent (4170) | 0 |
| mammal-eats-carnivore | Name a mammal that eats meat | 215 | 4023 | diet (3993) | 0 |
| mammal-eats-piscivore | Name a mammal that eats fish | 84 | 3992 | diet (3992) | 0 |
| mammal-eats-frugivore | Name a mammal that eats fruit | 592 | 3980 | diet (3980) | 0 |
| mammal-eats-omnivore | Name a mammal that eats both plants and meat | 786 | 3949 | diet (3949) | 0 |
| mammal-eats-insectivore | Name a mammal that eats insects | 1922 | 3935 | diet (3935) | 0 |
| mammal-eats-herbivore | Name a mammal that eats plants | 2537 | 3887 | diet (3887) | 0 |
| bird-in-europe | Name a bird that lives in Europe | 221 | 3741 | continent (3684) | 0 |
| amphibian-in-europe | Name an amphibian that lives in Europe | 98 | 3729 | continent (3672) | 0 |
| amphibian-in-oceania | Name an amphibian that lives in Australia or Oceania | 304 | 3722 | continent (3676) | 0 |
| amphibian-in-asia | Name an amphibian that lives in Asia | 585 | 3716 | continent (3665) | 0 |
| bird-in-north-america | Name a bird that lives in North America | 1057 | 3713 | continent (3664) | 0 |
| amphibian-in-north-america | Name an amphibian that lives in North America | 657 | 3708 | continent (3659) | 0 |
| amphibian-in-africa | Name an amphibian that lives in Africa | 459 | 3699 | continent (3670) | 0 |
| endangered-bird | Name an endangered bird | 577 | 3698 | iucn (3642) | 0 |
| amphibian-in-south-america | Name an amphibian that lives in South America | 1068 | 3688 | continent (3658) | 0 |
| bird-in-oceania | Name a bird that lives in Australia or Oceania | 1385 | 3688 | continent (3642) | 0 |
| critically-endangered-bird | Name a critically endangered bird | 207 | 3667 | iucn (3644) | 0 |
| bird-in-asia | Name a bird that lives in Asia | 2904 | 3659 | continent (3608) | 0 |
| bird-in-africa | Name a bird that lives in Africa | 2773 | 3633 | continent (3604) | 0 |
| bird-in-south-america | Name a bird that lives in South America | 3794 | 3612 | continent (3582) | 0 |
| extinct-bird | Name an extinct bird | 362 | 3446 | extinct (3421) | 0 |
| endangered-mammal | Name an endangered mammal | 829 | 3174 | iucn (3118) | 0 |
| critically-endangered-mammal | Name a critically endangered mammal | 241 | 3170 | iucn (3147) | 0 |
| extinct-mammal | Name an extinct mammal | 375 | 2871 | extinct (2846) | 0 |
| endangered-reptile | Name an endangered reptile | 647 | 2599 | iucn (2543) | 0 |
| endangered-amphibian | Name an endangered amphibian | 1101 | 2407 | iucn (2351) | 0 |
| extinct-reptile | Name an extinct reptile | 178 | 2393 | extinct (2368) | 0 |
| egg-laying-mammal | Name a mammal that lays eggs | 10 | 1967 | eggs (1967) | 0 |
| flying-mammal | Name a mammal that can fly | 1440 | 1967 | flies (1967) | 0 |
| mammal-no-tail | Name a mammal with no tail | 48 | 1967 | tail (1967) | 0 |
| flightless-bird | Name a bird that cannot fly | 74 | 1962 | flies (1962) | 0 |
| legless-amphibian | Name an amphibian with no legs | 178 | 1958 | class (1954) | 0 |
| fish-out-of-water | Name a fish that breathes air | 0 | 1956 | gills (1956) | 0 |
| flying-reptile | Name a reptile that could fly | 0 | 1955 | flies (1955) | 0 |
| amphibian | Name an amphibian | 4923 | 1954 | class (1954) | 0 |
| arachnid | Name an arachnid | 891 | 1954 | class (1954) | 0 |
| bird | Name a bird | 12851 | 1954 | class (1954) | 0 |
| crustacean | Name a crustacean | 1828 | 1954 | class (1954) | 0 |
| fish | Name a fish | 13125 | 1954 | class (1954) | 0 |
| insect | Name an insect | 25299 | 1954 | class (1954) | 0 |
| mollusc | Name a mollusc | 3646 | 1954 | class (1954) | 0 |
| reptile | Name a reptile | 6140 | 1954 | class (1954) | 0 |
| reptile-amphibian | Name a reptile or an amphibian | 11063 | 1954 | class (1954) | 0 |
| mammal | Name a mammal | 7352 | 1953 | class (1953) | 0 |
| venomous-snake | Name a venomous snake | 472 | 1639 | venomous (1639) | 0 |
| has-feathers | Name an animal with feathers | 12851 | 1365 | feathers (1365) | 0 |
| threatened-shark | Name a threatened shark | 125 | 40 | iucn (40) | 0 |
| venomous-spider | Name a venomous spider | 541 | 1 | venomous (1) | 0 |
| a-albatross | Name an albatross | 28 | 0 | - | 0 |
| a-anchovy | Name an anchovy | 62 | 0 | - | 0 |
| a-annelid | Name a segmented worm | 297 | 0 | - | 0 |
| a-ant | Name an ant | 243 | 0 | - | 0 |
| a-antelope | Name an antelope | 9 | 0 | - | 0 |
| a-ape | Name an ape | 46 | 0 | - | 0 |
| a-aphid | Name an aphid | 98 | 0 | - | 0 |
| a-bat | Name a bat | 1440 | 0 | - | 0 |
| a-bear | Name a bear | 12 | 0 | - | 0 |
| a-bee | Name a bee | 352 | 0 | - | 0 |
| a-beetle | Name a beetle | 3026 | 0 | - | 0 |
| a-bird-of-paradise | Name a bird-of-paradise | 69 | 0 | - | 0 |
| a-brittle-star | Name a brittle star | 240 | 0 | - | 0 |
| a-butterflies-and-moths | Name a butterfly or a moth | 8664 | 0 | - | 0 |
| a-butterfly | Name a butterfly | 5 | 0 | - | 0 |
| a-caecilian | Name a caecilian | 178 | 0 | - | 0 |
| a-camel | Name a camel | 13 | 0 | - | 0 |
| a-caridean-shrimps | Name a shrimp | 73 | 0 | - | 0 |
| a-catfish | Name a catfish | 613 | 0 | - | 0 |
| a-cephalopod | Name an octopus, squid or cuttlefish | 230 | 0 | - | 0 |
| a-cetacean | Name a whale or a dolphin | 131 | 0 | - | 0 |
| a-chameleon | Name a chameleon | 157 | 0 | - | 0 |
| a-condor | Name a condor | 3 | 0 | - | 0 |
| a-cormorant | Name a cormorant | 56 | 0 | - | 0 |
| a-corvid | Name a crow, raven or jay | 222 | 0 | - | 0 |
| a-crane | Name a crane | 18 | 0 | - | 0 |
| a-crocodylia | Name a crocodile or an alligator | 36 | 0 | - | 0 |
| a-damselfly | Name a damselfly | 594 | 0 | - | 0 |
| a-deer | Name a deer | 78 | 0 | - | 0 |
| a-dinosaur | Name a dinosaur | 70 | 0 | - | 0 |
| a-dormouse | Name a dormouse | 34 | 0 | - | 0 |
| a-dragonfly | Name a dragonfly | 830 | 0 | - | 0 |
| a-duck | Name a duck | 7 | 0 | - | 0 |
| a-eagle | Name an eagle | 8 | 0 | - | 0 |
| a-echidna | Name an echidna | 8 | 0 | - | 0 |
| a-echinoderm | Name an echinoderm | 567 | 0 | - | 0 |
| a-eels-and-morays | Name an eel | 482 | 0 | - | 0 |
| a-elephant | Name an elephant | 4 | 0 | - | 0 |
| a-falcon | Name a falcon | 47 | 0 | - | 0 |
| a-finch | Name a finch | 311 | 0 | - | 0 |
| a-flamingo | Name a flamingo | 8 | 0 | - | 0 |
| a-flying-fish | Name a flying fish | 31 | 0 | - | 0 |
| a-flying-squirrel | Name a flying squirrel | 61 | 0 | - | 0 |
| a-fox | Name a fox | 6 | 0 | - | 0 |
| a-frog | Name a frog | 4104 | 0 | - | 0 |
| a-gastropod | Name a snail or a slug | 2904 | 0 | - | 0 |
| a-goose | Name a goose | 5 | 0 | - | 0 |
| a-gorilla | Name a gorilla | 3 | 0 | - | 0 |
| a-grasshopper | Name a grasshopper | 525 | 0 | - | 0 |
| a-gull | Name a gull | 47 | 0 | - | 0 |
| a-hawk | Name a hawk | 5 | 0 | - | 0 |
| a-hedgehog | Name a hedgehog | 23 | 0 | - | 0 |
| a-hemipteran | Name a true bug | 867 | 0 | - | 0 |
| a-heron | Name a heron | 83 | 0 | - | 0 |
| a-hornbill | Name a hornbill | 67 | 0 | - | 0 |
| a-hummingbird | Name a hummingbird | 407 | 0 | - | 0 |
| a-jellyfish | Name a jellyfish | 4 | 0 | - | 0 |
| a-kangaroo | Name a kangaroo or wallaby | 4 | 0 | - | 0 |
| a-katydids | Name a katydid or bush cricket | 494 | 0 | - | 0 |
| a-kingfisher | Name a kingfisher | 136 | 0 | - | 0 |
| a-kiwi | Name a kiwi | 6 | 0 | - | 0 |
| a-lapwing | Name a lapwing | 26 | 0 | - | 0 |
| a-lark | Name a lark | 119 | 0 | - | 0 |
| a-lemur | Name a lemur | 75 | 0 | - | 0 |
| a-lizard | Name a lizard | 11 | 0 | - | 0 |
| a-lobster | Name a lobster | 48 | 0 | - | 0 |
| a-longhorn-beetle | Name a longhorn beetle | 618 | 0 | - | 0 |
| a-magpie | Name a magpie | 4 | 0 | - | 0 |
| a-mantis | Name a mantis | 119 | 0 | - | 0 |
| a-marsupial | Name a marsupial | 276 | 0 | - | 0 |
| a-megabat | Name a fruit bat | 149 | 0 | - | 0 |
| a-millipede | Name a millipede | 66 | 0 | - | 0 |
| a-mongoose | Name a mongoose | 38 | 0 | - | 0 |
| a-monitor-lizard | Name a monitor lizard | 75 | 0 | - | 0 |
| a-mouse | Name a mouse | 3 | 0 | - | 0 |
| a-nightjar | Name a nightjar | 108 | 0 | - | 0 |
| a-oceanic-dolphin | Name a dolphin | 46 | 0 | - | 0 |
| a-octopus | Name an octopus | 50 | 0 | - | 0 |
| a-old-world-monkey | Name an Old World monkey | 192 | 0 | - | 0 |
| a-old-world-sparrow | Name a sparrow | 56 | 0 | - | 0 |
| a-opossum | Name an opossum | 127 | 0 | - | 0 |
| a-orangutan | Name an orangutan | 4 | 0 | - | 0 |
| a-otter | Name an otter | 22 | 0 | - | 0 |
| a-owl | Name an owl | 291 | 0 | - | 0 |
| a-pangolin | Name a pangolin | 14 | 0 | - | 0 |
| a-parrot | Name a parrot | 466 | 0 | - | 0 |
| a-passerine | Name a perching bird | 7607 | 0 | - | 0 |
| a-peafowl | Name a peafowl | 4 | 0 | - | 0 |
| a-pelican | Name a pelican | 9 | 0 | - | 0 |
| a-penguin | Name a penguin | 35 | 0 | - | 0 |
| a-phasmatodea | Name a stick insect | 68 | 0 | - | 0 |
| a-pigeons-and-doves | Name a pigeon or a dove | 395 | 0 | - | 0 |
| a-pinniped | Name a seal, sea lion or walrus | 45 | 0 | - | 0 |
| a-puffin | Name a puffin | 5 | 0 | - | 0 |
| a-python | Name a python | 35 | 0 | - | 0 |
| a-rabbits-and-hares | Name a rabbit or a hare | 77 | 0 | - | 0 |
| a-rail | Name a rail or a crake | 207 | 0 | - | 0 |
| a-ray | Name a ray | 5 | 0 | - | 0 |
| a-rhinoceros | Name a rhinoceros | 16 | 0 | - | 0 |
| a-rodent | Name a rodent | 2737 | 0 | - | 0 |
| a-salamander | Name a salamander | 14 | 0 | - | 0 |
| a-sandpiper | Name a sandpiper | 118 | 0 | - | 0 |
| a-scorpion | Name a scorpion | 116 | 0 | - | 0 |
| a-sea-anemone | Name a sea anemone | 57 | 0 | - | 0 |
| a-sea-cow | Name a manatee or dugong | 9 | 0 | - | 0 |
| a-sea-cucumber | Name a sea cucumber | 195 | 0 | - | 0 |
| a-sea-turtle | Name a sea turtle | 16 | 0 | - | 0 |
| a-sea-urchin | Name a sea urchin | 52 | 0 | - | 0 |
| a-seahorse | Name a seahorse | 55 | 0 | - | 0 |
| a-seal | Name a seal | 23 | 0 | - | 0 |
| a-shark | Name a shark | 392 | 0 | - | 0 |
| a-shrew | Name a shrew | 449 | 0 | - | 0 |
| a-simian | Name a monkey or an ape | 507 | 0 | - | 0 |
| a-snake | Name a snake | 2193 | 0 | - | 0 |
| a-songbird | Name a songbird | 3134 | 0 | - | 0 |
| a-spider | Name a spider | 542 | 0 | - | 0 |
| a-sponge | Name a sponge | 210 | 0 | - | 0 |
| a-squirrel | Name a squirrel | 346 | 0 | - | 0 |
| a-starfish | Name a starfish | 58 | 0 | - | 0 |
| a-starling | Name a starling | 148 | 0 | - | 0 |
| a-stork | Name a stork | 23 | 0 | - | 0 |
| a-sunbird | Name a sunbird | 179 | 0 | - | 0 |
| a-swallow | Name a swallow | 106 | 0 | - | 0 |
| a-swallowtail-butterfly | Name a swallowtail butterfly | 171 | 0 | - | 0 |
| a-swan | Name a swan | 8 | 0 | - | 0 |
| a-tapir | Name a tapir | 7 | 0 | - | 0 |
| a-tarantula | Name a tarantula | 72 | 0 | - | 0 |
| a-thrush | Name a thrush | 202 | 0 | - | 0 |
| a-tit | Name a tit or a chickadee | 81 | 0 | - | 0 |
| a-toothed-whale | Name a toothed whale | 109 | 0 | - | 0 |
| a-tortoise | Name a tortoise | 72 | 0 | - | 0 |
| a-toucan | Name a toucan | 56 | 0 | - | 0 |
| a-trogon | Name a trogon | 51 | 0 | - | 0 |
| a-true-crabs | Name a crab | 261 | 0 | - | 0 |
| a-true-cricket | Name a cricket | 95 | 0 | - | 0 |
| a-true-toad | Name a toad | 343 | 0 | - | 0 |
| a-turtle | Name a turtle | 374 | 0 | - | 0 |
| a-viper | Name a viper | 197 | 0 | - | 0 |
| a-weasel-family | Name a member of the weasel family | 90 | 0 | - | 0 |
| a-whale | Name a whale | 11 | 0 | - | 0 |
| a-wolf | Name a wolf | 17 | 0 | - | 0 |
| a-woodpecker | Name a woodpecker | 267 | 0 | - | 0 |
| a-wren | Name a wren | 98 | 0 | - | 0 |
| a-zebra | Name a zebra | 4 | 0 | - | 0 |
| aesop-fable | Name an animal from one of Aesop's fables | 13 | 0 | - | 0 |
| ancient-egypt | Name an animal the ancient Egyptians revered | 8 | 0 | - | 0 |
| chinese-zodiac | Name an animal of the Chinese zodiac | 11 | 0 | - | 0 |
| christmas-animal | Name an animal you might see on a Christmas card | 8 | 0 | - | 0 |
| contains-j | Name an animal with a J in its name | 2263 | 0 | - | 0 |
| contains-q | Name an animal with a Q in its name | 1570 | 0 | - | 0 |
| contains-v | Name an animal with a V in its name | 7512 | 0 | - | 0 |
| contains-x | Name an animal with an X in its name | 3559 | 0 | - | 0 |
| contains-z | Name an animal with a Z in its name | 3329 | 0 | - | 0 |
| double-letter | Name an animal with a double letter in its name | 34196 | 0 | - | 0 |
| farm-animal | Name an animal you would find on a farm | 13 | 0 | - | 0 |
| halloween-animal | Name an animal people link with Halloween | 6 | 0 | - | 0 |
| hornless-cow-relative | Name a hoofed mammal with no horns | 0 | 0 | - | 0 |
| long-name | Name an animal whose name has more than 15 letters | 51028 | 0 | - | 0 |
| national-animal | Name a country's national animal | 10 | 0 | - | 0 |
| one-long-word | Name an animal with a one-word name over 6 letters | 3251 | 0 | - | 0 |
| one-word-name | Name an animal with a one-word name | 3922 | 0 | - | 0 |
| pet | Name an animal people keep as a pet | 10 | 0 | - | 0 |
| sea-mammal | Name a mammal that lives in the sea | 185 | 0 | - | 0 |
| short-name | Name an animal whose name has fewer than 5 letters | 136 | 0 | - | 0 |
| starts-with-a | Name an animal whose name starts with A | 5418 | 0 | - | 0 |
| starts-with-b | Name an animal whose name starts with B | 6903 | 0 | - | 0 |
| starts-with-c | Name an animal whose name starts with C | 6345 | 0 | - | 0 |
| starts-with-d | Name an animal whose name starts with D | 3681 | 0 | - | 0 |
| starts-with-e | Name an animal whose name starts with E | 2395 | 0 | - | 0 |
| starts-with-f | Name an animal whose name starts with F | 1972 | 0 | - | 0 |
| starts-with-g | Name an animal whose name starts with G | 4700 | 0 | - | 0 |
| starts-with-h | Name an animal whose name starts with H | 3466 | 0 | - | 0 |
| starts-with-i | Name an animal whose name starts with I | 1156 | 0 | - | 0 |
| starts-with-j | Name an animal whose name starts with J | 740 | 0 | - | 0 |
| starts-with-k | Name an animal whose name starts with K | 1061 | 0 | - | 0 |
| starts-with-l | Name an animal whose name starts with L | 3927 | 0 | - | 0 |
| starts-with-m | Name an animal whose name starts with M | 4380 | 0 | - | 0 |
| starts-with-n | Name an animal whose name starts with N | 2334 | 0 | - | 0 |
| starts-with-o | Name an animal whose name starts with O | 1964 | 0 | - | 0 |
| starts-with-p | Name an animal whose name starts with P | 4863 | 0 | - | 0 |
| starts-with-r | Name an animal whose name starts with R | 3634 | 0 | - | 0 |
| starts-with-s | Name an animal whose name starts with S | 8181 | 0 | - | 0 |
| starts-with-t | Name an animal whose name starts with T | 5707 | 0 | - | 0 |
| starts-with-w | Name an animal whose name starts with W | 2578 | 0 | - | 0 |
| starts-with-word-black | Name an animal whose name begins with "Black" | 1173 | 0 | - | 0 |
| starts-with-word-common | Name an animal whose name begins with "Common" | 511 | 0 | - | 0 |
| starts-with-word-giant | Name an animal whose name begins with "Giant" | 263 | 0 | - | 0 |
| starts-with-word-golden | Name an animal whose name begins with "Golden" | 282 | 0 | - | 0 |
| starts-with-word-great | Name an animal whose name begins with "Great" | 155 | 0 | - | 0 |
| starts-with-word-little | Name an animal whose name begins with "Little" | 197 | 0 | - | 0 |
| starts-with-word-red | Name an animal whose name begins with "Red" | 765 | 0 | - | 0 |
| starts-with-word-white | Name an animal whose name begins with "White" | 954 | 0 | - | 0 |
| starts-with-y | Name an animal whose name starts with Y | 956 | 0 | - | 0 |
| swimming-bird | Name a bird that swims better than it flies | 35 | 0 | - | 0 |
| three-word-name | Name an animal with a three-word name | 32351 | 0 | - | 0 |
