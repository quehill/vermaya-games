import type { Thing } from './science';

export type { Thing };

// ---------- Weather (K-ESS2-1) ----------

export interface Weather {
  id: string;
  n: string;
  e: string;
  /** Things to wear or bring in this weather. */
  gear: Thing[];
}

export const WEATHERS: Weather[] = [
  {
    id: 'sunny',
    n: 'sunny',
    e: '☀️',
    gear: [
      { e: '🕶️', n: 'sunglasses' },
      { e: '🩳', n: 'shorts' },
      { e: '👒', n: 'sun hat' },
      { e: '🧴', n: 'sunscreen' },
      { e: '🩴', n: 'flip-flops' },
    ],
  },
  {
    id: 'rainy',
    n: 'rainy',
    e: '🌧️',
    gear: [
      { e: '☂️', n: 'umbrella' },
      { e: '👢', n: 'rain boots' },
    ],
  },
  {
    id: 'snowy',
    n: 'snowy',
    e: '🌨️',
    gear: [
      { e: '🧣', n: 'scarf' },
      { e: '🧤', n: 'mittens' },
      { e: '🧥', n: 'warm coat' },
      { e: '🛷', n: 'sled' },
    ],
  },
];

/** Weather pictures for "which picture shows ___ weather?" */
export const WEATHER_WORDS: Thing[] = [
  { e: '☀️', n: 'sunny' },
  { e: '🌧️', n: 'rainy' },
  { e: '🌨️', n: 'snowy' },
  { e: '🌬️', n: 'windy' },
  { e: '☁️', n: 'cloudy' },
  { e: '⛈️', n: 'stormy' },
];

// ---------- Day, night and the sun (K-PS3-1, K-PS3-2) ----------

export const DAY_THINGS: Thing[] = [
  { e: '🏫', n: 'go to school' },
  { e: '🏖️', n: 'play at the beach' },
  { e: '🌈', n: 'see a rainbow' },
  { e: '🐓', n: 'rooster crows' },
  { e: '🥞', n: 'eat breakfast' },
  { e: '🌻', n: 'sunflower opens' },
];

export const NIGHT_THINGS: Thing[] = [
  { e: '⭐', n: 'see the stars' },
  { e: '🛌', n: 'go to sleep' },
  { e: '🦉', n: 'owl hunts' },
  { e: '🦇', n: 'bats fly' },
  { e: '🌃', n: 'city lights on' },
  { e: '🦗', n: 'crickets chirp' },
];

/** Things that get warmer (or melt sooner) in sunlight than in shade. */
export const SUN_OBJECTS: { e: string; n: string; melts?: boolean }[] = [
  { e: '🪨', n: 'rock' },
  { e: '🚲', n: 'bike seat' },
  { e: '💧', n: 'puddle' },
  { e: '🚗', n: 'car' },
  { e: '🧊', n: 'ice cube', melts: true },
  { e: '🍫', n: 'chocolate bar', melts: true },
  { e: '⛄', n: 'snowman', melts: true },
];

export const NOT_WARMING: Thing[] = [
  { e: '🌙', n: 'moon' },
  { e: '☁️', n: 'cloud' },
  { e: '🌈', n: 'rainbow' },
  { e: '❄️', n: 'snow' },
];

export const SHADE_MAKERS: Thing[] = [
  { e: '⛱️', n: 'beach umbrella' },
  { e: '🌳', n: 'shady tree' },
  { e: '⛺', n: 'tent' },
  { e: '🏠', n: 'house' },
];

export const NOT_COOLING: Thing[] = [
  { e: '🧥', n: 'warm coat' },
  { e: '🧣', n: 'scarf' },
  { e: '🔥', n: 'campfire' },
  { e: '🧤', n: 'mittens' },
];

// ---------- Push and pull (K-PS2-1) ----------

export const PUSHES: Thing[] = [
  { e: '🛒', n: 'push a cart' },
  { e: '⚽', n: 'kick a ball' },
  { e: '🎳', n: 'roll a bowling ball' },
  { e: '🛎️', n: 'press a bell' },
  { e: '🏀', n: 'bounce a ball' },
  { e: '⛄', n: 'roll a big snowball' },
];

