export type WordPattern = 'cvc' | 'blend' | 'digraph' | 'long';

export interface PicWord {
  word: string;
  emoji: string;
  /** Graphemes (sound spellings) separated by '-', used for orthographic mapping. */
  graphemes: string;
  pattern: WordPattern;
}

const w = (graphemes: string, emoji: string, pattern: WordPattern): PicWord => ({
  word: graphemes.replace(/-/g, ''),
  emoji,
  graphemes,
  pattern,
});

export const PIC_WORDS: PicWord[] = [
  // CVC (short vowels)
  w('c-a-t', '🐱', 'cvc'),
  w('d-o-g', '🐶', 'cvc'),
  w('s-u-n', '☀️', 'cvc'),
  w('b-u-s', '🚌', 'cvc'),
  w('p-i-g', '🐷', 'cvc'),
  w('h-a-t', '🎩', 'cvc'),
  w('b-e-d', '🛏️', 'cvc'),
  w('c-u-p', '☕', 'cvc'),
  w('f-o-x', '🦊', 'cvc'),
  w('m-a-p', '🗺️', 'cvc'),
  w('v-a-n', '🚐', 'cvc'),
  w('w-e-b', '🕸️', 'cvc'),
  w('b-a-t', '🦇', 'cvc'),
  w('b-o-x', '📦', 'cvc'),
  w('p-e-n', '🖊️', 'cvc'),
  w('h-e-n', '🐔', 'cvc'),
  w('b-u-g', '🐛', 'cvc'),
  w('n-u-t', '🥜', 'cvc'),
  w('r-a-t', '🐀', 'cvc'),
  w('l-o-g', '🪵', 'cvc'),
  w('l-e-g', '🦵', 'cvc'),
  w('t-e-n', '🔟', 'cvc'),
  w('n-e-t', '🥅', 'cvc'),
  w('h-u-t', '🛖', 'cvc'),
  w('c-a-p', '🧢', 'cvc'),
  w('r-a-m', '🐏', 'cvc'),
  w('s-i-x', '6️⃣', 'cvc'),
  // Consonant blends
  w('f-r-o-g', '🐸', 'blend'),
  w('c-r-a-b', '🦀', 'blend'),
  w('d-r-u-m', '🥁', 'blend'),
  w('f-l-a-g', '🚩', 'blend'),
  w('s-t-a-r', '⭐', 'blend'),
  w('s-l-e-d', '🛷', 'blend'),
  w('m-i-l-k', '🥛', 'blend'),
  w('p-l-a-n-t', '🌱', 'blend'),
  w('t-e-n-t', '⛺', 'blend'),
  w('h-a-n-d', '✋', 'blend'),
  w('g-i-f-t', '🎁', 'blend'),
  w('c-l-o-ck', '🕐', 'blend'),
  w('t-r-u-ck', '🚚', 'blend'),
  w('a-n-t', '🐜', 'blend'),
  w('s-k-u-n-k', '🦨', 'blend'),
  w('b-r-i-ck', '🧱', 'blend'),
  w('s-t-o-p', '🛑', 'blend'),
  w('c-l-a-p', '👏', 'blend'),
  w('s-w-i-m', '🏊', 'blend'),
  // Digraphs (two letters, one sound)
  w('sh-i-p', '🚢', 'digraph'),
  w('f-i-sh', '🐟', 'digraph'),
  w('d-u-ck', '🦆', 'digraph'),
  w('ch-i-ck', '🐤', 'digraph'),
  w('sh-e-ll', '🐚', 'digraph'),
  w('s-o-ck', '🧦', 'digraph'),
  w('b-a-th', '🛁', 'digraph'),
  w('sh-ar-k', '🦈', 'digraph'),
  w('r-o-ck', '🪨', 'digraph'),
  w('l-o-ck', '🔒', 'digraph'),
  w('r-i-ng', '💍', 'digraph'),
  w('ch-e-ck', '✔️', 'digraph'),
  w('sh-ir-t', '👕', 'digraph'),
  w('ch-air', '🪑', 'digraph'),
  // Long vowels (silent e and vowel teams)
  w('c-a-k-e', '🎂', 'long'),
  w('b-i-k-e', '🚲', 'long'),
  w('r-o-s-e', '🌹', 'long'),
  w('n-o-s-e', '👃', 'long'),
  w('b-o-n-e', '🦴', 'long'),
  w('s-n-a-k-e', '🐍', 'long'),
  w('wh-a-l-e', '🐳', 'long'),
  w('p-l-a-n-e', '✈️', 'long'),
  w('b-oa-t', '⛵', 'long'),
  w('g-oa-t', '🐐', 'long'),
  w('t-r-ee', '🌳', 'long'),
  w('b-ee', '🐝', 'long'),
  w('sh-ee-p', '🐑', 'long'),
  w('l-ea-f', '🍃', 'long'),
  w('r-ai-n', '🌧️', 'long'),
  w('t-r-ai-n', '🚆', 'long'),
  w('m-oo-n', '🌙', 'long'),
  w('k-i-t-e', '🪁', 'long'),
  w('g-l-o-b-e', '🌍', 'long'),
  w('s-k-a-t-e', '⛸️', 'long'),
  w('n-i-n-e', '9️⃣', 'long'),
  w('f-i-v-e', '5️⃣', 'long'),
  w('p-ie', '🥧', 'long'),
  w('t-ie', '👔', 'long'),
  w('k-ey', '🔑', 'long'),
  w('s-ea-l', '🦭', 'long'),
  w('s-oa-p', '🧼', 'long'),
  w('s-n-ai-l', '🐌', 'long'),
  w('s-p-oo-n', '🥄', 'long'),
  w('b-oo-t', '👢', 'long'),
  w('c-oa-t', '🧥', 'long'),
];

