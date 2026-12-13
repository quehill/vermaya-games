import { choiceQuestion, pickFormat, sortQuestion, swapQuestion, unique } from '../engine/question';
import { PAUSE } from '../engine/speech';
import type { Game, Question, Rng, SequenceQuestion } from '../engine/types';
import { ALPHABET, CONFUSABLE, CVC_WORDS, PIC_WORDS, SILENT_E_PAIRS, graphemesOf, wordsByPattern, type PicWord } from '../content/words';
import { PICS, WORD_FAMILIES, type Pic } from '../content/phonology';

const sortedKey = (words: string[]) => [...words].sort().join(',');
const up = (l: string) => l.toUpperCase();

function letterDistractors(rng: Rng, letter: string, n: number, pool: string[] = ALPHABET): string[] {
  const confusable = (CONFUSABLE[letter] ?? []).filter((l) => pool.includes(l));
  const rest = rng.shuffle(pool.filter((l) => l !== letter && !confusable.includes(l)));
  return [...rng.shuffle(confusable).slice(0, 1), ...rest].slice(0, n);
}

/** Pictures whose first letter makes its usual sound (cat for c; not phone for p or ship for s). */
const LETTER_WORDS: Record<string, Pic[]> = {};
for (const p of PICS) {
  const l = p.word[0];
  if ((p.first === l || (l === 'c' && p.first === 'k')) && p.word[1] !== 'h') (LETTER_WORDS[l] ??= []).push(p);
}
const PICTURE_LETTERS = Object.keys(LETTER_WORDS).sort();
const LETTERS_2PLUS = PICTURE_LETTERS.filter((l) => LETTER_WORDS[l].length >= 3);
const picOf = (l: string, rng: Rng) => rng.pick(LETTER_WORDS[l]);
const sayInfo = (ps: Pic[]) => Object.fromEntries(ps.map((p) => [p.emoji, { say: p.word }]));
const startsExplain = (p: Pic) => ({
  text: `${p.word} starts with ${p.word[0]}.`,
  say: `${p.word} starts with the letter ${p.word[0]}. Listen to the first sound: ${p.word}`,
  visual: { type: 'big' as const, text: `${p.emoji} ${p.word[0]}`, caption: p.word },
});

// ---------- Letter Match ----------

function caseMatch(rng: Rng, upperToLower: boolean): Question {
  const letter = rng.pick(ALPHABET);
  const shown = upperToLower ? up(letter) : letter;
  const conv = (l: string) => (upperToLower ? l : up(l));
  return choiceQuestion(
    rng,
    `${upperToLower ? 'lm:up2low' : 'lm:low2up'}:${letter}`,
    { text: upperToLower ? 'Find the small letter' : 'Find the big letter', visual: { type: 'big', text: shown }, speak: letter },
    conv(letter),
    letterDistractors(rng, letter, upperToLower ? 2 : 3).map(conv),
    { text: `${up(letter)} and ${letter} are the same letter.`, visual: { type: 'big', text: `${up(letter)} ${letter}` } },
  );
}

function casePairs(rng: Rng, upperToLower: boolean): Question {
  const letters = rng.sample(ALPHABET, 3);
  const [binCase, itemCase] = upperToLower ? [up, (l: string) => l] : [(l: string) => l, up];
  return sortQuestion(
    rng,
    `lm:pairs${upperToLower ? 'U' : 'L'}:${sortedKey(letters)}`,
    { text: upperToLower ? 'Match each small letter to its big letter.' : 'Match each big letter to its small letter.' },
    letters.map((l) => ({ label: binCase(l) })),
    letters.map((l) => ({ label: itemCase(l), bin: binCase(l) })),
    { text: letters.map((l) => `${up(l)} goes with ${l}.`).join(' '), visual: { type: 'row', items: letters.map((l) => `${up(l)}${l}`) } },
  );
}