export const PULLS: Thing[] = [
  { e: '🪁', n: 'pull a kite string' },
  { e: '🛷', n: 'pull a sled' },
  { e: '🎣', n: 'reel in a fish' },
  { e: '🥕', n: 'pull up a carrot' },
  { e: '🧦', n: 'pull on socks' },
  { e: '🪢', n: 'tug a rope' },
];

/** Things to push or pull harder or softer. */
export const FORCE_SCENES: { e: string; act: string }[] = [
  { e: '⚽', act: 'kick the ball' },
  { e: '🛒', act: 'push the cart' },
  { e: '🛷', act: 'pull the sled' },
  { e: '🎳', act: 'roll the bowling ball' },
  { e: '🚂', act: 'push the toy train' },
];

// ---------- Seasons ----------

export interface Season {
  n: string;
  e: string;
  things: Thing[];
}

/** In order through the year. */
export const SEASONS: Season[] = [
  {
    n: 'spring',
    e: '🌷',
    things: [
      { e: '🌸', n: 'trees blossom' },
      { e: '🐣', n: 'chicks hatch' },
      { e: '🌱', n: 'seeds sprout' },
    ],
  },
  {
    n: 'summer',
    e: '🌞',
    things: [
      { e: '🏖️', n: 'beach day' },
      { e: '🍉', n: 'watermelon' },
      { e: '🏊', n: 'swimming outside' },
      { e: '🩳', n: 'shorts' },
    ],
  },
  {
    n: 'fall',
    e: '🍂',
    things: [
      { e: '🍁', n: 'colorful leaves' },
      { e: '🎃', n: 'pumpkins' },
      { e: '🍎', n: 'apple picking' },
      { e: '🌰', n: 'acorns' },
    ],
  },
  {
    n: 'winter',
    e: '❄️',
    things: [
      { e: '⛄', n: 'snowman' },
      { e: '🧣', n: 'scarf' },
      { e: '🛷', n: 'sledding' },
      { e: '⛸️', n: 'ice skating' },
      { e: '🧤', n: 'mittens' },
    ],
  },
];

// ---------- Five senses ----------

export interface Sense {
  id: string;
  verb: string;
  part: Thing;
  /** Things you notice with this sense: picture, short name, and "it is ___" phrase. */
  things: { e: string; n: string; clue: string }[];
}

export const SENSES: Sense[] = [
  {
    id: 'see',
    verb: 'see',
    part: { e: '👀', n: 'eyes' },
    things: [
      { e: '🌈', n: 'colorful rainbow', clue: 'the rainbow is colorful' },
      { e: '🚦', n: 'green light', clue: 'the traffic light is green' },
      { e: '🍁', n: 'red leaf', clue: 'the leaf is red' },
      { e: '⭐', n: 'shining star', clue: 'a star is shining in the sky' },
    ],
  },
  {
    id: 'hear',
    verb: 'hear',
    part: { e: '👂', n: 'ears' },
    things: [
      { e: '🔔', n: 'ringing bell', clue: 'the bell is ringing' },
      { e: '🥁', n: 'loud drum', clue: 'the drum is loud' },
      { e: '⏰', n: 'beeping alarm', clue: 'the alarm is beeping' },
      { e: '🐦', n: 'singing bird', clue: 'a bird is singing outside' },
    ],
  },
  {
    id: 'smell',
    verb: 'smell',
    part: { e: '👃', n: 'nose' },
    things: [
      { e: '🦨', n: 'stinky skunk', clue: 'the skunk is stinky' },
      { e: '🗑️', n: 'stinky trash', clue: 'the trash is stinky' },
      { e: '🧄', n: 'strong garlic', clue: 'garlic is cooking in the kitchen next door' },
    ],
  },
  {
    id: 'taste',
    verb: 'taste',
    part: { e: '👅', n: 'tongue' },
    things: [
      { e: '🍋', n: 'sour lemon', clue: 'the lemon is sour' },
      { e: '🍯', n: 'sweet honey', clue: 'the honey is sweet' },
      { e: '🥨', n: 'salty pretzel', clue: 'the pretzel is salty' },
      { e: '🌶️', n: 'spicy pepper', clue: 'the pepper is spicy' },
    ],
  },
  {
    id: 'touch',
    verb: 'touch',
    part: { e: '✋', n: 'hands' },
    things: [
      { e: '🧸', n: 'soft teddy', clue: 'the teddy bear is soft' },
      { e: '🌵', n: 'prickly cactus', clue: 'the cactus is prickly' },
      { e: '🧊', n: 'cold ice', clue: 'the ice is cold' },
      { e: '🧽', n: 'squishy sponge', clue: 'the sponge is squishy' },
    ],
  },
];

