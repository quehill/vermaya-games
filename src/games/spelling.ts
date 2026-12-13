import { choiceQuestion, pickFormat, sortQuestion, unique } from '../engine/question';
import type { Game, Question, Rng, SequenceQuestion } from '../engine/types';
import { ALL_SIGHT_WORDS, SIGHT_SENTENCES, SIGHT_WORDS } from '../content/sightWords';
import { PIC_WORDS, SILENT_E_PAIRS, graphemesOf, wordsByPattern, type PicWord } from '../content/words';
import { PICS } from '../content/phonology';
import { closeSpellings } from './reading';

const sortedKey = (words: string[]) => [...words].sort().join(',');

// ---------- Sight Word Snap ----------

function similarWords(rng: Rng, word: string, pool: string[], n: number): string[] {
  const lower = word.toLowerCase();
  const others = pool.filter((w) => w.toLowerCase() !== lower);
  const score = (w: string) =>
    (w[0].toLowerCase() === lower[0] ? 2 : 0) + (Math.abs(w.length - word.length) <= 1 ? 1 : 0) + [...w].filter((c) => lower.includes(c)).length * 0.3 + rng.next();
  return others
    .map((w) => ({ w, s: score(w) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.w);
}

const spellOut = (word: string) => word.split('').join(' - ');

function sightFlash(rng: Rng, level: number, hear: boolean): Question {
  const words = SIGHT_WORDS[level].words;
  const word = rng.pick(words);
  const pool = unique([...words, ...ALL_SIGHT_WORDS]);
  return choiceQuestion(
    rng,
    `${hear ? 'sw:hear' : 'sw:flash'}:${word}`,
    hear
      ? { text: 'Listen. Find the word you hear.', listen: word, speak: word }
      : { text: 'Look at the word. Then find it!', visual: { type: 'flash', word }, speak: word },
    word,
    similarWords(rng, word, pool, level === 0 ? 2 : 3),
    { text: `This word is "${word}": ${spellOut(word)}`, visual: { type: 'big', text: word } },
  );
}

const BUILDABLE = SIGHT_WORDS.map((l) => l.words.filter((w) => w.length >= 2 && w.length <= 7 && /^[a-z]+$/.test(w)));

/**
 * Build a sight word from letter tiles. Usually the word is only heard (so the child spells it from memory);
 * the easiest level can show the word to copy ("look and build").
 */
function sightBuild(rng: Rng, level: number, look: boolean): Question {
  const word = rng.pick(BUILDABLE[level]);
  const letters = word.split('');
  const extra = level >= 2 ? rng.sample('abcdefghijklmnoprstuwy'.split('').filter((l) => !letters.includes(l)), 1) : [];
  return {
    kind: 'sequence',
    key: `${look ? 'sw:look' : 'sw:build'}:${word}`,
    format: look ? 'sw:look' : 'sw:build',
    prompt: look
      ? { text: `Build the word "${word}".`, listen: word, visual: { type: 'big', text: word }, speak: word }
      : { text: 'Listen. Build the word you hear.', listen: word, speak: word },
    tiles: rng.shuffle([...letters, ...extra]).map((label, i) => ({ id: `t${i}`, label })),
    answer: letters,
    explain: { text: `${word} is spelled ${spellOut(word)}.`, say: `${word} is spelled ${letters.join(', ')}. ${word}.`, visual: { type: 'word', parts: letters } },
  } satisfies SequenceQuestion;
}

function sightCloze(rng: Rng, level: number): Question {
  const pool = SIGHT_SENTENCES.filter((s) => s.level === level);
  const s = rng.pick(pool);
  const full = s.text.replace('___', s.answer);
  return choiceQuestion(
    rng,
    `sw:cloze:${full}`,
    { text: 'Which word finishes the sentence?', say: `Which word finishes the sentence? ${s.text.replace('___', 'blank')}`, visual: { type: 'story', lines: [s.text], emoji: s.emoji } },
    s.answer,
    s.wrong,
    { text: full, visual: { type: 'story', lines: [full], emoji: s.emoji } },
  );
}

function sightPairs(rng: Rng, level: number): Question {
  const words = rng.sample(
    unique(SIGHT_WORDS[level].words.filter((w) => w.length >= 2).map((w) => w.toLowerCase())),
    3,
  );
  return sortQuestion(
    rng,
    `sw:pairs:${sortedKey(words)}`,
    { text: 'Match each BIG-letter word to the same word in small letters.' },
    words.map((w) => ({ label: w })),
    words.map((w) => ({ label: w.toUpperCase(), bin: w })),
    { text: words.map((w) => `${w.toUpperCase()} is ${w}.`).join(' '), visual: { type: 'row', items: words.map((w) => `${w.toUpperCase()} = ${w}`) } },
  );
}

export const sightWordSnap: Game = {
  id: 'sight-word-snap',
  subject: 'spelling',
  title: 'Sight Word Snap',
  icon: '👀',
  phonics: true,
  levels: SIGHT_WORDS.map((l, i) => ({ grade: Math.max(0, i - 1) as 0 | 1 | 2 | 3, name: l.name })),
  generate(level, rng) {
    return pickFormat(rng, [
      [level === 0 ? 3 : 2, () => sightFlash(rng, level, false)],
      [2, () => sightFlash(rng, level, true)],
      [level === 0 ? 1 : 0, () => sightBuild(rng, level, true)],
      [level === 0 ? 1 : 2, () => sightBuild(rng, level, false)],
      [2, () => sightCloze(rng, level)],
      [1, () => sightPairs(rng, level)],
    ]);
  },
};

// ---------- Missing Letter ----------

const VOWELS = ['a', 'e', 'i', 'o', 'u'];
const TEAM_ALTERNATIVES: Record<string, string[]> = {
  a: ['ai', 'ay'],
  ai: ['ay', 'a'],
  e: ['ee', 'ea'],
  ee: ['ea', 'e'],
  ea: ['ee', 'e'],
  i: ['igh', 'y'],
  o: ['oa', 'ow'],
  oa: ['ow', 'o'],
  oo: ['ew', 'u'],
  u: ['oo', 'ew'],
};
const CONSONANT_GRAPHEMES = ['sh', 'ch', 'th', 'ck', 'wh', 'ng'];

const spelledExplain = (pw: PicWord) => {
  const parts = graphemesOf(pw);
  return { text: `${pw.word} is spelled ${parts.join(' · ')}`, visual: { type: 'word' as const, parts, emoji: pw.emoji } };
};

function blankQuestion(rng: Rng, pw: PicWord, index: number, distractors: string[]) {
  const parts = graphemesOf(pw);
  const shown = parts.map((p, i) => (i === index ? '_'.repeat(p.length) : p));
  return choiceQuestion(
    rng,
    `ml:blank:${pw.word}:${index}`,
    { text: 'What is missing?', visual: { type: 'word', parts: shown, emoji: pw.emoji }, speak: pw.word },
    parts[index],
    distractors,
    spelledExplain(pw),
  );
}

/** Pick the right spelling for a picture. */
function spellPick(rng: Rng, pw: PicWord, wrong: string[], fmt = 'spell') {
  return choiceQuestion(
    rng,
    `ml:${fmt}:${pw.word}`,
    { text: 'Which word is spelled right?', visual: { type: 'big', text: pw.emoji }, speak: pw.word },
    pw.word,
    unique(wrong).filter((w) => w !== pw.word).slice(0, 3),
    spelledExplain(pw),
  );
}

function vowelSwaps(pw: PicWord): string[] {
  const parts = graphemesOf(pw);
  const i = parts.findIndex((p) => VOWELS.includes(p));
  return VOWELS.filter((v) => v !== parts[i]).map((v) => parts.map((p, k) => (k === i ? v : p)).join(''));
}

function sameVowel(rng: Rng): Question {
  const cvc = wordsByPattern('cvc');
  const vowel = (pw: PicWord) => graphemesOf(pw)[1];
  const target = rng.pick(cvc.filter((t) => cvc.some((p) => p !== t && vowel(p) === vowel(t))));
  const answer = rng.pick(cvc.filter((p) => p !== target && vowel(p) === vowel(target)));
  const wrong = rng.sample(
    cvc.filter((p) => vowel(p) !== vowel(target)),
    2,
  );
  return choiceQuestion(
    rng,
    `ml:vowel:${target.word}-${answer.word}`,
    { text: `Which word has the same vowel sound as "${target.word}"?`, visual: { type: 'big', text: target.emoji, caption: target.word }, speak: target.word },
    answer.word,
    wrong.map((w) => w.word),
    { text: `${target.word} and ${answer.word} both have short ${vowel(target)}.`, visual: { type: 'row', items: [target.word, '=', answer.word] } },
    Object.fromEntries([answer, ...wrong].map((p) => [p.word, { small: p.emoji, say: p.word }])),
  );
}

const BDP_WORDS = PIC_WORDS.filter((pw) => /[bdp]/.test(pw.word) && (pw.pattern === 'cvc' || pw.pattern === 'blend'));

function bdpQuestion(rng: Rng): Question {
  const pw = rng.pick(BDP_WORDS);
  const variants: string[] = [];
  [...pw.word].forEach((c, i) => {
    if ('bdp'.includes(c)) for (const r of 'bdp') if (r !== c) variants.push(pw.word.slice(0, i) + r + pw.word.slice(i + 1));
  });
  return spellPick(rng, pw, rng.shuffle(variants), 'bdp');
}

const DIGRAPH_WORDS = wordsByPattern('digraph').filter((pw) => graphemesOf(pw).some((p) => CONSONANT_GRAPHEMES.includes(p) || p === 'll'));

function digraphSpell(rng: Rng): Question {
  const pw = rng.pick(DIGRAPH_WORDS.filter((w) => graphemesOf(w).some((p) => ['sh', 'ch', 'th', 'wh'].includes(p))));
  const parts = graphemesOf(pw);
  const i = parts.findIndex((p) => ['sh', 'ch', 'th', 'wh'].includes(p));
  const wrong = ['sh', 'ch', 'th', 'wh'].filter((d) => d !== parts[i]).map((d) => parts.map((p, k) => (k === i ? d : p)).join(''));
  return spellPick(rng, pw, rng.shuffle(wrong), 'digraph');
}

const SH_CH = PICS.filter((p) => p.first === 'sh' || p.first === 'ch');

function digraphSort(rng: Rng): Question {
  const items = ['sh', 'ch'].flatMap((d) => rng.sample(SH_CH.filter((p) => p.first === d), rng.int(2, 3)));
  return sortQuestion(
    rng,
    `ml:dsort:${sortedKey(items.map((p) => p.word))}`,
    { text: 'Does it start with sh or ch?', say: 'Does it start with s h, or c h? Tap a speaker to hear the word.' },
    [{ label: 'sh' }, { label: 'ch' }],
    items.map((p) => ({ label: p.emoji, bin: p.first, info: { say: p.word } })),
    { text: items.map((p) => `${p.word} starts with ${p.first}.`).join(' ') },
  );
}

const LONG_TEAM_WORDS = wordsByPattern('long').filter((pw) => graphemesOf(pw).some((p, i, a) => TEAM_ALTERNATIVES[p] && !(p === 'e' && i === a.length - 1)));
const teamIndex = (pw: PicWord) => graphemesOf(pw).findIndex((p, i, a) => TEAM_ALTERNATIVES[p] && !(p === 'e' && i === a.length - 1));

function teamSpell(rng: Rng): Question {
  const pw = rng.pick(LONG_TEAM_WORDS);
  const parts = graphemesOf(pw);
  const i = teamIndex(pw);
  const ends = parts[parts.length - 1] === 'e' && parts.length > 2;
  const wrong = TEAM_ALTERNATIVES[parts[i]].map((alt) =>
    parts
      .map((p, k) => (k === i ? alt : p))
      // A vowel team doesn't also need a silent e: "bake" → "baik", not "baike".
      .filter((_p, k) => !(ends && k === parts.length - 1 && alt.length > 1))
      .join(''),
  );
  return spellPick(rng, pw, wrong, 'team');
}

/** Short (cat) vs long (cake) vowel sounds; oo words are left out as they are neither. */
const SHORT_PICS = wordsByPattern('cvc');
const LONG_PICS = wordsByPattern('long').filter((pw) => !pw.graphemes.includes('oo'));

function shortLongSort(rng: Rng): Question {
  const items = [...rng.sample(SHORT_PICS, 2), ...rng.sample(LONG_PICS, 2), ...(rng.next() < 0.5 ? rng.sample(SHORT_PICS.concat(LONG_PICS), 1) : [])];
  const uniq = unique(items);
  const bin = (pw: PicWord) => (pw.pattern === 'cvc' ? 'short' : 'long');
  return sortQuestion(
    rng,
    `ml:slsort:${sortedKey(uniq.map((p) => p.word))}`,
    { text: 'Short vowel or long vowel? Sort the words.', say: 'Short vowel, like cat? Or long vowel, like cake? Sort the words.' },
    [
      { label: 'short', info: { small: 'like cat' } },
      { label: 'long', info: { small: 'like cake' } },
    ],
    uniq.map((p) => ({ label: p.word, bin: bin(p), info: { small: p.emoji, say: p.word } })),
    { text: uniq.map((p) => `${p.word}: ${bin(p)}.`).join(' ') },
  );
}

/** Picture words spelled consonant-vowel-consonant-e (cake, bike). */
const CVCE_PICS = wordsByPattern('long').filter((pw) => /^[^aeiou]+[aeiou][^aeiou]e$/.test(pw.word));

function silentEPic(rng: Rng): Question {
  const pw = rng.pick(CVCE_PICS);
  const w = pw.word;
  return spellPick(rng, pw, [w.slice(0, -1), w.slice(0, -2) + w[w.length - 1] + w[w.length - 2]], 'silente');
}

function silentESort(rng: Rng): Question {
  const pairs = rng.sample(SILENT_E_PAIRS, 3);
  const words = unique(pairs.map(([s, l], i) => (i === 0 ? [s, l] : [rng.next() < 0.5 ? s : l])).flat());
  return sortQuestion(
    rng,
    `ml:esort:${sortedKey(words)}`,
    { text: 'Sort the words: short vowel, or silent e?' },
    [
      { label: 'short vowel', info: { small: 'cap' } },
      { label: 'silent e', info: { small: 'cape' } },
    ],
    words.map((w) => ({ label: w, bin: w.endsWith('e') ? 'silent e' : 'short vowel' })),
    { text: 'A silent e at the end makes the vowel say its name: cap → cape.' },
  );
}

function silentEHear(rng: Rng): Question {
  const [short, long] = rng.pick(SILENT_E_PAIRS);
  const target = rng.next() < 0.5 ? short : long;
  const other = rng.pick(SILENT_E_PAIRS.filter(([s]) => s !== short));
  return choiceQuestion(
    rng,
    `ml:ehear:${target}`,
    { text: 'Listen. Which word do you hear?', listen: target, speak: target },
    target,
    [target === short ? long : short, target === short ? other[0] : other[1]],
    {
      text: target === long ? `${long} has a silent e, so the vowel says its name.` : `${short} has no e at the end, so the vowel is short.`,
      visual: { type: 'row', items: [short, '→', long] },
    },
  );
}

export const missingLetter: Game = {
  id: 'missing-letter',
  subject: 'spelling',
  title: 'Missing Letter',
  icon: '🔍',
  phonics: true,
  levels: [
    { grade: 0, name: 'Short vowel (c_t)' },
    { grade: 1, name: 'Any letter' },
    { grade: 1, name: 'sh, ch, th, ck' },
    { grade: 2, name: 'Long vowel teams' },
    { grade: 2, name: 'Silent e (cap → cape)' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [
            3,
            () => {
              const pw = rng.pick(wordsByPattern('cvc'));
              const v = graphemesOf(pw)[1];
              return blankQuestion(rng, pw, 1, rng.sample(VOWELS.filter((x) => x !== v), 2));
            },
          ],
          [
            2,
            () => {
              const pw = rng.pick(wordsByPattern('cvc'));
              return spellPick(rng, pw, rng.sample(vowelSwaps(pw), 2));
            },
          ],
          [2, () => sameVowel(rng)],
        ]);
      case 1:
        return pickFormat(rng, [
          [
            3,
            () => {
              const pw = rng.pick([...wordsByPattern('cvc'), ...wordsByPattern('blend')]);
              const parts = graphemesOf(pw);
              const idx = rng.int(0, parts.length - 1);
              const letters = 'abcdefghijklmnoprstuvw'.split('').filter((l) => l !== parts[idx]);
              return blankQuestion(rng, pw, idx, rng.sample(letters, 3));
            },
          ],
          [
            2,
            () => {
              const pw = rng.pick(wordsByPattern('blend'));
              return spellPick(rng, pw, closeSpellings(rng, pw.word, 3));
            },
          ],
          [2, () => bdpQuestion(rng)],
        ]);
      case 2:
        return pickFormat(rng, [
          [
            3,
            () => {
              const pw = rng.pick(DIGRAPH_WORDS);
              const parts = graphemesOf(pw);
              const idx = parts.findIndex((p) => CONSONANT_GRAPHEMES.includes(p) || p === 'll');
              const target = parts[idx];
              return blankQuestion(rng, pw, idx, rng.sample(CONSONANT_GRAPHEMES.filter((g) => g !== target), 3));
            },
          ],
          [2, () => digraphSpell(rng)],
          [2, () => digraphSort(rng)],
        ]);
      case 3:
        return pickFormat(rng, [
          [
            3,
            () => {
              const pw = rng.pick(LONG_TEAM_WORDS);
              const idx = teamIndex(pw);
              return blankQuestion(rng, pw, idx, TEAM_ALTERNATIVES[graphemesOf(pw)[idx]]);
            },
          ],
          [2, () => shortLongSort(rng)],
          [2, () => teamSpell(rng)],
        ]);
      default:
        return pickFormat(rng, [
          [2, () => silentEPic(rng)],
          [2, () => silentESort(rng)],
          [2, () => silentEHear(rng)],
        ]);
    }
  },
};
