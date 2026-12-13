import { buildQuestion, choiceQuestion, pickFormat, sortQuestion } from '../engine/question';
import { PAUSE } from '../engine/speech';
import type { ChoiceQuestion, Explain, Game, Prompt, Question, Rng } from '../engine/types';
import {
  COMPOUND_PICS,
  ONE_SYLLABLE,
  PICS,
  PIC_BY_WORD,
  RHYME_GROUPS,
  VOWEL_SOUNDS,
  WORD_FAMILIES,
  lastSound,
  partPic,
  picInfo,
  rimeOf,
  soundName,
  vowelOf,
  type Pic,
} from '../content/phonology';
import { PIC_WORDS, graphemesOf } from '../content/words';
import {
  ANTONYMS,
  CATEGORIES,
  DESCRIBE,
  LINE_UP,
  LISTEN_STORIES,
  MULTI_MEANING,
  OPPOSITES,
  SIZE_ORDER,
  SYNONYMS,
  splitPic,
} from '../content/stories';
import { FLYING_THINGS, GROUND_THINGS, LOOKALIKE, POS_REFS, REL_HINT, positionScene, relationsFor, sentence, type Relation } from '../content/positions';

// Listening prompts put the words a child must hear in `listen` (always spoken, replayable).
// When `listen` already contains the whole instruction, `say: ''` stops read-aloud from repeating it.

// ---------- shared helpers ----------

/** Picture choices that name themselves aloud (no printed word, so sound tasks stay fair). */
function picQuestion(rng: Rng, key: string, prompt: Prompt, answer: Pic, wrong: Pic[], explain: Explain, readAll = false): ChoiceQuestion {
  const q = choiceQuestion(rng, key, prompt, answer.emoji, wrong.map((p) => p.emoji), explain, picInfo([answer, ...wrong]));
  if (readAll) q.prompt = { ...q.prompt, listen: [q.prompt.listen, ...q.choices.map((c) => c.say)].filter(Boolean).join(PAUSE) };
  return q;
}

/** Choices from "emoji name" strings, each naming itself aloud. */
function namedPicQuestion(rng: Rng, key: string, prompt: Prompt, answer: string, wrong: string[], explain: Explain): ChoiceQuestion {
  const all = [answer, ...wrong].map(splitPic);
  const info = Object.fromEntries(all.map((p) => [p.emoji, { say: p.name }]));
  return choiceQuestion(rng, key, prompt, all[0].emoji, all.slice(1).map((p) => p.emoji), explain, info);
}

const others = (rng: Rng, pool: Pic[], n: number, ok: (p: Pic) => boolean) => rng.shuffle(pool.filter(ok)).slice(0, n);

/** Spoken explanation that lets the child hear a shared sound in real words (letter names like "kay" would mislead). */
function sameSoundSay(verb: string, a: Pic, b: Pic, where = ''): string {
  return `${a.word} and ${b.word} both ${verb} the same sound${where ? ` ${where}` : ''}. Listen: ${a.word}${PAUSE}${b.word}`;
}
const big = (p: Pic) => ({ type: 'big' as const, text: p.emoji });
const pair = (a: Pic, b: Pic, sep: string) => ({ type: 'row' as const, items: [a.emoji, sep, b.emoji] });
const sortedKey = (words: string[]) => [...words].sort().join(',');
const rhymes = (a: Pic, b: Pic) => !!rimeOf(a) && rimeOf(a) === rimeOf(b);
const TOKEN = [{ value: 1, label: '●' }];
const CLAP = [{ value: 1, label: '👏' }];

// ---------- Rhyme Time ----------

const rhymeMate = (p: Pic) => RHYME_GROUPS.find((g) => g.includes(p))?.find((x) => x !== p);

function rhymeYesNo(rng: Rng): Question {
  const yes = rng.next() < 0.5;
  const [a, mate] = rng.sample(rng.pick(RHYME_GROUPS), 2);
  const b = yes ? mate : rng.pick(ONE_SYLLABLE.filter((p) => !rhymes(p, a)));
  const bMate = rhymeMate(b);
  return choiceQuestion(
    rng,
    `rt:yn:${a.word}-${b.word}`,
    { text: 'Do these two words rhyme?', listen: `${a.word}${PAUSE}${b.word}`, visual: pair(a, b, ' ') },
    yes ? '👍' : '👎',
    [yes ? '👎' : '👍'],
    yes
      ? { text: `Yes! ${a.word} and ${b.word} rhyme. They sound the same at the end.`, visual: pair(a, b, '=') }
      : {
          text: `No. ${a.word} and ${b.word} do not sound the same at the end.${bMate ? ` ${b.word} rhymes with ${bMate.word}.` : ''}`,
          visual: pair(a, b, '≠'),
        },
    { '👍': { small: 'yes', say: 'yes' }, '👎': { small: 'no', say: 'no' } },
  );
}