// ---------- Sound and light (1-PS4) ----------

export const LIGHT_MAKERS: Thing[] = [
  { e: '💡', n: 'lamp' },
  { e: '🔦', n: 'flashlight' },
  { e: '🕯️', n: 'candle' },
  { e: '🚦', n: 'traffic light' },
  { e: '☀️', n: 'sun' },
];

export const SOUND_MAKERS: Thing[] = [
  { e: '🔔', n: 'bell' },
  { e: '🥁', n: 'drum' },
  { e: '🎺', n: 'trumpet' },
  { e: '🎸', n: 'guitar' },
  { e: '📯', n: 'horn' },
];

/** Things that make no light, for "what helps you see in the dark?" */
export const DARK_THINGS: Thing[] = [
  { e: '🧸', n: 'teddy bear' },
  { e: '📦', n: 'box' },
  { e: '🪨', n: 'rock' },
  { e: '🧦', n: 'sock' },
  { e: '🥄', n: 'spoon' },
];

export const VIBRATORS: Thing[] = [
  { e: '🥁', n: 'drum' },
  { e: '🎸', n: 'guitar' },
  { e: '🔔', n: 'bell' },
  { e: '🎻', n: 'violin' },
];

export const SEE_THROUGH: Thing[] = [
  { e: '🪟', n: 'glass window' },
  { e: '👓', n: 'eyeglasses' },
  { e: '🔍', n: 'magnifying glass' },
];

export const BLOCKS_LIGHT: Thing[] = [
  { e: '🧱', n: 'brick wall' },
  { e: '📦', n: 'cardboard box' },
  { e: '🪵', n: 'wood' },
  { e: '📚', n: 'books' },
  { e: '🪨', n: 'rock' },
  { e: '🚪', n: 'door' },
];

export const LOUD: Thing[] = [
  { e: '🚒', n: 'fire truck siren' },
  { e: '🦁', n: 'lion roar' },
  { e: '🚀', n: 'rocket launch' },
  { e: '⛈️', n: 'thunder' },
  { e: '📢', n: 'loudspeaker' },
];

export const QUIET: Thing[] = [
  { e: '🐁', n: 'mouse squeak' },
  { e: '🤫', n: 'whisper' },
  { e: '🍃', n: 'leaves rustling' },
  { e: '🐈', n: 'cat purring' },
  { e: '🪶', n: 'feather falling' },
];

// ---------- Materials (2-PS1-1, 2-PS1-2) ----------

export interface Material {
  n: string;
  items: Thing[];
}

export const MATERIALS: Material[] = [
  {
    n: 'wood',
    items: [
      { e: '✏️', n: 'pencil' },
      { e: '🎻', n: 'violin' },
      { e: '🪃', n: 'boomerang' },
      { e: '🛶', n: 'canoe' },
      { e: '🪵', n: 'log' },
    ],
  },
  {
    n: 'metal',
    items: [
      { e: '🔑', n: 'key' },
      { e: '🔩', n: 'nut and bolt' },
      { e: '📎', n: 'paper clip' },
      { e: '🪙', n: 'coin' },
      { e: '🔔', n: 'bell' },
      { e: '🍴', n: 'fork and knife' },
    ],
  },
  {
    n: 'glass',
    items: [
      { e: '🪟', n: 'window' },
      { e: '💡', n: 'light bulb' },
      { e: '🔮', n: 'crystal ball' },
    ],
  },
  {
    n: 'cloth',
    items: [
      { e: '👕', n: 'shirt' },
      { e: '🧦', n: 'socks' },
      { e: '🧣', n: 'scarf' },
      { e: '🎒', n: 'backpack' },
      { e: '👗', n: 'dress' },
    ],
  },
  {
    n: 'paper',
    items: [
      { e: '📄', n: 'sheet of paper' },
      { e: '📚', n: 'books' },
      { e: '📦', n: 'cardboard box' },
      { e: '✉️', n: 'envelope' },
      { e: '🗞️', n: 'newspaper' },
    ],
  },
];