function hearLetter(rng: Rng, upper: boolean): Question {
  const letter = rng.pick(ALPHABET);
  const conv = (l: string) => (upper ? up(l) : l);
  return choiceQuestion(
    rng,
    `lm:hear:${conv(letter)}`,
    { text: 'Listen. Find the letter you hear.', listen: `the letter ${up(letter)}` },
    conv(letter),
    letterDistractors(rng, letter, 3).map(conv),
    { text: `That was the letter ${up(letter)}.`, visual: { type: 'big', text: `${up(letter)} ${letter}` } },
  );
}

const LOOK_ALIKE = ['b', 'd', 'p', 'q', 'm', 'n', 'u', 'w', 'v', 'h', 'i', 'l', 'j', 't', 'f', 'g'];

function sameLetter(rng: Rng): Question {
  const letter = rng.pick(LOOK_ALIKE);
  const conf = CONFUSABLE[letter] ?? [];
  const wrong = unique([...conf, ...rng.shuffle(LOOK_ALIKE)]).filter((l) => l !== letter).slice(0, 3);
  return choiceQuestion(
    rng,
    `lm:same:${letter}`,
    { text: 'Find the same letter. Look closely!', visual: { type: 'big', text: letter } },
    letter,
    wrong,
    { text: `It is ${letter}. Look at which way it faces.`, visual: { type: 'row', items: [letter, '=', letter] } },
  );
}

function picToLetter(rng: Rng): Question {
  const letter = rng.pick(PICTURE_LETTERS);
  const p = picOf(letter, rng);
  return choiceQuestion(
    rng,
    `lm:pic2letter:${p.word}`,
    { text: 'What letter does it start with?', listen: p.word, visual: { type: 'big', text: p.emoji }, speak: p.word },
    letter,
    letterDistractors(rng, letter, 2, PICTURE_LETTERS),
    startsExplain(p),
  );
}

function sortPicsByLetter(rng: Rng, letters: string[]): Question {
  const items = letters.flatMap((l) => rng.sample(LETTER_WORDS[l], 2).map((p) => ({ p, l })));
  return sortQuestion(
    rng,
    `lm:sortpics:${sortedKey(items.map((i) => i.p.word))}`,
    { text: `Which letter does each picture start with?`, say: 'Which letter does each picture start with? Tap a speaker to hear the word.' },
    letters.map((l) => ({ label: l })),
    items.map(({ p, l }) => ({ label: p.emoji, bin: l, info: { say: p.word } })),
    { text: items.map(({ p, l }) => `${p.word} starts with ${l}.`).join(' ') },
  );
}

function picMatch(rng: Rng): Question {
  const letters = rng.sample(PICTURE_LETTERS, 3);
  const pics = letters.map((l) => picOf(l, rng));
  return sortQuestion(
    rng,
    `lm:picmatch:${sortedKey(pics.map((p) => p.word))}`,
    { text: 'Match each picture to its first letter.', say: 'Match each picture to its first letter. Tap a speaker to hear the word.' },
    letters.map((l) => ({ label: l })),
    pics.map((p, i) => ({ label: p.emoji, bin: letters[i], info: { say: p.word } })),
    { text: pics.map((p) => `${p.word} starts with ${p.word[0]}.`).join(' ') },
  );
}

function letterToPic(rng: Rng): Question {
  const letter = rng.pick(PICTURE_LETTERS);
  const p = picOf(letter, rng);
  const showUpper = rng.next() < 0.5;
  const wrong = letterDistractors(rng, letter, 3, PICTURE_LETTERS).map((l) => picOf(l, rng));
  return choiceQuestion(
    rng,
    `lm:letter2pic:${showUpper ? up(letter) : letter}-${p.word}`,
    { text: 'Which picture starts with this letter?', visual: { type: 'big', text: showUpper ? up(letter) : letter }, speak: letter },
    p.emoji,
    wrong.map((w) => w.emoji),
    startsExplain(p),
    sayInfo([p, ...wrong]),
  );
}

