// Picture words for listening (phonological awareness) games.
// Sounds are written as simple codes, never spoken: short vowels a e i o u; long vowels A E I O;
// oo (moon), uu (book), ow (cow), aw (ball), ar, or, er, air, ear; consonants as letters plus sh ch th ng.

import { PAUSE } from '../engine/speech';

export interface Pic {
  word: string;
  emoji: string;
  /** Syllables as spelled (for showing). */
  syl: string[];
  /** Syllables as the speech engine should say them, joined with PAUSE. */
  sylSay: string;
  /** Phonemes, for one-syllable words. */
  ph?: string[];
  /** First sound. */
  first: string;
}

const one = (word: string, emoji: string, ph: string): Pic => {
  const sounds = ph.split(' ');
  return { word, emoji, syl: [word], sylSay: word, ph: sounds, first: sounds[0] };
};

const multi = (word: string, emoji: string, syl: string, say: string, first: string): Pic => ({
  word,
  emoji,
  syl: syl.split('-'),
  sylSay: say.split('|').join(PAUSE),
  first,
});

export const VOWEL_SOUNDS = new Set(['a', 'e', 'i', 'o', 'u', 'A', 'E', 'I', 'O', 'oo', 'uu', 'ow', 'aw', 'oy', 'ar', 'or', 'er', 'air', 'ear']);

