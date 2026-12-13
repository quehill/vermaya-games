/** A picture with its name (names are shown under pictures and read aloud). */
export interface Thing {
  e: string;
  n: string;
}

export interface Habitat {
  id: string;
  name: string;
  /** Phrase such as "on the farm". */
  where: string;
  emoji: string;
  animals: Thing[];
}

export const HABITATS: Habitat[] = [
  {
    id: 'ocean',
    name: 'Ocean',
    where: 'in the ocean',
    emoji: '🌊',
    animals: [
      { e: '🐳', n: 'whale' },
      { e: '🐙', n: 'octopus' },
      { e: '🦈', n: 'shark' },
      { e: '🐠', n: 'tropical fish' },
      { e: '🐬', n: 'dolphin' },
      { e: '🦀', n: 'crab' },
    ],
  },
  {
    id: 'desert',
    name: 'Desert',
    where: 'in the desert',
    emoji: '🏜️',
    animals: [
      { e: '🐪', n: 'camel' },
      { e: '🦂', n: 'scorpion' },
      { e: '🦎', n: 'lizard' },
      { e: '🐫', n: 'two-hump camel' },
    ],
  },
  {
    id: 'forest',
    name: 'Forest',
    where: 'in the forest',
    emoji: '🌲',
    animals: [
      { e: '🦉', n: 'owl' },
      { e: '🦌', n: 'deer' },
      { e: '🐿️', n: 'squirrel' },
      { e: '🦔', n: 'hedgehog' },
      { e: '🦊', n: 'fox' },
      { e: '🐻', n: 'bear' },
    ],
  },
  {
    id: 'jungle',
    name: 'Jungle',
    where: 'in the jungle',
    emoji: '🌴',
    animals: [
      { e: '🐒', n: 'monkey' },
      { e: '🦜', n: 'parrot' },
      { e: '🐅', n: 'tiger' },
      { e: '🦍', n: 'gorilla' },
      { e: '🦥', n: 'sloth' },
    ],
  },
  {
    id: 'farm',
    name: 'Farm',
    where: 'on the farm',
    emoji: '🚜',
    animals: [
      { e: '🐄', n: 'cow' },
      { e: '🐖', n: 'pig' },
      { e: '🐑', n: 'sheep' },
      { e: '🐔', n: 'chicken' },
      { e: '🐴', n: 'horse' },
      { e: '🐐', n: 'goat' },
    ],
  },
  {
    id: 'polar',
    name: 'Icy Land',
    where: 'in the icy land',
    emoji: '🧊',
    animals: [
      { e: '🐧', n: 'penguin' },
      { e: '🦭', n: 'seal' },
      { e: '🐻‍❄️', n: 'polar bear' },
    ],
  },
  {
    id: 'pond',
    name: 'Pond & River',
    where: 'in ponds and rivers',
    emoji: '🏞️',
    animals: [
      { e: '🐸', n: 'frog' },
      { e: '🦫', n: 'beaver' },
      { e: '🦢', n: 'swan' },
      { e: '🐊', n: 'crocodile' },
    ],
  },
  {
    id: 'savanna',
    name: 'Savanna',
    where: 'on the savanna',
    emoji: '🌾',
    animals: [
      { e: '🦁', n: 'lion' },
      { e: '🦓', n: 'zebra' },
      { e: '🦒', n: 'giraffe' },
      { e: '🐘', n: 'elephant' },
      { e: '🦏', n: 'rhino' },
    ],
  },
];

/** Other habitats an animal can honestly live in, so it is never used as a wrong answer there. */
export const ALSO_LIVES: Record<string, string[]> = {
  '🐧': ['ocean'],
  '🦭': ['ocean'],
  '🐻‍❄️': ['ocean'],
  '🐊': ['jungle'],
  '🦎': ['jungle', 'savanna'],
  '🐘': ['jungle'],
  '🦏': ['jungle'],
  '🦀': ['pond'],
  '🐅': ['forest'],
  '🦉': ['jungle', 'desert', 'farm'],
  '🦊': ['desert', 'polar', 'farm'],
  '🦌': ['polar'],
  '🐻': ['polar'],
  '🦂': ['jungle'],
  '🦢': ['farm'],
  '🐸': ['jungle', 'forest'],
  '🦫': ['forest'],
};