export interface PropertyPair {
  id: string;
  ask: string;
  a: { label: string; e: string; items: Thing[] };
  b: { label: string; e: string; items: Thing[] };
  why: string;
}

export const PROPERTY_PAIRS: PropertyPair[] = [
  {
    id: 'hardsoft',
    ask: 'Sort: hard or soft?',
    a: {
      label: 'Hard',
      e: '🪨',
      items: [
        { e: '🧱', n: 'brick' },
        { e: '🔨', n: 'hammer' },
        { e: '🥥', n: 'coconut' },
        { e: '🔑', n: 'key' },
        { e: '🪵', n: 'log' },
      ],
    },
    b: {
      label: 'Soft',
      e: '🧸',
      items: [
        { e: '🧽', n: 'sponge' },
        { e: '🪶', n: 'feather' },
        { e: '🧣', n: 'scarf' },
        { e: '🍞', n: 'bread' },
        { e: '🧶', n: 'yarn' },
      ],
    },
    why: 'Hard things keep their shape when you press them. Soft things squish.',
  },
  {
    id: 'sinkfloat',
    ask: 'Will it sink or float in water?',
    a: {
      label: 'Floats',
      e: '🛶',
      items: [
        { e: '🍃', n: 'leaf' },
        { e: '🪵', n: 'log' },
        { e: '🍎', n: 'apple' },
        { e: '🏐', n: 'beach ball' },
        { e: '🥥', n: 'coconut' },
      ],
    },
    b: {
      label: 'Sinks',
      e: '⚓',
      items: [
        { e: '🪨', n: 'rock' },
        { e: '🔑', n: 'key' },
        { e: '🪙', n: 'coin' },
        { e: '🔩', n: 'bolt' },
        { e: '🧲', n: 'magnet' },
      ],
    },
    why: 'Light things like wood and things full of air float. Heavy, solid things like rock and metal sink.',
  },
  {
    id: 'bendy',
    ask: 'Sort: bendy or stiff?',
    a: {
      label: 'Bendy',
      e: '🎀',
      items: [
        { e: '🧵', n: 'thread' },
        { e: '📄', n: 'paper' },
        { e: '👕', n: 'shirt' },
        { e: '🧣', n: 'scarf' },
        { e: '🧦', n: 'sock' },
      ],
    },
    b: {
      label: 'Stiff',
      e: '🧱',
      items: [
        { e: '🪨', n: 'rock' },
        { e: '🔑', n: 'key' },
        { e: '🪵', n: 'log' },
        { e: '✏️', n: 'pencil' },
        { e: '🔨', n: 'hammer' },
      ],
    },
    why: 'Bendy things change shape when you bend them. Stiff things do not bend.',
  },
];

/** The best material for a job, and why (2-PS1-2). */
export const JOBS: { e: string; job: string; best: string; why: string }[] = [
  { e: '🪟', job: 'a window', best: 'glass', why: 'Glass is clear, so light comes through and you can see out.' },
  { e: '🛏️', job: 'a pillow cover', best: 'cloth', why: 'Cloth is soft and bendy.' },
  { e: '🍳', job: 'a cooking pan', best: 'metal', why: 'Metal is strong and does not burn or melt on the stove.' },
  { e: '🛶', job: 'a boat', best: 'wood', why: 'Wood floats and is strong.' },
  { e: '✈️', job: 'a paper airplane', best: 'paper', why: 'Paper is light and easy to fold.' },
  { e: '🔑', job: 'a key', best: 'metal', why: 'Metal is hard and strong, so the key does not bend or break.' },
  { e: '🧦', job: 'socks', best: 'cloth', why: 'Cloth is soft, bendy, and keeps your feet warm.' },
  { e: '✉️', job: 'an envelope', best: 'paper', why: 'Paper is thin, light, and folds easily.' },
];

// ---------- Solids, liquids, gases (2-PS1-1, 2-PS1-4) ----------

