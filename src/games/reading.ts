import { choiceQuestion } from '../engine/question';
import type { Game, Rng, SequenceQuestion } from '../engine/types';
import { ALPHABET, CONFUSABLE, LETTER_PICTURES, PIC_WORDS, graphemesOf, wordsByPattern } from '../content/words';

const PICTURE_LETTERS = Object.keys(LETTER_PICTURES);

function letterDistractors(rng: Rng, letter: string, n: number, pool: string[] = ALPHABET): string[] {
  const confusable = (CONFUSABLE[letter] ?? []).filter((l) => pool.includes(l));
  const rest = rng.shuffle(pool.filter((l) => l !== letter && !confusable.includes(l)));
  return [...rng.shuffle(confusable).slice(0, 1), ...rest].slice(0, n);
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
  ],
  generate(level, rng) {
    if (level <= 1) {
      const letter = rng.pick(ALPHABET);
      const upperToLower = level === 0;
      const shown = upperToLower ? letter.toUpperCase() : letter;
      const conv = (l: string) => (upperToLower ? l : l.toUpperCase());
      return choiceQuestion(
        rng,
        `lm:${level}:${letter}`,
        { text: upperToLower ? 'Find the small letter' : 'Find the big letter', visual: { type: 'big', text: shown }, speak: letter },
        conv(letter),
        letterDistractors(rng, letter, level === 0 ? 2 : 3).map(conv),
        { text: `${letter.toUpperCase()} and ${letter} are the same letter.`, visual: { type: 'big', text: `${letter.toUpperCase()} ${letter}` } },
      );
    }
    const letter = rng.pick(PICTURE_LETTERS);
    const pic = LETTER_PICTURES[letter];
    const explain = {
      text: `${pic.word} starts with ${letter}.`,
      visual: { type: 'big' as const, text: `${pic.emoji} ${letter}`, caption: pic.word },
    };
    if (level === 2) {
      return choiceQuestion(
        rng,
        `lm:2:${letter}`,
        { text: 'What letter does it start with?', visual: { type: 'big', text: pic.emoji }, speak: pic.word },
        letter,
        letterDistractors(rng, letter, 2, PICTURE_LETTERS),
        explain,
      );
    }
    const others = letterDistractors(rng, letter, 3, PICTURE_LETTERS).map((l) => LETTER_PICTURES[l].emoji);
    return choiceQuestion(
      rng,
      `lm:3:${letter}`,
      { text: 'Which picture starts with this letter?', visual: { type: 'big', text: letter }, speak: letter },
      pic.emoji,
      others,
      explain,
    );
  },
};

const BUILDER_LEVELS = [
  { pattern: 'cvc' as const, extra: 0 },
  { pattern: 'cvc' as const, extra: 1 },
  { pattern: 'blend' as const, extra: 1 },
  { pattern: 'digraph' as const, extra: 1 },
  { pattern: 'long' as const, extra: 2 },
];

const ALL_GRAPHEMES = Array.from(new Set(PIC_WORDS.flatMap(graphemesOf)));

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
  generate(level, rng): SequenceQuestion {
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
      key: `wb:${pw.word}`,
      prompt: { text: 'Build the word', visual: { type: 'big', text: pw.emoji }, speak: pw.word },
      tiles,
      answer: parts,
      explain: { text: `${pw.word}: ${parts.join(' · ')}`, visual: { type: 'word', parts, emoji: pw.emoji } },
    };
  },
};