/** How an animal's body helps it live in its home (2-LS4-1, 3-LS4-3). */
export const ADAPTATIONS: { e: string; n: string; home: string; why: string }[] = [
  { e: '🐪', n: 'camel', home: 'desert', why: 'It can go a long time without water.' },
  { e: '🦎', n: 'lizard', home: 'desert', why: 'Its scaly skin keeps water in.' },
  { e: '🐻‍❄️', n: 'polar bear', home: 'polar', why: 'Thick fur and fat keep it warm.' },
  { e: '🐧', n: 'penguin', home: 'polar', why: 'Thick feathers and fat keep it warm.' },
  { e: '🐠', n: 'fish', home: 'ocean', why: 'It has gills to breathe underwater.' },
  { e: '🐬', n: 'dolphin', home: 'ocean', why: 'Its smooth body and flippers help it swim fast.' },
  { e: '🐒', n: 'monkey', home: 'jungle', why: 'Long arms and a tail help it climb trees.' },
  { e: '🦜', n: 'parrot', home: 'jungle', why: 'Its strong beak cracks open nuts and seeds from trees.' },
  { e: '🦉', n: 'owl', home: 'forest', why: 'Big eyes help it see and hunt at night.' },
  { e: '🐿️', n: 'squirrel', home: 'forest', why: 'Sharp claws help it climb trees.' },
  { e: '🦫', n: 'beaver', home: 'pond', why: 'Its flat tail and webbed feet help it swim.' },
  { e: '🐸', n: 'frog', home: 'pond', why: 'Long legs and webbed feet help it jump and swim.' },
  { e: '🦒', n: 'giraffe', home: 'savanna', why: 'Its long neck reaches leaves on tall trees.' },
  { e: '🦓', n: 'zebra', home: 'savanna', why: 'Long legs help it run fast across the grass.' },
];

export interface Diet {
  id: 'plants' | 'meat' | 'both';
  name: string;
  emoji: string;
  animals: Thing[];
}

export const DIETS: Diet[] = [
  {
    id: 'plants',
    name: 'Plants',
    emoji: '🌿',
    animals: [
      { e: '🐄', n: 'cow' },
      { e: '🐑', n: 'sheep' },
      { e: '🐴', n: 'horse' },
      { e: '🐘', n: 'elephant' },
      { e: '🦒', n: 'giraffe' },
      { e: '🐰', n: 'rabbit' },
      { e: '🦓', n: 'zebra' },
      { e: '🐐', n: 'goat' },
      { e: '🦛', n: 'hippo' },
      { e: '🦌', n: 'deer' },
      { e: '🐨', n: 'koala' },
    ],
  },
  {
    id: 'meat',
    name: 'Meat',
    emoji: '🍖',
    animals: [
      { e: '🦁', n: 'lion' },
      { e: '🐅', n: 'tiger' },
      { e: '🦈', n: 'shark' },
      { e: '🦉', n: 'owl' },
      { e: '🐺', n: 'wolf' },
      { e: '🐊', n: 'crocodile' },
      { e: '🦅', n: 'eagle' },
      { e: '🐍', n: 'snake' },
      { e: '🐆', n: 'leopard' },
    ],
  },
  {
    id: 'both',
    name: 'Both',
    emoji: '🌿🍖',
    animals: [
      { e: '🐻', n: 'bear' },
      { e: '🐖', n: 'pig' },
      { e: '🐔', n: 'chicken' },
      { e: '🐒', n: 'monkey' },
      { e: '🐭', n: 'mouse' },
      { e: '🦝', n: 'raccoon' },
    ],
  },
];

export const LIVING: { living: Thing[]; nonliving: Thing[] } = {
  living: [
    { e: '🌳', n: 'tree' },
    { e: '🐶', n: 'dog' },
    { e: '🐟', n: 'fish' },
    { e: '🌻', n: 'sunflower' },
    { e: '🍄', n: 'mushroom' },
    { e: '🐝', n: 'bee' },
    { e: '🧒', n: 'child' },
    { e: '🌵', n: 'cactus' },
    { e: '🐦', n: 'bird' },
    { e: '🐛', n: 'caterpillar' },
    { e: '🌷', n: 'tulip' },
    { e: '🐢', n: 'turtle' },
    { e: '🐞', n: 'ladybug' },
    { e: '🐴', n: 'horse' },
    { e: '🌱', n: 'sprout' },
  ],
  nonliving: [
    { e: '🪨', n: 'rock' },
    { e: '⚽', n: 'ball' },
    { e: '🚗', n: 'car' },
    { e: '☁️', n: 'cloud' },
    { e: '💧', n: 'water' },
    { e: '🔥', n: 'fire' },
    { e: '🧱', n: 'brick' },
    { e: '✏️', n: 'pencil' },
    { e: '🧸', n: 'teddy bear' },
    { e: '🤖', n: 'robot' },
    { e: '🎈', n: 'balloon' },
    { e: '☀️', n: 'sun' },
    { e: '⏰', n: 'clock' },
    { e: '🚲', n: 'bike' },
    { e: '👟', n: 'shoe' },
  ],
};