function rhymePick(rng: Rng, n: number): Question {
  const [target, answer] = rng.sample(rng.pick(RHYME_GROUPS), 2);
  // A distractor that shares the first sound makes children listen to the ending.
  const pool = ONE_SYLLABLE.filter((p) => !rhymes(p, target));
  const close = rng.shuffle(pool.filter((p) => p.first === target.first || p.first === answer.first)).slice(0, 1);
  const wrong = [...close, ...rng.shuffle(pool.filter((p) => !close.includes(p)))].slice(0, n - 1);
  return picQuestion(
    rng,
    `rt:pick:${target.word}-${answer.word}`,
    { text: `Which one rhymes with ${target.word}?`, listen: target.word, visual: big(target) },
    answer,
    wrong,
    { text: `${target.word} and ${answer.word} rhyme. They sound the same at the end.`, visual: pair(target, answer, '=') },
  );
}

function rhymeOdd(rng: Rng, n: number): Question {
  const group = rng.pick(RHYME_GROUPS.filter((g) => g.length >= n - 1));
  const same = rng.sample(group, n - 1);
  const odd = rng.pick(ONE_SYLLABLE.filter((p) => !rhymes(p, same[0])));
  return picQuestion(
    rng,
    `rt:odd:${sortedKey(same.map((p) => p.word))}-${odd.word}`,
    { text: 'Listen. Which one does NOT rhyme?' },
    odd,
    same,
    { text: `${same.map((p) => p.word).join(', ')} rhyme. ${odd.word} does not.`, visual: { type: 'row', items: [...same.map((p) => p.emoji), '≠', odd.emoji] } },
    true,
  );
}

function rhymePairs(rng: Rng): Question {
  const pairs = rng.sample(RHYME_GROUPS, 3).map((g) => rng.sample(g, 2));
  const info = (p: Pic) => ({ say: p.word });
  return sortQuestion(
    rng,
    `rt:pairs:${sortedKey(pairs.map(([a, b]) => `${a.word}-${b.word}`))}`,
    { text: 'Match the pictures that rhyme.', say: 'Match the pictures that rhyme. Tap a speaker to hear a word.' },
    pairs.map(([a]) => ({ label: a.emoji, info: info(a) })),
    pairs.map(([a, b]) => ({ label: b.emoji, bin: a.emoji, info: info(b) })),
    { text: pairs.map(([a, b]) => `${a.word} rhymes with ${b.word}.`).join(' '), visual: { type: 'row', items: pairs.map(([a, b]) => `${a.emoji}${b.emoji}`) } },
  );
}

const FAMILY_KEYS = Object.keys(WORD_FAMILIES);

function printPick(rng: Rng): Question {
  const fam = rng.pick(FAMILY_KEYS);
  const [target, answer] = rng.sample(WORD_FAMILIES[fam], 2);
  // Wrong answers start like the answer or target, so reading the ending matters.
  const pool = FAMILY_KEYS.filter((f) => f !== fam).flatMap((f) => WORD_FAMILIES[f]);
  const close = pool.filter((w) => w[0] === answer[0] || w[0] === target[0]);
  const wrong = [...rng.shuffle(close), ...rng.shuffle(pool)].filter((w, i, a) => a.indexOf(w) === i).slice(0, 2);
  return choiceQuestion(
    rng,
    `rt:print:${target}-${answer}`,
    { text: `Which word rhymes with "${target}"?`, visual: { type: 'big', text: target }, speak: target },
    answer,
    wrong,
    { text: `${target} and ${answer} both end in -${fam}.`, visual: { type: 'word', parts: [answer.slice(0, answer.length - fam.length), fam] } },
  );
}

function printSort(rng: Rng): Question {
  const fams = rng.sample(FAMILY_KEYS, 2);
  const items = fams.flatMap((f) => rng.sample(WORD_FAMILIES[f], rng.int(2, 3)).map((w) => ({ label: w, bin: `-${f}` })));
  return sortQuestion(
    rng,
    `rt:fam:${sortedKey(items.map((i) => i.label))}`,
    { text: 'Sort the words by how they end.' },
    fams.map((f) => ({ label: `-${f}` })),
    items,
    { text: fams.map((f) => `${items.filter((i) => i.bin === `-${f}`).map((i) => i.label).join(', ')} end in -${f}.`).join(' ') },
  );
}

function printOdd(rng: Rng): Question {
  const fam = rng.pick(FAMILY_KEYS);
  const same = rng.sample(WORD_FAMILIES[fam], 3);
  const otherFam = rng.pick(FAMILY_KEYS.filter((f) => f !== fam));
  const odd = rng.pick(WORD_FAMILIES[otherFam]);
  return choiceQuestion(
    rng,
    `rt:printodd:${sortedKey(same)}-${odd}`,
    { text: 'Which word does NOT rhyme with the others?' },
    odd,
    same,
    { text: `${same.join(', ')} end in -${fam}. ${odd} ends in -${otherFam}.` },
  );
}