function notStarting(rng: Rng): Question {
  const letter = rng.pick(LETTERS_2PLUS);
  const same = rng.sample(LETTER_WORDS[letter], 3);
  const odd = picOf(rng.pick(PICTURE_LETTERS.filter((l) => l !== letter)), rng);
  return choiceQuestion(
    rng,
    `lm:odd:${letter}-${odd.word}`,
    { text: `Which picture does NOT start with ${letter}?`, visual: { type: 'big', text: letter }, speak: letter },
    odd.emoji,
    same.map((p) => p.emoji),
    { text: `${same.map((p) => p.word).join(', ')} start with ${letter}. ${odd.word} starts with ${odd.word[0]}.`, visual: { type: 'row', items: [...same.map((p) => p.emoji), '≠', odd.emoji] } },
    sayInfo([odd, ...same]),
  );
}

function abcNext(rng: Rng, before: boolean): Question {
  const i = before ? rng.int(1, 23) : rng.int(0, 22);
  const run = ALPHABET.slice(i, i + 3);
  const missing = before ? run[0] : run[2];
  const shown = before ? ['❓', run[1], run[2]] : [run[0], run[1], '❓'];
  // The letter on the other side of the run is the most tempting mistake.
  const neighbor = ALPHABET[i + (before ? -1 : 3)];
  const wrong = unique([neighbor, ...letterDistractors(rng, missing, 4)])
    .filter((l) => l && !run.includes(l))
    .slice(0, 2);
  return choiceQuestion(
    rng,
    `lm:${before ? 'before' : 'next'}:${missing}`,
    { text: before ? 'Which letter comes before?' : 'Which letter comes next?', visual: { type: 'row', items: shown } },
    missing,
    wrong,
    { text: `In ABC order: ${run.join(', ')}.`, visual: { type: 'row', items: run } },
  );
}

function abcOrder(rng: Rng): Question {
  const n = rng.pick([3, 4]);
  const letters = rng.sample(ALPHABET, n).sort();
  return {
    kind: 'sequence',
    key: `lm:order:${letters.join('')}`,
    format: 'lm:order',
    prompt: { text: 'Put the letters in ABC order.' },
    tiles: rng.shuffle(letters).map((label, i) => ({ id: `t${i}`, label })),
    answer: letters,
    explain: { text: `ABC order: ${letters.join(', ')}.`, visual: { type: 'row', items: letters } },
  } satisfies SequenceQuestion;
}

const ABC_WORDS = unique([...CVC_WORDS, ...PIC_WORDS.map((w) => w.word)]);

function abcFirstWord(rng: Rng): Question {
  const letters = rng.sample(ALPHABET.filter((l) => ABC_WORDS.some((w) => w[0] === l)), 3);
  const words = letters.map((l) => rng.pick(ABC_WORDS.filter((w) => w[0] === l)));
  const first = [...words].sort()[0];
  return choiceQuestion(
    rng,
    `lm:firstword:${sortedKey(words)}`,
    { text: 'Which word comes first in ABC order?', say: 'Which word comes first in A B C order? Look at the first letter.' },
    first,
    words.filter((w) => w !== first),
    { text: `Look at the first letters: ${[...words].sort().map((w) => w[0]).join(', ')}. ${first} comes first.`, visual: { type: 'row', items: [...words].sort() } },
  );
}

const SHORT_VOWEL_LETTERS = ['a', 'e', 'i', 'o', 'u'];
/** Short-vowel pictures spelled with just that one vowel letter (so cat → a, but not bread). */
const VOWEL_PICS = PICS.filter((p) => {
  if (!p.ph) return false;
  const v = p.ph.find((s) => SHORT_VOWEL_LETTERS.includes(s));
  const letters = p.word.split('').filter((c) => 'aeiouy'.includes(c));
  return !!v && letters.length === 1 && letters[0] === v;
});
const vowelOfPic = (p: Pic) => p.ph!.find((s) => SHORT_VOWEL_LETTERS.includes(s))!;
/** Key words for the short vowel sounds, so explanations let the child hear the sound. */
const VOWEL_KEY: Record<string, string> = { a: 'apple', e: 'egg', i: 'igloo', o: 'octopus', u: 'up' };