/** Non-living things that seem alive, with the reason they are not. */
export const NONLIVING_NOTES: Record<string, string> = {
  '🔥': 'Fire can grow and move, but it does not eat, breathe, or have babies.',
  '☁️': 'A cloud moves and changes, but it is just tiny drops of water.',
  '🤖': 'A robot can move, but it cannot grow or have babies.',
  '🚗': 'A car moves, but only because of its engine. It does not grow.',
  '☀️': 'The sun gives light and heat, but it is a star, not a living thing.',
  '⏰': 'A clock ticks and moves, but it does not grow, eat, or breathe.',
  '🎈': 'A balloon can get bigger, but only when someone blows air in. It does not grow.',
  '💧': 'Living things need water, but water itself is not alive.',
};

export const PLANT_NEEDS: Thing[] = [
  { e: '☀️', n: 'sunlight' },
  { e: '💧', n: 'water' },
  { e: '💨', n: 'air' },
];

export const ANIMAL_NEEDS: Thing[] = [
  { e: '🍽️', n: 'food' },
  { e: '💧', n: 'water' },
  { e: '💨', n: 'air' },
  { e: '🏠', n: 'shelter' },
];

export const NOT_NEEDED: Thing[] = [
  { e: '🧸', n: 'toys' },
  { e: '📺', n: 'TV' },
  { e: '🎮', n: 'video games' },
  { e: '👑', n: 'a crown' },
  { e: '🎈', n: 'balloons' },
  { e: '🚗', n: 'a car' },
  { e: '🎸', n: 'a guitar' },
  { e: '💍', n: 'a ring' },
];

export const NEEDY_PLANTS: Thing[] = [
  { e: '🌻', n: 'sunflower' },
  { e: '🌳', n: 'tree' },
  { e: '🌵', n: 'cactus' },
  { e: '🌷', n: 'tulip' },
  { e: '🌱', n: 'sprout' },
];

/** Land animals (fish get air from the water, so they are left out of the "air" question). */
export const NEEDY_ANIMALS: Thing[] = [
  { e: '🐶', n: 'dog' },
  { e: '🐄', n: 'cow' },
  { e: '🐦', n: 'bird' },
  { e: '🐰', n: 'rabbit' },
  { e: '🧒', n: 'child' },
  { e: '🐝', n: 'bee' },
];

export interface LifeCycle {
  name: string;
  kind: 'animal' | 'plant';
  stages: Thing[];
  /** Indexes of stages used for the simpler 3-step level. */
  short: number[];
  /** Whether the grown-up makes the first stage again (asked as "what comes next?"). */
  loops: boolean;
}