export const PICS: Pic[] = [
  // short a
  one('cat', '🐱', 'k a t'),
  one('hat', '🎩', 'h a t'),
  one('bat', '🦇', 'b a t'),
  one('rat', '🐀', 'r a t'),
  one('van', '🚐', 'v a n'),
  one('map', '🗺️', 'm a p'),
  one('cap', '🧢', 'k a p'),
  one('ram', '🐏', 'r a m'),
  one('hand', '✋', 'h a n d'),
  one('ant', '🐜', 'a n t'),
  one('crab', '🦀', 'k r a b'),
  one('flag', '🚩', 'f l a g'),
  // short o
  one('dog', '🐶', 'd o g'),
  one('log', '🪵', 'l o g'),
  one('frog', '🐸', 'f r o g'),
  one('fox', '🦊', 'f o k s'),
  one('box', '📦', 'b o k s'),
  one('sock', '🧦', 's o k'),
  one('rock', '🪨', 'r o k'),
  one('lock', '🔒', 'l o k'),
  one('clock', '🕐', 'k l o k'),
  // short u
  one('sun', '☀️', 's u n'),
  one('bus', '🚌', 'b u s'),
  one('cup', '☕', 'k u p'),
  one('bug', '🐛', 'b u g'),
  one('nut', '🥜', 'n u t'),
  one('hut', '🛖', 'h u t'),
  one('duck', '🦆', 'd u k'),
  one('truck', '🚚', 't r u k'),
  one('drum', '🥁', 'd r u m'),
  one('skunk', '🦨', 's k u n k'),
  // short i
  one('pig', '🐷', 'p i g'),
  one('ship', '🚢', 'sh i p'),
  one('fish', '🐟', 'f i sh'),
  one('milk', '🥛', 'm i l k'),
  one('gift', '🎁', 'g i f t'),
  one('brick', '🧱', 'b r i k'),
  one('ring', '💍', 'r i ng'),
  one('chick', '🐤', 'ch i k'),
  // short e
  one('bed', '🛏️', 'b e d'),
  one('sled', '🛷', 's l e d'),
  one('bread', '🍞', 'b r e d'),
  one('hen', '🐔', 'h e n'),
  one('pen', '🖊️', 'p e n'),
  one('ten', '🔟', 't e n'),
  one('web', '🕸️', 'w e b'),
  one('net', '🥅', 'n e t'),
  one('egg', '🥚', 'e g'),
  one('leg', '🦵', 'l e g'),
  one('tent', '⛺', 't e n t'),
  one('bell', '🔔', 'b e l'),
  one('shell', '🐚', 'sh e l'),
  // long vowels
  one('cake', '🎂', 'k A k'),
  one('snake', '🐍', 's n A k'),
  one('skate', '⛸️', 's k A t'),
  one('whale', '🐳', 'w A l'),
  one('snail', '🐌', 's n A l'),
  one('rain', '🌧️', 'r A n'),
  one('train', '🚆', 't r A n'),
  one('chain', '⛓️', 'ch A n'),
  one('plane', '✈️', 'p l A n'),
  one('bee', '🐝', 'b E'),
  one('tree', '🌳', 't r E'),
  one('key', '🔑', 'k E'),
  one('sheep', '🐑', 'sh E p'),
  one('leaf', '🍃', 'l E f'),
  one('cheese', '🧀', 'ch E z'),
  one('seal', '🦭', 's E l'),
  one('bike', '🚲', 'b I k'),
  one('kite', '🪁', 'k I t'),
  one('pie', '🥧', 'p I'),
  one('tie', '👔', 't I'),
  one('fly', '🪰', 'f l I'),
  one('nine', '9️⃣', 'n I n'),
  one('five', '5️⃣', 'f I v'),
  one('nose', '👃', 'n O z'),
  one('rose', '🌹', 'r O z'),
  one('bone', '🦴', 'b O n'),
  one('phone', '📱', 'f O n'),
  one('boat', '⛵', 'b O t'),
  one('goat', '🐐', 'g O t'),
  one('coat', '🧥', 'k O t'),
  one('soap', '🧼', 's O p'),
  one('globe', '🌍', 'g l O b'),
  one('ghost', '👻', 'g O s t'),
  // other vowels
  one('moon', '🌙', 'm oo n'),
  one('spoon', '🥄', 's p oo n'),
  one('shoe', '👟', 'sh oo'),
  one('boot', '👢', 'b oo t'),
  one('juice', '🧃', 'j oo s'),
  one('book', '📖', 'b uu k'),
  one('foot', '🦶', 'f uu t'),
  one('cow', '🐄', 'k ow'),
  one('house', '🏠', 'h ow s'),
  one('mouse', '🐭', 'm ow s'),
  one('owl', '🦉', 'ow l'),
  one('crown', '👑', 'k r ow n'),
  one('cloud', '☁️', 'k l ow d'),
  one('bear', '🐻', 'b air'),
  one('pear', '🍐', 'p air'),
  one('chair', '🪑', 'ch air'),
  one('horse', '🐴', 'h or s'),
  one('fork', '🍴', 'f or k'),
  one('corn', '🌽', 'k or n'),
  one('bird', '🐦', 'b er d'),
  one('shirt', '👕', 'sh er t'),
  one('worm', '🪱', 'w er m'),
  one('ball', '⚽', 'b aw l'),
  one('deer', '🦌', 'd ear'),
  one('ear', '👂', 'ear'),
  one('car', '🚗', 'k ar'),
  one('star', '⭐', 's t ar'),
  one('yarn', '🧶', 'y ar n'),
  one('shark', '🦈', 'sh ar k'),
  // two syllables
  multi('rabbit', '🐰', 'rab-bit', 'rab|bit', 'r'),
  multi('apple', '🍎', 'ap-ple', 'ap|pull', 'a'),
  multi('lemon', '🍋', 'lem-on', 'lem|un', 'l'),
  multi('lion', '🦁', 'li-on', 'lie|un', 'l'),
  multi('zebra', '🦓', 'ze-bra', 'zee|bruh', 'z'),
  multi('tiger', '🐯', 'ti-ger', 'tie|gur', 't'),
  multi('monkey', '🐒', 'mon-key', 'mun|key', 'm'),
  multi('panda', '🐼', 'pan-da', 'pan|duh', 'p'),
  multi('baby', '👶', 'ba-by', 'bay|bee', 'b'),
  multi('robot', '🤖', 'ro-bot', 'roe|bot', 'r'),
  multi('rocket', '🚀', 'rock-et', 'rock|it', 'r'),
  multi('pumpkin', '🎃', 'pump-kin', 'pump|kin', 'p'),
  multi('candy', '🍬', 'can-dy', 'can|dee', 'k'),
  multi('cookie', '🍪', 'cook-ie', 'cook|ee', 'k'),
  multi('pencil', '✏️', 'pen-cil', 'pen|sill', 'p'),
  multi('penguin', '🐧', 'pen-guin', 'pen|gwin', 'p'),
  multi('spider', '🕷️', 'spi-der', 'spy|der', 's'),
  multi('carrot', '🥕', 'car-rot', 'care|ut', 'k'),
  multi('dragon', '🐉', 'drag-on', 'drag|un', 'd'),
  multi('candle', '🕯️', 'can-dle', 'can|dull', 'k'),
  multi('camel', '🐪', 'cam-el', 'cam|ul', 'k'),
  multi('parrot', '🦜', 'par-rot', 'pair|ut', 'p'),
  multi('lizard', '🦎', 'liz-ard', 'liz|erd', 'l'),
  multi('turtle', '🐢', 'tur-tle', 'tur|tull', 't'),
  multi('balloon', '🎈', 'bal-loon', 'buh|loon', 'b'),
  multi('popcorn', '🍿', 'pop-corn', 'pop|corn', 'p'),
  multi('cupcake', '🧁', 'cup-cake', 'cup|cake', 'k'),
  multi('rainbow', '🌈', 'rain-bow', 'rain|bow', 'r'),
  multi('snowman', '⛄', 'snow-man', 'snow|man', 's'),
  multi('football', '🏈', 'foot-ball', 'foot|ball', 'f'),
  multi('hotdog', '🌭', 'hot-dog', 'hot|dog', 'h'),
  multi('pancake', '🥞', 'pan-cake', 'pan|cake', 'p'),
  multi('mailbox', '📫', 'mail-box', 'mail|box', 'm'),
  multi('cowboy', '🤠', 'cow-boy', 'cow|boy', 'k'),
  multi('backpack', '🎒', 'back-pack', 'back|pack', 'b'),
  multi('teapot', '🫖', 'tea-pot', 'tea|pot', 't'),
  multi('keyboard', '⌨️', 'key-board', 'key|board', 'k'),
  // three syllables
  multi('banana', '🍌', 'ba-na-na', 'buh|nan|uh', 'b'),
  multi('kangaroo', '🦘', 'kan-ga-roo', 'kang|guh|roo', 'k'),
  multi('octopus', '🐙', 'oc-to-pus', 'ock|tuh|puss', 'o'),
  multi('umbrella', '☂️', 'um-brel-la', 'um|brell|uh', 'u'),
  multi('tomato', '🍅', 'to-ma-to', 'tuh|may|toe', 't'),
  multi('potato', '🥔', 'po-ta-to', 'puh|tay|toe', 'p'),
  multi('dinosaur', '🦕', 'di-no-saur', 'die|nuh|sore', 'd'),
  multi('elephant', '🐘', 'el-e-phant', 'el|uh|funt', 'e'),
  multi('hamburger', '🍔', 'ham-bur-ger', 'ham|bur|gur', 'h'),
  multi('strawberry', '🍓', 'straw-ber-ry', 'straw|bear|ee', 's'),
  multi('pineapple', '🍍', 'pine-ap-ple', 'pine|ap|pull', 'p'),
  multi('butterfly', '🦋', 'but-ter-fly', 'butt|er|fly', 'b'),
  multi('computer', '💻', 'com-pu-ter', 'cum|pew|tur', 'k'),
  multi('ladybug', '🐞', 'la-dy-bug', 'lay|dee|bug', 'l'),
  multi('sunflower', '🌻', 'sun-flow-er', 'sun|flow|er', 's'),
  multi('gorilla', '🦍', 'go-ril-la', 'guh|rill|uh', 'g'),
  multi('flamingo', '🦩', 'fla-min-go', 'fluh|ming|go', 'f'),
  multi('piano', '🎹', 'pi-an-o', 'pee|an|oh', 'p'),
  multi('telephone', '☎️', 'tel-e-phone', 'tel|uh|phone', 't'),
  multi('broccoli', '🥦', 'broc-co-li', 'brock|uh|lee', 'b'),
  // four syllables
  multi('watermelon', '🍉', 'wa-ter-mel-on', 'wah|ter|mel|un', 'w'),
  multi('helicopter', '🚁', 'hel-i-cop-ter', 'hel|ee|cop|ter', 'h'),
  multi('avocado', '🥑', 'av-o-ca-do', 'av|uh|cah|doe', 'a'),
  multi('motorcycle', '🏍️', 'mo-tor-cy-cle', 'moe|ter|sigh|cul', 'm'),
];