function vowelPic(rng: Rng): Question {
  const p = rng.pick(VOWEL_PICS);
  const v = vowelOfPic(p);
  return choiceQuestion(
    rng,
    `lm:vowel:${p.word}`,
    { text: 'Which vowel do you hear in the middle?', listen: p.word, visual: { type: 'big', text: p.emoji }, speak: p.word },
    v,
    SHORT_VOWEL_LETTERS.filter((x) => x !== v),
    {
      text: `${p.word} has the short ${v} sound.`,
      say: `${p.word} has the short ${v} sound, the sound at the start of ${VOWEL_KEY[v]}. Listen: ${p.word}${PAUSE}${VOWEL_KEY[v]}`,
      visual: { type: 'word', parts: p.word.split(''), emoji: p.emoji },
    },
  );
}

function vowelSort(rng: Rng): Question {
  const vowels = rng.sample(SHORT_VOWEL_LETTERS, 2);
  const items = vowels.flatMap((v) => rng.sample(VOWEL_PICS.filter((p) => vowelOfPic(p) === v), 2).map((p) => ({ p, v })));
  return sortQuestion(
    rng,
    `lm:vsort:${sortedKey(items.map((i) => i.p.word))}`,
    { text: 'Which vowel sound do you hear? Sort the pictures.', say: 'Which vowel sound do you hear? Sort the pictures. Tap a speaker to hear the word.' },
    vowels.map((v) => ({ label: v })),
    items.map(({ p, v }) => ({ label: p.emoji, bin: v, info: { say: p.word } })),
    {
      text: items.map(({ p, v }) => `${p.word} has short ${v}.`).join(' '),
      say: vowels.map((v) => `${items.filter((i) => i.v === v).map((i) => i.p.word).join(' and ')} have the short ${v} sound, like ${VOWEL_KEY[v]}.`).join(PAUSE),
    },
  );
}

export const letterMatch: Game = {
  id: 'letter-match',
  subject: 'reading',
  title: 'Letter Match',
  icon: '🔤',
  phonics: true,
  levels: [
    { grade: 0, name: 'Big letter → small letter' },
    { grade: 0, name: 'Small letter → big letter' },
    { grade: 0, name: 'Picture → first sound' },
    { grade: 1, name: 'Letter → picture' },
    { grade: 1, name: 'ABC order' },
    { grade: 1, name: 'Short vowel sounds' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
      case 1: {
        const upper = level === 0;
        return pickFormat(rng, [
          [3, () => caseMatch(rng, upper)],
          [2, () => casePairs(rng, upper)],
          [2, () => hearLetter(rng, upper)],
          [1, () => sameLetter(rng)],
        ]);
      }
      case 2:
        return pickFormat(rng, [
          [3, () => picToLetter(rng)],
          [2, () => sortPicsByLetter(rng, rng.sample(LETTERS_2PLUS, 2))],
          [2, () => picMatch(rng)],
        ]);
      case 3:
        return pickFormat(rng, [
          [3, () => letterToPic(rng)],
          [2, () => sortPicsByLetter(rng, rng.sample(['b', 'd', 'p'], rng.pick([2, 3])))],
          [2, () => notStarting(rng)],
        ]);
      case 4:
        return pickFormat(rng, [
          [2, () => abcNext(rng, false)],
          [1, () => abcNext(rng, true)],
          [2, () => abcOrder(rng)],
          [2, () => abcFirstWord(rng)],
        ]);
      default:
        return pickFormat(rng, [
          [3, () => vowelPic(rng)],
          [2, () => vowelSort(rng)],
        ]);
    }
  },
};