export const LIFE_CYCLES: LifeCycle[] = [
  {
    name: 'chicken',
    kind: 'animal',
    stages: [
      { e: '🥚', n: 'egg' },
      { e: '🐣', n: 'hatching chick' },
      { e: '🐤', n: 'chick' },
      { e: '🐔', n: 'hen' },
    ],
    short: [0, 2, 3],
    loops: true,
  },
  {
    name: 'duck',
    kind: 'animal',
    stages: [
      { e: '🥚', n: 'egg' },
      { e: '🐣', n: 'hatching duckling' },
      { e: '🐥', n: 'duckling' },
      { e: '🦆', n: 'duck' },
    ],
    short: [0, 2, 3],
    loops: true,
  },
  {
    name: 'butterfly',
    kind: 'animal',
    stages: [
      { e: '🥚', n: 'egg' },
      { e: '🐛', n: 'caterpillar' },
      // No chrysalis emoji exists, so it is a drawing (src/ui/art).
      { e: ':chrysalis:', n: 'chrysalis' },
      { e: '🦋', n: 'butterfly' },
    ],
    short: [0, 1, 3],
    loops: true,
  },
  {
    name: 'frog',
    kind: 'animal',
    stages: [
      { e: '🥚', n: 'eggs' },
      // No tadpole or froglet emoji exists, so they are drawings (src/ui/art).
      { e: ':tadpole:', n: 'tadpole' },
      { e: ':froglet:', n: 'froglet' },
      { e: '🐸', n: 'frog' },
    ],
    short: [0, 1, 3],
    loops: true,
  },
  {
    name: 'sunflower',
    kind: 'plant',
    stages: [
      { e: ':seed:', n: 'seed' },
      { e: '🌱', n: 'sprout' },
      { e: '🌿', n: 'young plant' },
      { e: '🌻', n: 'flower' },
    ],
    short: [0, 1, 3],
    loops: true,
  },
  {
    name: 'pumpkin',
    kind: 'plant',
    stages: [
      { e: ':seed:', n: 'seed' },
      { e: '🌱', n: 'sprout' },
      { e: '🌼', n: 'flower' },
      { e: '🎃', n: 'pumpkin' },
    ],
    short: [0, 1, 3],
    loops: true,
  },
  {
    name: 'oak tree',
    kind: 'plant',
    stages: [
      { e: '🌰', n: 'acorn' },
      { e: '🌱', n: 'sprout' },
      { e: ':sapling:', n: 'young tree' },
      { e: '🌳', n: 'oak tree' },
    ],
    short: [0, 1, 3],
    loops: true,
  },
  {
    name: 'person',
    kind: 'animal',
    stages: [
      { e: '👶', n: 'baby' },
      { e: '🧒', n: 'child' },
      { e: '🧑', n: 'adult' },
      { e: '🧓', n: 'older adult' },
    ],
    short: [0, 1, 2],
    loops: false,
  },
  {
    name: 'apple tree',
    kind: 'plant',
    stages: [
      { e: '🌱', n: 'sprout' },
      { e: '🌳', n: 'tree' },
      { e: '🌸', n: 'blossom' },
      { e: '🍎', n: 'apple' },
    ],
    short: [1, 2, 3],
    loops: false,
  },
];

/** Young and grown-up pairs (1-LS3-1). Pairs sharing a `look` are never shown together. */
export const BABIES: { baby: Thing; adult: Thing; look: string; clear: boolean }[] = [
  { baby: { e: '🐤', n: 'chick' }, adult: { e: '🐔', n: 'hen' }, look: 'chick', clear: true },
  { baby: { e: '🐥', n: 'duckling' }, adult: { e: '🦆', n: 'duck' }, look: 'chick', clear: false },
  { baby: { e: '🐶', n: 'puppy' }, adult: { e: '🐕', n: 'dog' }, look: 'dog', clear: false },
  { baby: { e: '🐱', n: 'kitten' }, adult: { e: '🐈', n: 'cat' }, look: 'cat', clear: false },
  { baby: { e: '🐛', n: 'caterpillar' }, adult: { e: '🦋', n: 'butterfly' }, look: 'bug', clear: true },
  { baby: { e: ':tadpole:', n: 'tadpole' }, adult: { e: '🐸', n: 'frog' }, look: 'frog', clear: false },
  { baby: { e: '👶', n: 'baby' }, adult: { e: '🧑', n: 'adult' }, look: 'person', clear: true },
  { baby: { e: '🌱', n: 'seedling' }, adult: { e: '🌳', n: 'tree' }, look: 'tree', clear: true },
];

/** How living things start (3-LS1-1: different life cycles). */
export const STARTS = [
  {
    id: 'egg',
    name: 'Hatch from an egg',
    emoji: '🥚',
    things: [
      { e: '🐔', n: 'chicken' },
      { e: '🦆', n: 'duck' },
      { e: '🐸', n: 'frog' },
      { e: '🐢', n: 'turtle' },
      { e: '🐍', n: 'snake' },
      { e: '🦋', n: 'butterfly' },
      { e: '🐊', n: 'crocodile' },
      { e: '🐧', n: 'penguin' },
    ],
  },
  {
    id: 'born',
    name: 'Born alive',
    emoji: '🍼',
    things: [
      { e: '🐕', n: 'dog' },
      { e: '🐈', n: 'cat' },
      { e: '🐄', n: 'cow' },
      { e: '🐴', n: 'horse' },
      { e: '🐘', n: 'elephant' },
      { e: '🐬', n: 'dolphin' },
      { e: '🦒', n: 'giraffe' },
      { e: '🐰', n: 'rabbit' },
    ],
  },
  {
    id: 'seed',
    name: 'Grow from a seed',
    emoji: ':seed:',
    things: [
      { e: '🌻', n: 'sunflower' },
      { e: '🌳', n: 'oak tree' },
      { e: '🎃', n: 'pumpkin' },
      { e: '🌽', n: 'corn' },
      { e: '🍉', n: 'watermelon' },
    ],
  },
];