export const PIC_BY_WORD: Record<string, Pic> = Object.fromEntries(PICS.map((p) => [p.word, p]));

export const ONE_SYLLABLE = PICS.filter((p) => p.ph);

/** The rhyming part: the vowel sound and everything after it. */
export function rimeOf(p: Pic): string | undefined {
  if (!p.ph) return undefined;
  const v = p.ph.findIndex((s) => VOWEL_SOUNDS.has(s));
  return p.ph.slice(v).join(' ');
}

export const lastSound = (p: Pic) => p.ph![p.ph!.length - 1];

/** The vowel sound of a one-syllable word. */
export const vowelOf = (p: Pic) => p.ph!.find((s) => VOWEL_SOUNDS.has(s))!;

/** Picture words grouped by rhyme (only groups with two or more). */
export const RHYME_GROUPS: Pic[][] = (() => {
  const groups: Record<string, Pic[]> = {};
  for (const p of ONE_SYLLABLE) (groups[rimeOf(p)!] ??= []).push(p);
  return Object.values(groups).filter((g) => g.length >= 2);
})();

/** How to name a sound in an explanation (spoken by TTS, so letter names, not "kuh"). */
export const SOUND_NAME: Record<string, string> = {
  a: 'short a',
  e: 'short e',
  i: 'short i',
  o: 'short o',
  u: 'short u',
  A: 'long a',
  E: 'long e',
  I: 'long i',
  O: 'long o',
  oo: 'oo',
  uu: 'oo',
  ow: 'ow',
  aw: 'aw',
  ar: 'ar',
  or: 'or',
  er: 'er',
  air: 'air',
  ear: 'ear',
  sh: 'sh',
  ch: 'ch',
  th: 'th',
  ng: 'ng',
};
export const soundName = (s: string) => SOUND_NAME[s] ?? s;