export const rhymeTime: Game = {
  id: 'rhyme-time',
  subject: 'listening',
  title: 'Rhyme Time',
  icon: '🎵',
  needsAudio: true,
  levels: [
    { grade: 0, name: 'Do they rhyme?' },
    { grade: 0, name: 'Find the rhyme' },
    { grade: 1, name: 'Rhyming pairs' },
    { grade: 1, name: 'Rhymes in print (cake, bake)' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [2, () => rhymeYesNo(rng)],
          [3, () => rhymePick(rng, 2 + rng.int(0, 1))],
        ]);
      case 1:
        return pickFormat(rng, [
          [3, () => rhymePick(rng, 3)],
          [2, () => rhymeOdd(rng, 3)],
          [1, () => rhymeYesNo(rng)],
        ]);
      case 2:
        return pickFormat(rng, [
          [2, () => rhymePairs(rng)],
          [2, () => rhymeOdd(rng, 4)],
          [1, () => rhymePick(rng, 4)],
        ]);
      default:
        return pickFormat(rng, [
          [3, () => printPick(rng)],
          [2, () => printSort(rng)],
          [2, () => printOdd(rng)],
        ]);
    }
  },
};

// ---------- Sound Detective ----------

const MULTI = PICS.filter((p) => p.syl.length >= 2);
const SHORT_VOWELS = ['a', 'e', 'i', 'o', 'u'];
const R_VOWELS = ['air', 'ear', 'ar', 'or', 'er'];

/** Pictures with a clear first sound (a consonant or short vowel). */
const FIRST_POOL = PICS.filter((p) => !VOWEL_SOUNDS.has(p.first) || SHORT_VOWELS.includes(p.first));
const firstMates = (t: Pic) => FIRST_POOL.filter((p) => p !== t && p.first === t.first && !rhymes(p, t));
const FIRST_TARGETS = FIRST_POOL.filter((p) => firstMates(p).length > 0);

/** One-syllable words ending in a consonant sound ("x" words end in two sounds, so they are left out). */
const LAST_POOL = ONE_SYLLABLE.filter((p) => !VOWEL_SOUNDS.has(lastSound(p)) && !p.word.includes('x'));
const lastMates = (t: Pic) => LAST_POOL.filter((p) => p !== t && lastSound(p) === lastSound(t));
const LAST_TARGETS = LAST_POOL.filter((p) => lastMates(p).length > 0);

const MIDDLE_POOL = ONE_SYLLABLE.filter((p) => p.ph!.length === 3 && VOWEL_SOUNDS.has(p.ph![1]) && !R_VOWELS.includes(p.ph![1]));

/** Words whose sounds are easy to count (no x, no r-controlled vowels). */
const COUNT_POOL = ONE_SYLLABLE.filter(
  (p) => !p.word.includes('x') && !p.ph!.some((s) => R_VOWELS.includes(s)) && p.ph!.length >= 2 && p.ph!.length <= 4,
);

function syllableExplain(p: Pic): Explain {
  const n = p.syl.length;
  return {
    text: n === 1 ? `${p.word} has 1 part.` : `${p.syl.join(' - ')}: ${p.word} has ${n} parts.`,
    visual: { type: 'word', parts: p.syl, emoji: p.emoji },
  };
}

function soundsExplain(p: Pic): Explain {
  const n = p.ph!.length;
  const pw = PIC_WORDS.find((w) => w.word === p.word);
  const parts = pw && graphemesOf(pw).length === n ? graphemesOf(pw) : undefined;
  return {
    text: `${p.word} has ${n} sounds.`,
    visual: parts ? { type: 'word', parts, emoji: p.emoji } : { type: 'tokens', count: n },
  };
}

function syllableBlend(rng: Rng, n: number): Question {
  const p = rng.pick(MULTI);
  const score = (x: Pic) => (x.first === p.first ? 2 : 0) + (x.syl.length === p.syl.length ? 1 : 0) + rng.next() * 2;
  const wrong = MULTI.filter((x) => x !== p)
    .sort((a, b) => score(b) - score(a))
    .slice(0, n - 1);
  return picQuestion(
    rng,
    `sd:blend:${p.word}`,
    { text: 'Listen to the parts. Put them together. Which picture is it?', listen: p.sylSay },
    p,
    wrong,
    syllableExplain(p),
  );
}

function syllableClap(rng: Rng, maxSyl: number): Question {
  const p = rng.pick(PICS.filter((x) => x.syl.length <= maxSyl));
  return buildQuestion(
    `sd:clap:${p.word}`,
    {
      text: 'Clap the parts! Tap 👏 once for each part you hear.',
      say: 'Clap the parts! Tap the clap button once for each part you hear.',
      listen: p.word,
      visual: big(p),
    },
    'tokens',
    CLAP,
    p.syl.length,
    syllableExplain(p),
    5,
  );
}

function syllableCount(rng: Rng): Question {
  const p = rng.pick(PICS);
  const n = String(p.syl.length);
  return choiceQuestion(
    rng,
    `sd:sylcount:${p.word}`,
    { text: 'How many parts (syllables) do you hear?', listen: p.word, visual: big(p) },
    n,
    ['1', '2', '3', '4'].filter((x) => x !== n),
    syllableExplain(p),
  );
}

