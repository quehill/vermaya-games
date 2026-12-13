// Structural analysis content (grades 1-3): compound words, endings, prefixes, suffixes, contractions, syllables.

/** Compound words as [first part, second part]; an emoji when there is a clear picture. */
export const COMPOUND_WORDS: { a: string; b: string; emoji?: string }[] = [
  { a: 'sun', b: 'shine' },
  { a: 'rain', b: 'bow', emoji: '🌈' },
  { a: 'rain', b: 'coat' },
  { a: 'rain', b: 'drop' },
  { a: 'snow', b: 'man', emoji: '⛄' },
  { a: 'snow', b: 'ball' },
  { a: 'snow', b: 'flake', emoji: '❄️' },
  { a: 'foot', b: 'ball', emoji: '🏈' },
  { a: 'base', b: 'ball', emoji: '⚾' },
  { a: 'bed', b: 'room' },
  { a: 'bath', b: 'tub' },
  { a: 'cup', b: 'cake', emoji: '🧁' },
  { a: 'pan', b: 'cake', emoji: '🥞' },
  { a: 'pop', b: 'corn', emoji: '🍿' },
  { a: 'star', b: 'fish' },
  { a: 'gold', b: 'fish' },
  { a: 'sail', b: 'boat', emoji: '⛵' },
  { a: 'mail', b: 'box', emoji: '📫' },
  { a: 'sand', b: 'box' },
  { a: 'back', b: 'pack', emoji: '🎒' },
  { a: 'tooth', b: 'brush', emoji: '🪥' },
  { a: 'air', b: 'plane', emoji: '✈️' },
  { a: 'play', b: 'ground' },
  { a: 'home', b: 'work' },
  { a: 'note', b: 'book', emoji: '📓' },
  { a: 'sun', b: 'flower', emoji: '🌻' },
  { a: 'butter', b: 'fly', emoji: '🦋' },
  { a: 'lady', b: 'bug', emoji: '🐞' },
  { a: 'cow', b: 'boy', emoji: '🤠' },
  { a: 'tea', b: 'pot', emoji: '🫖' },
  { a: 'key', b: 'board', emoji: '⌨️' },
  { a: 'hot', b: 'dog', emoji: '🌭' },
  { a: 'door', b: 'bell' },
  { a: 'bird', b: 'house' },
  { a: 'dog', b: 'house' },
  { a: 'sun', b: 'set', emoji: '🌇' },
  { a: 'sea', b: 'shell' },
  { a: 'water', b: 'melon', emoji: '🍉' },
  { a: 'pine', b: 'apple', emoji: '🍍' },
  { a: 'sun', b: 'glasses', emoji: '🕶️' },
];

/** Nouns and their plural ending. */
export const PLURALS: { word: string; end: 's' | 'es'; emoji?: string }[] = [
  { word: 'cat', end: 's', emoji: '🐱' },
  { word: 'dog', end: 's', emoji: '🐶' },
  { word: 'cup', end: 's', emoji: '☕' },
  { word: 'hat', end: 's', emoji: '🎩' },
  { word: 'pig', end: 's', emoji: '🐷' },
  { word: 'bed', end: 's', emoji: '🛏️' },
  { word: 'book', end: 's', emoji: '📖' },
  { word: 'tree', end: 's', emoji: '🌳' },
  { word: 'frog', end: 's', emoji: '🐸' },
  { word: 'duck', end: 's', emoji: '🦆' },
  { word: 'car', end: 's', emoji: '🚗' },
  { word: 'kite', end: 's', emoji: '🪁' },
  { word: 'bike', end: 's', emoji: '🚲' },
  { word: 'star', end: 's', emoji: '⭐' },
  { word: 'egg', end: 's', emoji: '🥚' },
  { word: 'sock', end: 's', emoji: '🧦' },
  { word: 'fox', end: 'es', emoji: '🦊' },
  { word: 'box', end: 'es', emoji: '📦' },
  { word: 'bus', end: 'es', emoji: '🚌' },
  { word: 'dish', end: 'es' },
  { word: 'brush', end: 'es' },
  { word: 'bench', end: 'es' },
  { word: 'lunch', end: 'es' },
  { word: 'watch', end: 'es', emoji: '⌚' },
  { word: 'glass', end: 'es' },
  { word: 'dress', end: 'es', emoji: '👗' },
  { word: 'peach', end: 'es', emoji: '🍑' },
  { word: 'wish', end: 'es' },
  { word: 'beach', end: 'es' },
  { word: 'inch', end: 'es' },
  { word: 'class', end: 'es' },
  { word: 'kiss', end: 'es' },
];