export const STATES: { n: 'solid' | 'liquid' | 'gas'; e: string; why: string; items: Thing[] }[] = [
  {
    n: 'solid',
    e: '🧱',
    why: 'A solid keeps its own shape.',
    items: [
      { e: '🧊', n: 'ice cube' },
      { e: '🪨', n: 'rock' },
      { e: '🍎', n: 'apple' },
      { e: '🔑', n: 'key' },
      { e: '🧸', n: 'teddy bear' },
      { e: '✏️', n: 'pencil' },
      { e: '🪵', n: 'log' },
    ],
  },
  {
    n: 'liquid',
    e: '💧',
    why: 'A liquid flows and takes the shape of its container.',
    items: [
      { e: '💧', n: 'water' },
      { e: '🥛', n: 'milk' },
      { e: '🧃', n: 'juice' },
      { e: '🍯', n: 'honey' },
      { e: '☕', n: 'hot cocoa' },
      { e: '🌧️', n: 'rain' },
    ],
  },
  {
    n: 'gas',
    e: '💨',
    why: 'A gas spreads out to fill all the space it is in.',
    // Only things that really are gas: fog, clouds and smoke are tiny drops or bits in the air, so they are left out.
    items: [
      { e: '💨', n: 'air' },
      { e: '♨️', n: 'steam' },
      { e: '🌬️', n: 'wind' },
      { e: '🎈', n: 'air in a balloon' },
      { e: '🫧', n: 'air in bubbles' },
      { e: '🫁', n: 'air you breathe out' },
    ],
  },
];

export const CHANGES: { e: string; q: string; a: string }[] = [
  { e: '🧊', q: 'What happens to ice in the warm sun?', a: 'It melts.' },
  { e: '💧', q: 'What happens to water in the freezer?', a: 'It freezes.' },
  { e: '🍫', q: 'What happens to chocolate in a hot car?', a: 'It melts.' },
  { e: '🧈', q: 'What happens to butter in a hot pan?', a: 'It melts.' },
  { e: '⛄', q: 'What happens to a snowman on a warm day?', a: 'It melts.' },
  { e: '🍦', q: 'What happens to ice cream on a hot day?', a: 'It melts.' },
  { e: '🧃', q: 'What happens to juice in the freezer?', a: 'It freezes.' },
  { e: '🫖', q: 'What happens to water when it boils in a kettle?', a: 'It turns into steam.' },
];

export const CHANGE_ANSWERS = ['It melts.', 'It freezes.', 'It turns into steam.', 'It turns into a rock.', 'Nothing happens.'];

/** Can the change be undone? (2-PS1-4) */
export const UNDO: { e: string; n: string; yes: boolean; why: string }[] = [
  { e: '💧', n: 'melted ice', yes: true, why: 'Put the water in the freezer and it turns back into ice.' },
  { e: '🍫', n: 'melted chocolate', yes: true, why: 'Let it cool and it gets hard again.' },
  { e: '🧈', n: 'melted butter', yes: true, why: 'Put it in the fridge and it gets solid again.' },
  { e: '🧊', n: 'frozen juice pop', yes: true, why: 'Let it warm up and it melts back into juice.' },
  { e: '🍳', n: 'cooked egg', yes: false, why: 'Cooking changes the egg for good. It cannot become a raw egg again.' },
  { e: '🍞', n: 'burnt toast', yes: false, why: 'Burning changes the bread for good.' },
  { e: '🍪', n: 'baked cookie', yes: false, why: 'Baking changes the dough for good.' },
  { e: '🔥', n: 'burned wood (ashes)', yes: false, why: 'Burned wood turns to ash and smoke. It cannot turn back into wood.' },
];

// ---------- Magnets and forces (3-PS2-1, 3-PS2-3) ----------

/** Things made of iron or steel, which magnets pull. */
export const MAGNETIC: Thing[] = [
  { e: '📎', n: 'steel paper clip' },
  { e: '🔩', n: 'steel nut and bolt' },
  { e: '🧷', n: 'safety pin' },
  { e: '🔧', n: 'steel wrench' },
  { e: '⚙️', n: 'iron gear' },
  { e: '🪛', n: 'screwdriver' },
];

export const NOT_MAGNETIC: Thing[] = [
  { e: '🪵', n: 'wood' },
  { e: '🧸', n: 'teddy bear' },
  { e: '📄', n: 'paper' },
  { e: '🍎', n: 'apple' },
  { e: '🧦', n: 'sock' },
  { e: '🎈', n: 'balloon' },
  { e: '✏️', n: 'pencil' },
  { e: '🧽', n: 'sponge' },
];