const COMPOUNDS = COMPOUND_PICS.filter((c) => PIC_BY_WORD[c.word]);

function compoundBlend(rng: Rng): Question {
  const c = rng.pick(COMPOUNDS);
  const p = PIC_BY_WORD[c.word];
  const partA = partPic(c.a);
  const pool = COMPOUNDS.filter((x) => x !== c).map((x) => PIC_BY_WORD[x.word]);
  const wrong = partA ? [partA, rng.pick(pool)] : rng.sample(pool, 2);
  return picQuestion(
    rng,
    `sd:cblend:${c.word}`,
    { text: 'Put the two words together. Which picture is it?', listen: `${c.a}${PAUSE}${c.b}` },
    p,
    wrong,
    { text: `${c.a} + ${c.b} = ${c.word}`, visual: { type: 'word', parts: [c.a, c.b], emoji: p.emoji } },
  );
}

/** "Say sunflower without sun": every compound/part pair whose leftover part has a picture. */
const DELETIONS = COMPOUNDS.flatMap((c) =>
  [
    { c, drop: c.a, left: c.b },
    { c, drop: c.b, left: c.a },
  ].filter((d) => partPic(d.left)),
);
const PART_POOL = [...new Set(DELETIONS.map((d) => partPic(d.left)!))];

function compoundDelete(rng: Rng): Question {
  const d = rng.pick(DELETIONS);
  const left = partPic(d.left)!;
  const whole = PIC_BY_WORD[d.c.word];
  const dropped = partPic(d.drop);
  const wrong = [whole, dropped ?? rng.pick(PART_POOL.filter((p) => p !== left))];
  return picQuestion(
    rng,
    `sd:cdel:${d.c.word}-${d.drop}`,
    { text: `Say "${d.c.word}". Now say it without "${d.drop}". What is left?`, listen: `${d.c.word}${PAUSE}${d.c.word}, without ${d.drop}` },
    left,
    wrong,
    { text: `${d.c.word} without ${d.drop} is ${d.left}.`, visual: { type: 'row', items: [whole.emoji, '−', dropped?.emoji ?? d.drop, '=', left.emoji] } },
  );
}

function firstSoundPick(rng: Rng, n: number): Question {
  const target = rng.pick(FIRST_TARGETS);
  const answer = rng.pick(firstMates(target));
  const wrong = others(rng, FIRST_POOL, n - 1, (p) => p.first !== target.first);
  return picQuestion(
    rng,
    `sd:first:${target.word}-${answer.word}`,
    { text: `Which one starts with the same sound as ${target.word}?`, listen: target.word, visual: big(target) },
    answer,
    wrong,
    { text: `${target.word} and ${answer.word} both start with the same sound: ${soundName(target.first)}.`, say: sameSoundSay('start with', target, answer), visual: pair(target, answer, '=') },
  );
}

const SORT_SOUNDS = [...new Set(FIRST_POOL.map((p) => p.first))].filter((s) => FIRST_POOL.filter((p) => p.first === s).length >= 3);

function firstSoundSort(rng: Rng): Question {
  const [s1, s2] = rng.sample(SORT_SOUNDS, 2);
  const pick = (s: string) => rng.sample(FIRST_POOL.filter((p) => p.first === s), 3);
  const [b1, ...i1] = pick(s1);
  const [b2, ...i2] = pick(s2);
  const info = (p: Pic) => ({ say: p.word });
  return sortQuestion(
    rng,
    `sd:fsort:${b1.word}-${b2.word}:${sortedKey([...i1, ...i2].map((p) => p.word))}`,
    {
      text: 'Put each picture with the one that starts with the same sound.',
      say: 'Put each picture with the one that starts with the same sound. Tap a speaker to hear a word.',
    },
    [b1, b2].map((b) => ({ label: b.emoji, info: info(b) })),
    [...i1.map((p) => ({ p, bin: b1 })), ...i2.map((p) => ({ p, bin: b2 }))].map(({ p, bin }) => ({ label: p.emoji, bin: bin.emoji, info: info(p) })),
    {
      text: `${[b1, ...i1].map((p) => p.word).join(', ')} start with ${soundName(s1)}. ${[b2, ...i2].map((p) => p.word).join(', ')} start with ${soundName(s2)}.`,
      say: `These start the same: ${[b1, ...i1].map((p) => p.word).join(PAUSE)}. And these start the same: ${[b2, ...i2].map((p) => p.word).join(PAUSE)}.`,
      visual: { type: 'row', items: [[b1, ...i1].map((p) => p.emoji).join(''), [b2, ...i2].map((p) => p.emoji).join('')] },
    },
  );
}