// ---------- Word Builder ----------

const BUILDER_LEVELS = [
  { pattern: 'cvc' as const, extra: 0 },
  { pattern: 'cvc' as const, extra: 1 },
  { pattern: 'blend' as const, extra: 1 },
  { pattern: 'digraph' as const, extra: 1 },
  { pattern: 'long' as const, extra: 2 },
];

const ALL_GRAPHEMES = Array.from(new Set(PIC_WORDS.flatMap(graphemesOf)));
const WORD_POOL = unique([...CVC_WORDS, ...PIC_WORDS.map((w) => w.word), ...Object.values(WORD_FAMILIES).flat(), ...SILENT_E_PAIRS.flat()]);
const VOWEL_LETTERS = 'aeiou';
const CONSONANTS = 'bcdfghjklmnprstvwz'.split('');

const oneApart = (a: string, b: string) => a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1;

/** Real words one letter away, topped up with made-up misspellings (changed vowel or swapped letters). */
export function closeSpellings(rng: Rng, word: string, n: number): string[] {
  const near = rng.shuffle(WORD_POOL.filter((w) => oneApart(w, word)));
  const fakes: string[] = [];
  const vi = [...word].findIndex((c) => VOWEL_LETTERS.includes(c));
  if (vi >= 0) for (const v of VOWEL_LETTERS) fakes.push(word.slice(0, vi) + v + word.slice(vi + 1));
  for (let i = 0; i + 1 < word.length; i++) fakes.push(word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2));
  return unique([...near.slice(0, Math.max(1, n - 1)), ...rng.shuffle(fakes), ...near]).filter((w) => w !== word).slice(0, n);
}

function similarPics(rng: Rng, pw: PicWord, n: number): PicWord[] {
  const score = (o: PicWord) =>
    (o.pattern === pw.pattern ? 1 : 0) + [...o.word].filter((c, i) => pw.word[i] === c).length + (o.word.length === pw.word.length ? 1 : 0) + rng.next() * 2;
  return PIC_WORDS.filter((o) => o.word !== pw.word && o.emoji !== pw.emoji)
    .sort((a, b) => score(b) - score(a))
    .slice(0, n);
}

const wordExplain = (pw: PicWord) => ({ text: `${pw.word}: ${graphemesOf(pw).join(' · ')}`, visual: { type: 'word' as const, parts: graphemesOf(pw), emoji: pw.emoji } });

function buildWord(rng: Rng, level: number): Question {
  const cfg = BUILDER_LEVELS[level];
  const pw = rng.pick(wordsByPattern(cfg.pattern));
  const parts = graphemesOf(pw);
  const extras = rng.sample(
    ALL_GRAPHEMES.filter((g) => !parts.includes(g)),
    cfg.extra,
  );
  const tiles = rng.shuffle([...parts, ...extras]).map((label, i) => ({ id: `t${i}`, label }));
  return {
    kind: 'sequence',
    key: `wb:build:${pw.word}`,
    format: 'wb:build',
    prompt: { text: 'Build the word', visual: { type: 'big', text: pw.emoji }, speak: pw.word },
    tiles,
    answer: parts,
    explain: wordExplain(pw),
  } satisfies SequenceQuestion;
}

function readToPic(rng: Rng, level: number): Question {
  const pw = rng.pick(wordsByPattern(BUILDER_LEVELS[level].pattern));
  const wrong = similarPics(rng, pw, level === 0 ? 2 : 3);
  return choiceQuestion(
    rng,
    `wb:read:${pw.word}`,
    { text: 'Read the word. Which picture is it?', visual: { type: 'flash', word: pw.word }, speak: pw.word },
    pw.emoji,
    wrong.map((w) => w.emoji),
    wordExplain(pw),
  );
}