export const wordsByPattern = (p: WordPattern) => PIC_WORDS.filter((x) => x.pattern === p);
export const graphemesOf = (pw: PicWord) => pw.graphemes.split('-');

/** Starting-sound pictures for letter games. Letters without a clear picture are skipped. */
export const LETTER_PICTURES: Record<string, { word: string; emoji: string }> = {
  a: { word: 'apple', emoji: '🍎' },
  b: { word: 'banana', emoji: '🍌' },
  c: { word: 'cat', emoji: '🐱' },
  d: { word: 'dog', emoji: '🐶' },
  e: { word: 'egg', emoji: '🥚' },
  f: { word: 'fish', emoji: '🐟' },
  g: { word: 'goat', emoji: '🐐' },
  h: { word: 'hat', emoji: '🎩' },
  j: { word: 'juice', emoji: '🧃' },
  k: { word: 'kangaroo', emoji: '🦘' },
  l: { word: 'lion', emoji: '🦁' },
  m: { word: 'moon', emoji: '🌙' },
  n: { word: 'nose', emoji: '👃' },
  o: { word: 'octopus', emoji: '🐙' },
  p: { word: 'pig', emoji: '🐷' },
  r: { word: 'rabbit', emoji: '🐰' },
  s: { word: 'sun', emoji: '☀️' },
  t: { word: 'turtle', emoji: '🐢' },
  u: { word: 'umbrella', emoji: '☂️' },
  v: { word: 'van', emoji: '🚐' },
  w: { word: 'watermelon', emoji: '🍉' },
  y: { word: 'yarn', emoji: '🧶' },
  z: { word: 'zebra', emoji: '🦓' },
};

export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');
/** Letters young children commonly mix up; used as tougher distractors. */
export const CONFUSABLE: Record<string, string[]> = {
  b: ['d', 'p', 'q'],
  d: ['b', 'p', 'q'],
  p: ['q', 'b', 'd'],
  q: ['p', 'g', 'd'],
  m: ['n', 'w'],
  n: ['m', 'u', 'h'],
  u: ['n', 'v'],
  w: ['m', 'v'],
  i: ['l', 'j'],
  l: ['i', 't'],
  g: ['q', 'y'],
};

/** Decodable short-vowel words (no pictures needed), for word chains and close-spelling distractors. */
export const CVC_WORDS = `bat cat fat hat mat pat rat sat can fan man pan ran tan van cap lap map nap tap bag rag tag wag
  dad bad had mad pad sad jam ham ram cab bed fed red wed hen men pen ten den jet net pet wet get let vet
  beg leg peg web big dig fig pig wig bin fin pin tin win dip hip lip rip sip tip zip hit kit pit sit fit bit
  kid lid rid did cot dot hot lot not pot got hop mop pop top dog fog hog log jog job rob sob box fox bug hug
  mug rug tug jug dug bun fun run sun cub rub tub cut hut nut bus cup pup mud bud`
  .trim()
  .split(/\s+/);

/** Short vowel word -> silent e word (cap -> cape). */
export const SILENT_E_PAIRS: [string, string][] = [
  ['cap', 'cape'],
  ['kit', 'kite'],
  ['tap', 'tape'],
  ['hop', 'hope'],
  ['cub', 'cube'],
  ['pin', 'pine'],
  ['can', 'cane'],
  ['tub', 'tube'],
  ['not', 'note'],
  ['rob', 'robe'],
  ['man', 'mane'],
  ['hat', 'hate'],
  ['rid', 'ride'],
  ['dim', 'dime'],
  ['fin', 'fine'],
  ['rat', 'rate'],
  ['plan', 'plane'],
  ['slid', 'slide'],
  ['bit', 'bite'],
  ['cut', 'cute'],
  ['glob', 'globe'],
  ['spin', 'spine'],
  ['twin', 'twine'],
  ['mad', 'made'],
];