function lastSoundPick(rng: Rng, n: number): Question {
  const target = rng.pick(LAST_TARGETS);
  const mates = lastMates(target);
  const nonRhyme = mates.filter((p) => !rhymes(p, target));
  const answer = rng.pick(nonRhyme.length ? nonRhyme : mates);
  const wrong = others(rng, LAST_POOL, n - 1, (p) => lastSound(p) !== lastSound(target));
  return picQuestion(
    rng,
    `sd:last:${target.word}-${answer.word}`,
    { text: `Which one ends with the same sound as ${target.word}?`, listen: target.word, visual: big(target) },
    answer,
    wrong,
    { text: `${target.word} and ${answer.word} both end with the same sound: ${soundName(lastSound(target))}.`, say: sameSoundSay('end with', target, answer), visual: pair(target, answer, '=') },
  );
}

function middleSoundPick(rng: Rng, shortOnly: boolean): Question {
  const pool = MIDDLE_POOL.filter((p) => !shortOnly || SHORT_VOWELS.includes(p.ph![1]));
  const targets = pool.filter((t) => pool.some((p) => p !== t && vowelOf(p) === vowelOf(t) && !rhymes(p, t)));
  const target = rng.pick(targets);
  const v = vowelOf(target);
  const answer = rng.pick(pool.filter((p) => p !== target && vowelOf(p) === v && !rhymes(p, target)));
  // Prefer wrong answers that share the first or last sound, so the middle is what matters.
  const differ = pool.filter((p) => vowelOf(p) !== v);
  const close = differ.filter((p) => p.first === target.first || lastSound(p) === lastSound(target));
  const wrong = [...rng.shuffle(close).slice(0, 1), ...rng.shuffle(differ)].filter((p, i, a) => a.indexOf(p) === i).slice(0, 2);
  return picQuestion(
    rng,
    `sd:middle:${target.word}-${answer.word}`,
    { text: `Which one has the same middle sound as ${target.word}?`, listen: target.word, visual: big(target) },
    answer,
    wrong,
    { text: `${target.word} and ${answer.word} have the same middle sound: ${soundName(v)}.`, say: sameSoundSay('have', target, answer, 'in the middle'), visual: pair(target, answer, '=') },
  );
}

function soundCountBuild(rng: Rng): Question {
  const p = rng.pick(COUNT_POOL);
  return buildQuestion(
    `sd:phcount:${p.word}`,
    { text: 'Say the word slowly. Tap ● once for each sound you hear.', say: 'Say the word slowly. Tap the dot once for each sound you hear.', listen: p.word, visual: big(p) },
    'tokens',
    TOKEN,
    p.ph!.length,
    soundsExplain(p),
    6,
  );
}

function soundCountChoice(rng: Rng): Question {
  const p = rng.pick(COUNT_POOL);
  const n = String(p.ph!.length);
  return choiceQuestion(
    rng,
    `sd:phnum:${p.word}`,
    { text: 'How many sounds do you hear in this word?', listen: p.word, visual: big(p) },
    n,
    ['2', '3', '4'].filter((x) => x !== n),
    soundsExplain(p),
  );
}

function soundCountSort(rng: Rng): Question {
  const counts = [2, 3, 4];
  const items = counts.flatMap((c) => rng.sample(COUNT_POOL.filter((p) => p.ph!.length === c), c === 2 ? 1 : 2));
  const label = (c: number) => '●'.repeat(c);
  return sortQuestion(
    rng,
    `sd:phsort:${sortedKey(items.map((p) => p.word))}`,
    { text: 'How many sounds? Put each picture in the box with that many dots.' },
    counts.map((c) => ({ label: label(c), info: { small: `${c} sounds` } })),
    items.map((p) => ({ label: p.emoji, bin: label(p.ph!.length), info: { say: p.word } })),
    { text: items.map((p) => `${p.word} has ${p.ph!.length} sounds.`).join(' ') },
  );
}

export const soundDetective: Game = {
  id: 'sound-detective',
  subject: 'listening',
  title: 'Sound Detective',
  icon: '🕵️',
  needsAudio: true,
  levels: [
    { grade: 0, name: 'Word parts (syllables)' },
    { grade: 0, name: 'Word parts & first sounds' },
    { grade: 1, name: 'First & last sounds' },
    { grade: 1, name: 'Middle sounds & counting sounds' },
    { grade: 2, name: 'Sound puzzles' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [3, () => syllableBlend(rng, 3)],
          [2, () => syllableClap(rng, 3)],
          [2, () => compoundBlend(rng)],
        ]);
      case 1:
        return pickFormat(rng, [
          [2, () => syllableCount(rng)],
          [2, () => compoundDelete(rng)],
          [3, () => firstSoundPick(rng, 3)],
          [1, () => syllableClap(rng, 4)],
        ]);
      case 2:
        return pickFormat(rng, [
          [2, () => firstSoundPick(rng, 3)],
          [2, () => firstSoundSort(rng)],
          [3, () => lastSoundPick(rng, 3)],
        ]);
      case 3:
        return pickFormat(rng, [
          [3, () => middleSoundPick(rng, true)],
          [2, () => soundCountBuild(rng)],
          [2, () => soundCountChoice(rng)],
          [1, () => lastSoundPick(rng, 3)],
        ]);
      default:
        return pickFormat(rng, [
          [2, () => soundCountBuild(rng)],
          [2, () => soundCountSort(rng)],
          [2, () => middleSoundPick(rng, false)],
          [1, () => lastSoundPick(rng, 4)],
          [1, () => compoundDelete(rng)],
        ]);
    }
  },
};