export type VerbRule = 'add' | 'double' | 'drop-e';

/** Verbs that work in "Yesterday, we ___." and "Right now, we are ___." */
export const VERBS: { base: string; rule: VerbRule }[] = [
  { base: 'jump', rule: 'add' },
  { base: 'play', rule: 'add' },
  { base: 'walk', rule: 'add' },
  { base: 'help', rule: 'add' },
  { base: 'paint', rule: 'add' },
  { base: 'cook', rule: 'add' },
  { base: 'rest', rule: 'add' },
  { base: 'climb', rule: 'add' },
  { base: 'hop', rule: 'double' },
  { base: 'stop', rule: 'double' },
  { base: 'clap', rule: 'double' },
  { base: 'skip', rule: 'double' },
  { base: 'hug', rule: 'double' },
  { base: 'shop', rule: 'double' },
  { base: 'jog', rule: 'double' },
  { base: 'bake', rule: 'drop-e' },
  { base: 'smile', rule: 'drop-e' },
  { base: 'dance', rule: 'drop-e' },
  { base: 'hike', rule: 'drop-e' },
  { base: 'wave', rule: 'drop-e' },
  { base: 'skate', rule: 'drop-e' },
];

export function inflect(base: string, rule: VerbRule, suffix: 'ed' | 'ing'): string {
  if (rule === 'double') return base + base[base.length - 1] + suffix;
  if (rule === 'drop-e') return base.slice(0, -1) + suffix;
  return base + suffix;
}

export type AdjRule = 'add' | 'double' | 'drop-e' | 'y-i';

export const ADJECTIVES: { base: string; rule: AdjRule }[] = [
  { base: 'small', rule: 'add' },
  { base: 'tall', rule: 'add' },
  { base: 'fast', rule: 'add' },
  { base: 'long', rule: 'add' },
  { base: 'cold', rule: 'add' },
  { base: 'old', rule: 'add' },
  { base: 'slow', rule: 'add' },
  { base: 'loud', rule: 'add' },
  { base: 'soft', rule: 'add' },
  { base: 'big', rule: 'double' },
  { base: 'hot', rule: 'double' },
  { base: 'wet', rule: 'double' },
  { base: 'thin', rule: 'double' },
  { base: 'nice', rule: 'drop-e' },
  { base: 'large', rule: 'drop-e' },
  { base: 'cute', rule: 'drop-e' },
  { base: 'happy', rule: 'y-i' },
  { base: 'funny', rule: 'y-i' },
  { base: 'busy', rule: 'y-i' },
  { base: 'silly', rule: 'y-i' },
];

export function compare(base: string, rule: AdjRule, suffix: 'er' | 'est'): string {
  if (rule === 'double') return base + base[base.length - 1] + suffix;
  if (rule === 'drop-e') return base.slice(0, -1) + suffix;
  if (rule === 'y-i') return base.slice(0, -1) + 'i' + suffix;
  return base + suffix;
}

/** Sentences where grammar ("than" vs "the ...est") decides the form. */
export const COMPARE_SENTENCES: { text: string; base: string; form: 'er' | 'est'; emoji: string }[] = [
  { text: 'An elephant is ___ than a mouse.', base: 'big', form: 'er', emoji: '🐘' },
  { text: 'A cheetah is the ___ animal on land.', base: 'fast', form: 'est', emoji: '🐆' },
  { text: 'A giraffe is ___ than a horse.', base: 'tall', form: 'er', emoji: '🦒' },
  { text: 'The sun is ___ than a campfire.', base: 'hot', form: 'er', emoji: '☀️' },
  { text: 'A snail is ___ than a rabbit.', base: 'slow', form: 'er', emoji: '🐌' },
  { text: 'The blue whale is the ___ animal in the world.', base: 'big', form: 'est', emoji: '🐋' },
  { text: 'Grandpa is ___ than me.', base: 'old', form: 'er', emoji: '👴' },
  { text: 'A drum is ___ than a whisper.', base: 'loud', form: 'er', emoji: '🥁' },
  { text: 'Winter is the ___ time of the year.', base: 'cold', form: 'est', emoji: '⛄' },
  { text: 'An ant is ___ than a dog.', base: 'small', form: 'er', emoji: '🐜' },
  { text: 'A pillow is ___ than a rock.', base: 'soft', form: 'er', emoji: '🛏️' },
  { text: 'A train is ___ than a car.', base: 'long', form: 'er', emoji: '🚆' },
  { text: 'That was the ___ joke I ever heard!', base: 'funny', form: 'est', emoji: '😂' },
  { text: 'Saturday is my ___ day of the week.', base: 'happy', form: 'est', emoji: '😀' },
  { text: 'A puppy is ___ than a rock.', base: 'cute', form: 'er', emoji: '🐶' },
  { text: 'The ocean is ___ than a pond.', base: 'large', form: 'er', emoji: '🌊' },
  { text: 'A noodle is ___ than a carrot.', base: 'thin', form: 'er', emoji: '🍜' },
  { text: 'My dog is the ___ dog on our street.', base: 'silly', form: 'est', emoji: '🐕' },
];