/** Choice info so a picture choice names itself aloud without printing the word. */
export function picInfo(pics: Pic[]): Record<string, { say: string }> {
  return Object.fromEntries(pics.map((p) => [p.emoji, { say: p.word }]));
}

/** Picture choice info that also prints the word (when reading it gives nothing away). */
export function picInfoLabeled(pics: Pic[]): Record<string, { say: string; small: string }> {
  return Object.fromEntries(pics.map((p) => [p.emoji, { say: p.word, small: p.word }]));
}

export interface Compound {
  word: string;
  a: string;
  b: string;
}

/** Compound words with a picture; parts that are also picture words can be used for deletion tasks. */
export const COMPOUND_PICS: Compound[] = [
  { word: 'popcorn', a: 'pop', b: 'corn' },
  { word: 'cupcake', a: 'cup', b: 'cake' },
  { word: 'rainbow', a: 'rain', b: 'bow' },
  { word: 'snowman', a: 'snow', b: 'man' },
  { word: 'football', a: 'foot', b: 'ball' },
  { word: 'hotdog', a: 'hot', b: 'dog' },
  { word: 'pancake', a: 'pan', b: 'cake' },
  { word: 'mailbox', a: 'mail', b: 'box' },
  { word: 'cowboy', a: 'cow', b: 'boy' },
  { word: 'backpack', a: 'back', b: 'pack' },
  { word: 'teapot', a: 'tea', b: 'pot' },
  { word: 'keyboard', a: 'key', b: 'board' },
  { word: 'sunflower', a: 'sun', b: 'flower' },
  { word: 'ladybug', a: 'lady', b: 'bug' },
  { word: 'butterfly', a: 'butter', b: 'fly' },
];

/** Pictures for the leftover part in "say X without Y" tasks (beyond PICS). */
export const PART_PICS: Pic[] = [
  one('man', '👨', 'm a n'),
  one('boy', '👦', 'b oy'),
  one('bow', '🎀', 'b O'),
  multi('flower', '🌸', 'flow-er', 'flow|er', 'f'),
  multi('butter', '🧈', 'but-ter', 'butt|er', 'b'),
  one('snow', '❄️', 's n O'),
];

export function partPic(word: string): Pic | undefined {
  return PIC_BY_WORD[word] ?? PART_PICS.find((p) => p.word === word);
}

/** Print word families (rimes) of decodable words, for rhyming in print and word chains. */
export const WORD_FAMILIES: Record<string, string[]> = {
  at: ['cat', 'bat', 'hat', 'mat', 'sat', 'rat', 'fat', 'pat'],
  an: ['can', 'fan', 'man', 'pan', 'ran', 'van', 'tan'],
  ig: ['big', 'dig', 'fig', 'pig', 'wig', 'jig'],
  op: ['hop', 'mop', 'pop', 'top', 'stop', 'shop'],
  ug: ['bug', 'hug', 'mug', 'rug', 'tug', 'jug', 'plug'],
  en: ['hen', 'pen', 'ten', 'men', 'den'],
  et: ['jet', 'net', 'pet', 'wet', 'get', 'let', 'vet'],
  ot: ['cot', 'dot', 'hot', 'lot', 'not', 'pot', 'got'],
  ip: ['dip', 'hip', 'lip', 'rip', 'sip', 'tip', 'zip', 'ship'],
  un: ['bun', 'fun', 'run', 'sun', 'spun'],
  ake: ['bake', 'cake', 'lake', 'make', 'rake', 'take', 'snake'],
  ing: ['king', 'ring', 'sing', 'wing', 'swing', 'thing'],
  ell: ['bell', 'fell', 'sell', 'tell', 'well', 'shell', 'yell'],
  ock: ['dock', 'lock', 'rock', 'sock', 'clock', 'block'],
  ill: ['fill', 'hill', 'mill', 'pill', 'will', 'spill'],
  ay: ['day', 'hay', 'may', 'play', 'say', 'way', 'stay'],
  ight: ['light', 'might', 'night', 'right', 'sight', 'tight', 'bright'],
  ain: ['pain', 'rain', 'main', 'train', 'gain', 'chain'],
  ack: ['back', 'pack', 'sack', 'tack', 'black', 'snack'],
  ine: ['fine', 'line', 'mine', 'nine', 'pine', 'shine'],
};