// ---------- Listen & Find ----------

const EASY_RELS: Relation[] = ['on', 'in', 'under', 'next to', 'above', 'below'];
const lookalike = (a: Relation, b: Relation) => LOOKALIKE.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** A thing, a reference and 2-3 relations that look different, for position-word questions. */
function positionSetup(rng: Rng, hard: boolean) {
  const usable = (r: Relation) => hard || EASY_RELS.includes(r);
  const refs = POS_REFS.filter((r) => relationsFor(r, !!r.sky).filter(usable).length >= 2);
  const ref = rng.pick(refs);
  const flying = !!ref.sky || (ref.rels.includes('above') && rng.next() < 0.35);
  const thing = rng.pick(flying ? FLYING_THINGS : GROUND_THINGS);
  const rels = relationsFor(ref, flying).filter(usable);
  const answer = rng.pick(rels);
  let wrong: Relation[];
  if (answer === 'between') {
    wrong = ['next to', ref.rels.includes('on') ? 'on' : 'in front of'];
  } else {
    wrong = [];
    for (const r of rng.shuffle(rels.filter((r) => r !== answer && r !== 'between' && !lookalike(r, answer)))) {
      if (wrong.length < 2 && !wrong.some((w) => lookalike(w, r))) wrong.push(r);
    }
  }
  const pair = answer === 'between';
  const scene = (r: Relation) => positionScene(thing, r, ref, pair);
  return { ref, thing, answer, wrong, scene, text: sentence(thing, answer, ref) };
}

/** Hear a sentence like "The cat is under the chair." and pick the matching picture. */
function positionPick(rng: Rng, hard: boolean): Question {
  const { ref, thing, answer, wrong, scene, text } = positionSetup(rng, hard);
  return choiceQuestion(
    rng,
    `lf:pos:${thing.n}:${answer}:${ref.n}:${[...wrong].sort().join(',')}`,
    { text, say: '', listen: `${text}${PAUSE}Which picture shows it?` },
    answer,
    wrong,
    { text: `${text} ${REL_HINT[answer]}`, visual: scene(answer) },
    Object.fromEntries([answer, ...wrong].map((r) => [r, { visual: scene(r) }])),
  );
}

/** Look at a picture and choose the position word. */
function positionWord(rng: Rng, hard: boolean): Question {
  const { ref, thing, answer, wrong, scene, text } = positionSetup(rng, hard);
  const ask = `Where is the ${thing.n}?`;
  const place = (r: Relation) => (r === 'between' ? `between the ${ref.many}` : `${r} the ${ref.n}`);
  return choiceQuestion(
    rng,
    `lf:where:${thing.n}:${answer}:${ref.n}:${[...wrong].sort().join(',')}`,
    { text: ask, say: '', listen: ask, visual: scene(answer) },
    place(answer),
    wrong.map(place),
    { text: `${text} ${REL_HINT[answer]}`, visual: scene(answer) },
    Object.fromEntries([answer, ...wrong].map((r) => [place(r), { say: place(r) }])),
  );
}

const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth'];

function lineUp(rng: Rng, hard: boolean): Question {
  const n = rng.pick(hard ? [4, 5] : [3, 5]);
  const animals = rng.sample(LINE_UP, n).map(splitPic);
  const row = { type: 'row' as const, items: animals.map((a) => a.emoji) };
  const kind = rng.pick(hard ? ['ordinal', 'after', 'before', 'between'] : ['first', 'last', 'middle']);
  let idx: number;
  let ask: string;
  let why: string;
  if (kind === 'first') {
    idx = 0;
    ask = 'Which animal is first in line? Start on the left.';
    why = 'The first one is on the left.';
  } else if (kind === 'last') {
    idx = n - 1;
    ask = 'Which animal is last in line?';
    why = 'The last one is at the end, on the right.';
  } else if (kind === 'middle') {
    idx = (n - 1) / 2;
    ask = 'Which animal is in the middle?';
    why = 'The middle one has the same number of animals on each side.';
  } else if (kind === 'ordinal') {
    idx = rng.int(1, n - 1);
    ask = `Which animal is ${ORDINALS[idx]} in line? Start on the left.`;
    why = `Count from the left: ${ORDINALS.slice(0, idx + 1).join(', ')}. The ${animals[idx].name} is ${ORDINALS[idx]}.`;
  } else if (kind === 'after') {
    idx = rng.int(1, n - 1);
    ask = `Which animal comes right after the ${animals[idx - 1].name}?`;
    why = `Going from left to right, the ${animals[idx].name} comes right after the ${animals[idx - 1].name}.`;
  } else if (kind === 'before') {
    idx = rng.int(0, n - 2);
    ask = `Which animal comes right before the ${animals[idx + 1].name}?`;
    why = `Going from left to right, the ${animals[idx].name} comes right before the ${animals[idx + 1].name}.`;
  } else {
    idx = rng.int(1, n - 2);
    ask = `Which animal is between the ${animals[idx - 1].name} and the ${animals[idx + 1].name}?`;
    why = `The ${animals[idx].name} is in between.`;
  }
  const answer = animals[idx];
  return choiceQuestion(
    rng,
    `lf:line:${kind}-${idx}:${animals.map((a) => a.name).join(',')}`,
    { text: ask, say: '', listen: ask, visual: row },
    answer.emoji,
    animals.filter((a) => a !== answer).map((a) => a.emoji),
    { text: why, visual: row },
    Object.fromEntries(animals.map((a) => [a.emoji, { say: a.name }])),
  );
}