function picToWord(rng: Rng, level: number): Question {
  const pw = rng.pick(wordsByPattern(BUILDER_LEVELS[level].pattern));
  return choiceQuestion(
    rng,
    `wb:pick:${pw.word}`,
    { text: 'Which word matches the picture?', visual: { type: 'big', text: pw.emoji }, speak: pw.word },
    pw.word,
    closeSpellings(rng, pw.word, level === 0 ? 2 : 3),
    wordExplain(pw),
  );
}

const CHAINS = CVC_WORDS.flatMap((a) => CVC_WORDS.filter((b) => oneApart(a, b)).map((b) => [a, b] as const));

/** Word chains: hear a new word and change one letter of the old word to make it (tap a letter, then its spot). */
function wordChain(rng: Rng, edgesOnly: boolean): Question {
  const pool = edgesOnly ? CHAINS.filter(([a, b]) => a[1] === b[1]) : CHAINS;
  const [from, to] = rng.pick(pool);
  const i = [...from].findIndex((c, k) => c !== to[k]);
  const letterPool = VOWEL_LETTERS.includes(to[i]) ? VOWEL_LETTERS.split('') : CONSONANTS;
  const wrong = rng.sample(
    letterPool.filter((l) => l !== to[i] && l !== from[i]),
    2,
  );
  return swapQuestion(
    rng,
    `wb:chain:${from}>${to}`,
    {
      text: `This says "${from}". Change one letter to make the word you hear.`,
      listen: to,
      speak: to,
    },
    from.split(''),
    to.split(''),
    wrong,
    { text: `${from} → ${to}: change ${from[i]} to ${to[i]}.`, say: `${from} becomes ${to}. Change the ${from[i]} to ${to[i]}. ${to}.`, visual: { type: 'word', parts: to.split('') } },
  );
}

function magicE(rng: Rng): Question {
  const [short, long] = rng.pick(SILENT_E_PAIRS);
  const other = rng.pick(SILENT_E_PAIRS.filter(([s]) => s !== short && s[0] === short[0])) ?? rng.pick(SILENT_E_PAIRS.filter(([s]) => s !== short));
  const vowel = [...short].find((c) => VOWEL_LETTERS.includes(c))!;
  return choiceQuestion(
    rng,
    `wb:magic:${short}`,
    { text: `This says "${short}". Add a silent e. Which word do you hear?`, listen: long, visual: { type: 'word', parts: [...short.split(''), '_'] }, speak: long },
    long,
    [short, other[1]],
    { text: `${short} + e = ${long}. The silent e makes the ${vowel} say its name.`, visual: { type: 'word', parts: long.split('') } },
  );
}

export const wordBuilder: Game = {
  id: 'word-builder',
  subject: 'reading',
  title: 'Word Builder',
  icon: '🧱',
  phonics: true,
  levels: [
    { grade: 0, name: 'Short words (cat, dog)' },
    { grade: 0, name: 'Short words + extra letter' },
    { grade: 1, name: 'Blends (frog, milk)' },
    { grade: 1, name: 'Digraphs (ship, duck)' },
    { grade: 2, name: 'Long vowels (cake, boat)' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [3, () => buildWord(rng, level)],
          [2, () => readToPic(rng, level)],
          [2, () => wordChain(rng, true)],
        ]);
      case 1:
        return pickFormat(rng, [
          [2, () => buildWord(rng, level)],
          [2, () => wordChain(rng, false)],
          [2, () => picToWord(rng, level)],
          [1, () => readToPic(rng, level)],
        ]);
      case 4:
        return pickFormat(rng, [
          [2, () => buildWord(rng, level)],
          [1, () => picToWord(rng, level)],
          [1, () => readToPic(rng, level)],
          [2, () => magicE(rng)],
        ]);
      default:
        return pickFormat(rng, [
          [2, () => buildWord(rng, level)],
          [2, () => picToWord(rng, level)],
          [2, () => readToPic(rng, level)],
        ]);
    }
  },
};