export const CONTRACTIONS: [string, string][] = [
  ['do not', "don't"],
  ['can not', "can't"],
  ['is not', "isn't"],
  ['I am', "I'm"],
  ['it is', "it's"],
  ['we are', "we're"],
  ['they are', "they're"],
  ['you are', "you're"],
  ['I will', "I'll"],
  ['she is', "she's"],
  ['he is', "he's"],
  ['let us', "let's"],
  ['did not', "didn't"],
  ['was not', "wasn't"],
  ['I have', "I've"],
  ['we will', "we'll"],
  ['are not', "aren't"],
  ['does not', "doesn't"],
  ['has not', "hasn't"],
  ['will not', "won't"],
];

export type Prefix = 'un' | 're' | 'pre';

export const PREFIX_MEANING: Record<Prefix, { gloss: (base: string) => string; means: string }> = {
  un: { gloss: (b) => `not ${b}`, means: 'not' },
  re: { gloss: (b) => `${b} again`, means: 'again' },
  pre: { gloss: (b) => `${b} before`, means: 'before' },
};

export const PREFIX_WORDS: { prefix: Prefix; base: string }[] = [
  ...['happy', 'kind', 'safe', 'fair', 'able', 'clear', 'well', 'lucky', 'tidy', 'sure'].map((base) => ({ prefix: 'un' as const, base })),
  ...['do', 'read', 'fill', 'tell', 'write', 'play', 'use', 'paint', 'build', 'heat', 'tie', 'check'].map((base) => ({ prefix: 're' as const, base })),
  ...['heat', 'view', 'test', 'pay', 'cut', 'wash', 'plan', 'set'].map((base) => ({ prefix: 'pre' as const, base })),
];

export type Suffix = 'ful' | 'less' | 'ly';

export const SUFFIX_MEANING: Record<Suffix, { gloss: (base: string) => string; means: string }> = {
  ful: { gloss: (b) => `full of ${b}`, means: 'full of' },
  less: { gloss: (b) => `without ${b}`, means: 'without' },
  ly: { gloss: (b) => `in a ${b} way`, means: 'in a ... way' },
};

export const SUFFIX_WORDS: { suffix: Suffix; base: string }[] = [
  ...['help', 'care', 'hope', 'joy', 'fear', 'color', 'play', 'use', 'pain'].map((base) => ({ suffix: 'ful' as const, base })),
  ...['help', 'care', 'hope', 'fear', 'home', 'sleep', 'use', 'pain', 'end'].map((base) => ({ suffix: 'less' as const, base })),
  ...['quick', 'slow', 'kind', 'loud', 'soft', 'sad', 'brave', 'quiet', 'neat', 'safe'].map((base) => ({ suffix: 'ly' as const, base })),
];

/** Words split into syllables (as divided in print). */
export const SYLLABLE_WORDS: string[] = [
  'rab-bit', 'kit-ten', 'mit-ten', 'muf-fin', 'pup-py', 'hap-py', 'bas-ket', 'nap-kin', 'pic-nic', 'sun-set',
  'cup-cake', 'in-sect', 'help-ful', 'hel-lo', 'pen-cil', 'wag-on', 'rob-in', 'lem-on', 'ti-ger', 'ro-bot',
  'mu-sic', 'pa-per', 'ba-by', 'spi-der', 'tu-lip', 'ze-bra', 'can-dle', 'ta-ble', 'pur-ple', 'tur-tle',
  'ba-na-na', 'el-e-phant', 'to-ma-to', 'di-no-saur', 'but-ter-fly', 'um-brel-la', 'won-der-ful', 'kan-ga-roo',
  'hos-pi-tal', 'fan-tas-tic', 'wa-ter-mel-on', 'cat-er-pil-lar', 'hel-i-cop-ter', 'al-li-ga-tor', 'cal-en-dar',
];