function opposite(rng: Rng): Question {
  const pairIdx = rng.int(0, OPPOSITES.length - 1);
  const [w1, e1, w2, e2] = OPPOSITES[pairIdx];
  const [word, emoji, opp, oppEmoji] = rng.next() < 0.5 ? [w2, e2, w1, e1] : [w1, e1, w2, e2];
  const wrong = rng
    .sample(
      OPPOSITES.filter((_, i) => i !== pairIdx),
      2,
    )
    .map(([a, ea, b, eb]) => (rng.next() < 0.5 ? `${ea} ${a}` : `${eb} ${b}`));
  const ask = `What is the opposite of ${word}?`;
  return namedPicQuestion(
    rng,
    `lf:opp:${word}`,
    { text: ask, say: '', listen: ask, visual: { type: 'big', text: emoji, caption: word } },
    `${oppEmoji} ${opp}`,
    wrong,
    { text: `${word} and ${opp} are opposites.`, visual: { type: 'row', items: [emoji, '↔', oppEmoji] } },
  );
}

function categorySort(rng: Rng, bins: number): Question {
  const cats = rng.sample(CATEGORIES, bins);
  const items = cats.flatMap((c) => rng.sample(c.items, 2).map((it) => ({ it: splitPic(it), bin: c.emoji })));
  return sortQuestion(
    rng,
    `lf:sort:${sortedKey(items.map((i) => i.it.name))}`,
    { text: `Sort the pictures: ${cats.map((c) => c.name).join(' or ')}?` },
    cats.map((c) => ({ label: c.emoji, info: { small: c.name, say: c.name } })),
    items.map(({ it, bin }) => ({ label: it.emoji, bin, info: { say: it.name } })),
    {
      text: cats.map((c) => `${items.filter((i) => i.bin === c.emoji).map((i) => i.it.name).join(' and ')}: ${c.name}.`).join(' '),
      visual: { type: 'row', items: cats.map((c) => items.filter((i) => i.bin === c.emoji).map((i) => i.it.emoji).join('')) },
    },
  );
}

function categoryPick(rng: Rng): Question {
  const [cat, ...rest] = rng.sample(CATEGORIES, 3);
  const answer = rng.pick(cat.items);
  const wrong = rest.map((c) => rng.pick(c.items));
  return namedPicQuestion(
    rng,
    `lf:cat:${splitPic(answer).name}`,
    { text: cat.ask, say: '', listen: cat.ask },
    answer,
    wrong,
    { text: `The ${splitPic(answer).name} belongs with the ${cat.name}.`, visual: { type: 'row', items: cat.items.slice(0, 4).map((i) => splitPic(i).emoji) } },
  );
}

function describe(rng: Rng, maxGrade: number): Question {
  const pool = DESCRIBE.filter((d) => d.grade === maxGrade || (d.grade < maxGrade && rng.next() < 0.3));
  const d = rng.pick(pool.length ? pool : DESCRIBE.filter((x) => x.grade === maxGrade));
  const wrong = rng
    .sample(
      DESCRIBE.filter((x) => x.group !== d.group),
      2,
    )
    .map((x) => x.pic);
  const { emoji, name } = splitPic(d.pic);
  const ask = `Which one is ${d.word}?`;
  return namedPicQuestion(
    rng,
    `lf:desc:${d.word}`,
    { text: ask, say: '', listen: ask },
    d.pic,
    wrong,
    { text: `The ${name} ${name.endsWith('s') ? 'are' : 'is'} ${d.word}.`, visual: { type: 'big', text: emoji, caption: d.word } },
  );
}

