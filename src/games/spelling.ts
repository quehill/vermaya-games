import { choiceQuestion, unique } from '../engine/question';
import type { Game, Rng } from '../engine/types';
import { ALL_SIGHT_WORDS, SIGHT_WORDS } from '../content/sightWords';
import { graphemesOf, wordsByPattern, type PicWord } from '../content/words';

function similarWords(rng: Rng, word: string, pool: string[], n: number): string[] {
  const lower = word.toLowerCase();
  const others = pool.filter((w) => w.toLowerCase() !== lower);
  const score = (w: string) =>
    (w[0].toLowerCase() === lower[0] ? 2 : 0) + (Math.abs(w.length - word.length) <= 1 ? 1 : 0) + rng.next();
  return others
    .map((w) => ({ w, s: score(w) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.w);
}

export const sightWordSnap: Game = {
  id: 'sight-word-snap',
  subject: 'spelling',
  title: 'Sight Word Snap',
  icon: '👀',
  phonics: true,
  levels: SIGHT_WORDS.map((l, i) => ({ grade: Math.max(0, i - 1) as 0 | 1 | 2 | 3, name: l.name })),
  generate(level, rng) {
    const word = rng.pick(SIGHT_WORDS[level].words);
    const pool = unique([...SIGHT_WORDS[level].words, ...ALL_SIGHT_WORDS]);
    return choiceQuestion(
      rng,
      `sw:${word}`,
      { text: 'Look at the word. Then find it!', visual: { type: 'flash', word }, speak: word },
      word,
      similarWords(rng, word, pool, level === 0 ? 2 : 3),
      { text: `This word is "${word}": ${word.split('').join(' - ')}`, visual: { type: 'big', text: word } },
    );
  },
};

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
const CONSONANT_GRAPHEMES = ['sh', 'ch', 'th', 'ck', 'wh'];

function blankQuestion(rng: Rng, level: number, pw: PicWord, index: number, distractors: string[]) {
  const parts = graphemesOf(pw);
  const missing = parts[index];
  const shown = parts.map((p, i) => (i === index ? '_'.repeat(p.length) : p));
  return choiceQuestion(
    rng,
    `ml:${level}:${pw.word}:${index}`,
    { text: 'What is missing?', visual: { type: 'word', parts: shown, emoji: pw.emoji }, speak: pw.word },
    missing,
    distractors,
    { text: `${pw.word} is spelled ${parts.join(' · ')}`, visual: { type: 'word', parts, emoji: pw.emoji } },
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
  ],
  generate(level, rng) {
    if (level === 0) {
      const pw = rng.pick(wordsByPattern('cvc'));
      const v = graphemesOf(pw)[1];
      return blankQuestion(rng, level, pw, 1, rng.sample(VOWELS.filter((x) => x !== v), 2));
    }
    if (level === 1) {
      const pw = rng.pick([...wordsByPattern('cvc'), ...wordsByPattern('blend')]);
      const parts = graphemesOf(pw);
      const idx = rng.int(0, parts.length - 1);
      const letters = 'abcdefghijklmnoprstuvw'.split('').filter((l) => l !== parts[idx]);
      return blankQuestion(rng, level, pw, idx, rng.sample(letters, 3));
    }
    if (level === 2) {
      const pw = rng.pick(wordsByPattern('digraph'));
      const parts = graphemesOf(pw);
      const idx = parts.findIndex((p) => CONSONANT_GRAPHEMES.includes(p) || p === 'll');
      const target = parts[idx];
      return blankQuestion(rng, level, pw, idx, rng.sample(CONSONANT_GRAPHEMES.filter((g) => g !== target), 3));
    }
    const candidates = wordsByPattern('long').filter((pw) => graphemesOf(pw).some((p) => TEAM_ALTERNATIVES[p]));
    const pw = rng.pick(candidates);
    const parts = graphemesOf(pw);
    const idx = parts.findIndex((p, i) => TEAM_ALTERNATIVES[p] && !(p === 'e' && i === parts.length - 1));
    return blankQuestion(rng, level, pw, idx, TEAM_ALTERNATIVES[parts[idx]]);
  },
};