function sizeCompare(rng: Rng): Question {
  const n = rng.pick([2, 3]);
  const idxs = rng.sample(SIZE_ORDER.map((_, i) => i), n).sort((a, b) => a - b);
  const wantBig = rng.next() < 0.5;
  const word = n === 2 ? (wantBig ? 'bigger' : 'smaller') : wantBig ? 'the biggest' : 'the smallest';
  const ans = SIZE_ORDER[wantBig ? idxs[n - 1] : idxs[0]];
  const picks = idxs.map((i) => SIZE_ORDER[i]);
  const ask = `Which one is ${word}?`;
  return namedPicQuestion(
    rng,
    `lf:size:${wantBig ? 'big' : 'small'}:${picks.map((p) => splitPic(p).name).join(',')}`,
    { text: ask, say: '', listen: ask },
    ans,
    picks.filter((p) => p !== ans),
    { text: `From small to big: ${picks.map((p) => splitPic(p).name).join(', ')}.`, visual: { type: 'row', items: picks.map((p) => splitPic(p).emoji) } },
  );
}

function listenStory(rng: Rng, grade: 0 | 1): Question {
  const stories = LISTEN_STORIES.map((s, i) => ({ s, i })).filter(({ s }) => s.grade === grade);
  const { s, i } = rng.pick(stories);
  const qi = rng.int(0, s.qs.length - 1);
  const q = s.qs[qi];
  return namedPicQuestion(
    rng,
    `lf:story:${i}-${qi}`,
    { text: q.q, say: '', listen: `${s.lines.join(' ')}${PAUSE}${q.q}`, visual: { type: 'story', lines: s.lines, emoji: '👂' } },
    q.a,
    q.wrong,
    { text: `${q.q} ${splitPic(q.a).name}.`, visual: { type: 'story', lines: s.lines } },
  );
}

function wordMeaning(rng: Rng, kind: 'syn' | 'ant'): Question {
  const list = kind === 'syn' ? SYNONYMS : ANTONYMS;
  const i = rng.int(0, list.length - 1);
  const [a, b] = rng.next() < 0.5 ? list[i] : [list[i][1], list[i][0]];
  // Wrong answers come from pairs that don't involve either word.
  const pool = [...SYNONYMS, ...ANTONYMS].filter((p) => !p.includes(a) && !p.includes(b)).flat();
  const wrong = rng.sample([...new Set(pool)], 2);
  const ask = kind === 'syn' ? `Which word means the same as "${a}"?` : `Which word means the opposite of "${a}"?`;
  return choiceQuestion(
    rng,
    `lf:${kind}:${a}`,
    { text: ask, say: '', listen: ask },
    b,
    wrong,
    {
      text: kind === 'syn' ? `${a} and ${b} mean almost the same thing.` : `${a} and ${b} are opposites.`,
      visual: { type: 'row', items: [a, kind === 'syn' ? '=' : '↔', b] },
    },
    Object.fromEntries([b, ...wrong].map((w) => [w, { say: w }])),
  );
}

function multiMeaning(rng: Rng): Question {
  const m = rng.pick(MULTI_MEANING);
  const si = rng.int(0, m.senses.length - 1);
  const sense = m.senses[si];
  const other = m.senses.filter((_, i) => i !== si).map((s) => s.pic);
  const extra = rng.pick(MULTI_MEANING.filter((x) => x !== m)).senses[0].pic;
  return namedPicQuestion(
    rng,
    `lf:multi:${m.word}-${si}`,
    {
      text: `"${sense.sentence}" Which picture shows ${m.word} in this sentence?`,
      say: '',
      listen: `${sense.sentence}${PAUSE}Which picture shows ${m.word} in this sentence?`,
    },
    sense.pic,
    [...other, extra],
    { text: `${m.word} can mean different things. Here it means ${splitPic(sense.pic).name}.`, visual: { type: 'row', items: m.senses.map((s) => splitPic(s.pic).emoji) } },
  );
}

export const listenFind: Game = {
  id: 'listen-find',
  subject: 'listening',
  title: 'Listen & Find',
  icon: '👂',
  needsAudio: true,
  levels: [
    { grade: 0, name: 'Listen & point' },
    { grade: 0, name: 'Listen to a story' },
    { grade: 1, name: 'Describing words' },
    { grade: 2, name: 'Word meanings' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [2, () => opposite(rng)],
          [2, () => lineUp(rng, false)],
          [2, () => categorySort(rng, 2)],
          [1, () => sizeCompare(rng)],
          [2, () => listenStory(rng, 0)],
          [2, () => positionPick(rng, false)],
          [1, () => positionWord(rng, false)],
        ]);
      case 1:
        return pickFormat(rng, [
          [3, () => listenStory(rng, 0)],
          [2, () => lineUp(rng, true)],
          [2, () => describe(rng, 0)],
          [1, () => categoryPick(rng)],
          [2, () => positionPick(rng, true)],
          [1, () => positionWord(rng, true)],
        ]);
      case 2:
        return pickFormat(rng, [
          [3, () => describe(rng, 1)],
          [3, () => listenStory(rng, 1)],
          [2, () => categorySort(rng, 3)],
          [1, () => opposite(rng)],
        ]);
      default:
        return pickFormat(rng, [
          [2, () => wordMeaning(rng, 'syn')],
          [2, () => wordMeaning(rng, 'ant')],
          [3, () => multiMeaning(rng)],
          [1, () => listenStory(rng, 1)],
        ]);
    }
  },
};
