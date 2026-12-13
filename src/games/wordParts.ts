import { choiceQuestion, pickFormat, sortQuestion, unique } from '../engine/question';
import type { Game, Question, Rng, SequenceQuestion } from '../engine/types';
import {
  ADJECTIVES,
  COMPARE_SENTENCES,
  COMPOUND_WORDS,
  CONTRACTIONS,
  PLURALS,
  PREFIX_MEANING,
  PREFIX_WORDS,
  SUFFIX_MEANING,
  SUFFIX_WORDS,
  SYLLABLE_WORDS,
  VERBS,
  compare,
  inflect,
  type Prefix,
  type Suffix,
} from '../content/wordParts';

const sortedKey = (words: string[]) => [...words].sort().join(',');

// ---------- Compound words ----------

const compoundOf = (c: { a: string; b: string }) => c.a + c.b;

function compoundBuild(rng: Rng): Question {
  const c = rng.pick(COMPOUND_WORDS);
  const word = compoundOf(c);
  const extra = rng.pick(COMPOUND_WORDS.filter((o) => o.a !== c.a && o.b !== c.b && o.b !== c.a && o.a !== c.b)).b;
  return {
    kind: 'sequence',
    key: `wp:cbuild:${word}`,
    format: 'wp:cbuild',
    prompt: c.emoji
      ? { text: 'Put two words together to name the picture.', visual: { type: 'big', text: c.emoji }, speak: word }
      : { text: `Make the compound word "${word}" from two words.`, speak: word },
    tiles: rng.shuffle([c.a, c.b, extra]).map((label, i) => ({ id: `t${i}`, label })),
    answer: [c.a, c.b],
    explain: { text: `${c.a} + ${c.b} = ${word}`, visual: { type: 'word', parts: [c.a, c.b], emoji: c.emoji } },
  } satisfies SequenceQuestion;
}

function compoundSplit(rng: Rng): Question {
  const c = rng.pick(COMPOUND_WORDS);
  const word = compoundOf(c);
  const shift = c.a.length > 2 ? `${c.a.slice(0, -1)} + ${c.a.slice(-1)}${c.b}` : `${c.a}${c.b[0]} + ${c.b.slice(1)}`;
  const swap = rng.pick(COMPOUND_WORDS.filter((o) => o.a === c.a && o.b !== c.b)) ?? rng.pick(COMPOUND_WORDS.filter((o) => o.b !== c.b));
  return choiceQuestion(
    rng,
    `wp:csplit:${word}`,
    { text: `Which two words make "${word}"?`, visual: c.emoji ? { type: 'big', text: c.emoji, caption: word } : { type: 'big', text: word }, speak: word },
    `${c.a} + ${c.b}`,
    [shift, `${c.a} + ${swap.b}`],
    { text: `${word} = ${c.a} + ${c.b}`, visual: { type: 'word', parts: [c.a, c.b], emoji: c.emoji } },
  );
}

function compoundMake(rng: Rng): Question {
  const c = rng.pick(COMPOUND_WORDS);
  const word = compoundOf(c);
  const sameStart = COMPOUND_WORDS.filter((o) => o.a === c.a && o.b !== c.b).map(compoundOf);
  const wrong = unique([...rng.shuffle(sameStart), c.b + c.a, c.a + rng.pick(COMPOUND_WORDS.filter((o) => o.b !== c.b)).b]).slice(0, 2);
  return choiceQuestion(
    rng,
    `wp:cmake:${word}`,
    { text: `${c.a} + ${c.b} = ?`, say: `${c.a} plus ${c.b} makes which word?` },
    word,
    wrong,
    { text: `${c.a} + ${c.b} = ${word}`, visual: { type: 'word', parts: [c.a, c.b], emoji: c.emoji } },
  );
}

// ---------- Plurals ----------

const pluralOf = (p: (typeof PLURALS)[number]) => p.word + p.end;
const ES_RULE = 'Add -es to words that end in s, x, sh, ch or ss.';

function pluralPick(rng: Rng): Question {
  const p = rng.pick(PLURALS);
  const right = pluralOf(p);
  const wrong = p.end === 'es' ? [p.word + 's', p.word] : [p.word + 'es', p.word];
  return choiceQuestion(
    rng,
    `wp:plural:${p.word}`,
    {
      text: `One ${p.word}, two ___`,
      say: `One ${p.word}, two... what?`,
      visual: p.emoji ? { type: 'row', items: [p.emoji, p.emoji] } : { type: 'big', text: `2 ${p.word} → ?` },
    },
    right,
    wrong,
    { text: p.end === 'es' ? `${right}. ${ES_RULE}` : `${right}. Most words just add -s.`, visual: { type: 'word', parts: [p.word, p.end] } },
  );
}

function pluralSort(rng: Rng): Question {
  const items = [...rng.sample(PLURALS.filter((p) => p.end === 's'), 2), ...rng.sample(PLURALS.filter((p) => p.end === 'es'), 2), ...rng.sample(PLURALS, 1)];
  const uniq = unique(items);
  return sortQuestion(
    rng,
    `wp:psort:${sortedKey(uniq.map((p) => p.word))}`,
    { text: 'To make more than one, add -s or -es?' },
    [{ label: '-s' }, { label: '-es' }],
    uniq.map((p) => ({ label: p.word, bin: `-${p.end}` })),
    { text: `${uniq.map(pluralOf).join(', ')}. ${ES_RULE}` },
  );
}

function oneOrMany(rng: Rng): Question {
  const p = rng.pick(PLURALS.filter((x) => x.emoji));
  const n = rng.pick([1, 2, 3, 4]);
  const right = n === 1 ? p.word : pluralOf(p);
  return choiceQuestion(
    rng,
    `wp:count:${p.word}-${n === 1 ? 1 : 'n'}`,
    { text: 'Which word matches the picture?', visual: { type: 'row', items: Array.from({ length: n }, () => p.emoji!) } },
    right,
    [n === 1 ? pluralOf(p) : p.word],
    { text: n === 1 ? `One ${p.word}.` : `${n} ${pluralOf(p)}: more than one, so add -${p.end}.` },
  );
}

// ---------- -ed and -ing ----------

/** Common spelling mistakes for each rule. */
function misspell(base: string, rule: (typeof VERBS)[number]['rule'], suffix: 'ed' | 'ing'): string {
  if (rule === 'double') return base + suffix;
  if (rule === 'drop-e') return base + suffix;
  return base + base[base.length - 1] + suffix;
}

const RULE_TEXT = {
  add: 'Just add the ending.',
  double: 'Short vowel and one consonant at the end: double the last letter.',
  'drop-e': 'Drop the e, then add the ending.',
};

function edIng(rng: Rng, suffix: 'ed' | 'ing'): Question {
  const v = rng.pick(VERBS);
  const right = inflect(v.base, v.rule, suffix);
  const other = inflect(v.base, v.rule, suffix === 'ed' ? 'ing' : 'ed');
  const sentence = suffix === 'ed' ? 'Yesterday, we ___.' : 'Right now, we are ___.';
  return choiceQuestion(
    rng,
    `wp:${suffix}:${v.base}`,
    { text: `${sentence} (${v.base})`, say: `${sentence.replace('___', 'blank')} Use the word ${v.base}.`, visual: { type: 'story', lines: [sentence] } },
    right,
    [other, misspell(v.base, v.rule, suffix)],
    { text: `${sentence.replace('___', right)} ${RULE_TEXT[v.rule]}`, visual: { type: 'word', parts: [right.slice(0, right.length - suffix.length), suffix] } },
  );
}

function baseWord(rng: Rng): Question {
  const v = rng.pick(VERBS);
  const suffix = rng.pick(['ed', 'ing'] as const);
  const word = inflect(v.base, v.rule, suffix);
  const stem = word.slice(0, word.length - suffix.length);
  const wrong = unique([stem, v.base.slice(0, -1), word.slice(0, -1), v.base + 'e'].filter((w) => w !== v.base && w.length >= 2)).slice(0, 2);
  return choiceQuestion(
    rng,
    `wp:base:${word}`,
    { text: `What is the base word in "${word}"?` },
    v.base,
    wrong,
    { text: `${word} = ${v.base} + ${suffix}. ${RULE_TEXT[v.rule]}`, visual: { type: 'word', parts: [v.base, suffix] } },
  );
}

// ---------- -er and -est ----------

function compareCloze(rng: Rng): Question {
  const i = rng.int(0, COMPARE_SENTENCES.length - 1);
  const s = COMPARE_SENTENCES[i];
  const adj = ADJECTIVES.find((a) => a.base === s.base)!;
  const er = compare(adj.base, adj.rule, 'er');
  const est = compare(adj.base, adj.rule, 'est');
  const right = s.form === 'er' ? er : est;
  return choiceQuestion(
    rng,
    `wp:cmp:${i}`,
    { text: 'Which word fits?', say: `Which word fits? ${s.text.replace('___', 'blank')}`, visual: { type: 'story', lines: [s.text], emoji: s.emoji } },
    right,
    [adj.base, s.form === 'er' ? est : er],
    {
      text: `${s.text.replace('___', right)} ${s.form === 'er' ? 'Use -er to compare two things.' : 'Use -est to compare three or more.'}`,
      visual: { type: 'row', items: [adj.base, er, est] },
    },
  );
}

function compareOrder(rng: Rng): Question {
  const adj = rng.pick(ADJECTIVES);
  const words = [adj.base, compare(adj.base, adj.rule, 'er'), compare(adj.base, adj.rule, 'est')];
  return {
    kind: 'sequence',
    key: `wp:corder:${adj.base}`,
    format: 'wp:corder',
    prompt: { text: 'Put the words in order, from less to most.' },
    tiles: rng.shuffle(words).map((label, i) => ({ id: `t${i}`, label })),
    answer: words,
    explain: { text: `${words.join(', ')}: -er means more, -est means the most.`, visual: { type: 'row', items: words } },
  } satisfies SequenceQuestion;
}

function compareSpell(rng: Rng): Question {
  const adj = rng.pick(ADJECTIVES.filter((a) => a.rule !== 'add'));
  const suffix = rng.pick(['er', 'est'] as const);
  const right = compare(adj.base, adj.rule, suffix);
  const plain = adj.base + suffix;
  const wrong =
    adj.rule === 'double' ? [plain, adj.base + adj.base.slice(-1) + adj.base.slice(-1) + suffix] : adj.rule === 'y-i' ? [plain, adj.base.slice(0, -1) + suffix] : [plain, adj.base.slice(0, -1) + adj.base.slice(-2, -1) + suffix];
  const rule = { double: 'Double the last letter.', 'y-i': 'Change y to i.', 'drop-e': 'Drop the e.', add: '' }[adj.rule];
  return choiceQuestion(
    rng,
    `wp:addsuf:${adj.base}-${suffix}`,
    { text: `${adj.base} + ${suffix} = ?` },
    right,
    unique(wrong).filter((w) => w !== right),
    { text: `${adj.base} + ${suffix} = ${right}. ${rule}`, visual: { type: 'word', parts: [right.slice(0, right.length - suffix.length), suffix] } },
  );
}

// ---------- Contractions ----------

function contractionMatch(rng: Rng): Question {
  const pairs = rng.sample(CONTRACTIONS, 3);
  return sortQuestion(
    rng,
    `wp:cmatch:${sortedKey(pairs.map((p) => p[1]))}`,
    { text: 'Match each contraction to its two words.' },
    pairs.map(([, c]) => ({ label: c })),
    pairs.map(([full, c]) => ({ label: full, bin: c })),
    { text: pairs.map(([full, c]) => `${c} = ${full}`).join(', ') + '. The apostrophe takes the place of missing letters.' },
  );
}

function contractionMeaning(rng: Rng): Question {
  const [full, c] = rng.pick(CONTRACTIONS);
  const firstWord = full.split(' ')[0];
  const similar = CONTRACTIONS.filter(([f]) => f !== full && (f.includes(full.split(' ')[1]) || f.startsWith(firstWord))).map(([f]) => f);
  const wrong = unique([...rng.shuffle(similar), ...rng.shuffle(CONTRACTIONS.map(([f]) => f))]).filter((f) => f !== full).slice(0, 2);
  return choiceQuestion(
    rng,
    `wp:cmean:${c}`,
    { text: `What does "${c}" mean?`, visual: { type: 'big', text: c } },
    full,
    wrong,
    { text: `${c} is short for ${full}.`, visual: { type: 'row', items: [full, '→', c] } },
  );
}

function contractionMake(rng: Rng): Question {
  const [full, c] = rng.pick(CONTRACTIONS);
  const noApostrophe = c.replace("'", '');
  const i = c.indexOf("'");
  const moved = noApostrophe.slice(0, i - 1) + "'" + noApostrophe.slice(i - 1);
  return choiceQuestion(
    rng,
    `wp:cshort:${full}`,
    { text: `Which is the short way to write "${full}"?` },
    c,
    unique([noApostrophe, moved, full.replace(' ', "'")]).filter((w) => w !== c).slice(0, 2),
    { text: `${full} → ${c}. The apostrophe goes where letters were taken out.` },
  );
}

// ---------- Prefixes and suffixes ----------

const PREFIXES: Prefix[] = ['un', 're', 'pre'];
const SUFFIXES: Suffix[] = ['ful', 'less', 'ly'];

function affixMeaning(rng: Rng, kind: 'prefix' | 'suffix'): Question {
  if (kind === 'prefix') {
    const w = rng.pick(PREFIX_WORDS);
    const word = w.prefix + w.base;
    return choiceQuestion(
      rng,
      `wp:pmean:${word}`,
      { text: `What does "${word}" mean?`, visual: { type: 'word', parts: [w.prefix, w.base] } },
      PREFIX_MEANING[w.prefix].gloss(w.base),
      PREFIXES.filter((p) => p !== w.prefix).map((p) => PREFIX_MEANING[p].gloss(w.base)),
      { text: `${w.prefix}- means "${PREFIX_MEANING[w.prefix].means}", so ${word} means ${PREFIX_MEANING[w.prefix].gloss(w.base)}.`, visual: { type: 'word', parts: [w.prefix, w.base] } },
    );
  }
  const w = rng.pick(SUFFIX_WORDS);
  const word = w.base + w.suffix;
  return choiceQuestion(
    rng,
    `wp:smean:${word}`,
    { text: `What does "${word}" mean?`, visual: { type: 'word', parts: [w.base, w.suffix] } },
    SUFFIX_MEANING[w.suffix].gloss(w.base),
    SUFFIXES.filter((s) => s !== w.suffix).map((s) => SUFFIX_MEANING[s].gloss(w.base)),
    { text: `-${w.suffix} means "${SUFFIX_MEANING[w.suffix].means}", so ${word} means ${SUFFIX_MEANING[w.suffix].gloss(w.base)}.`, visual: { type: 'word', parts: [w.base, w.suffix] } },
  );
}

function affixBuild(rng: Rng, kind: 'prefix' | 'suffix'): Question {
  if (kind === 'prefix') {
    const w = rng.pick(PREFIX_WORDS);
    const gloss = PREFIX_MEANING[w.prefix].gloss(w.base);
    return choiceQuestion(
      rng,
      `wp:pbuild:${w.prefix}${w.base}`,
      { text: `Which word means "${gloss}"?` },
      w.prefix + w.base,
      PREFIXES.filter((p) => p !== w.prefix).map((p) => p + w.base),
      { text: `${w.prefix}- means "${PREFIX_MEANING[w.prefix].means}": ${w.prefix}${w.base} means ${gloss}.`, visual: { type: 'word', parts: [w.prefix, w.base] } },
    );
  }
  const w = rng.pick(SUFFIX_WORDS);
  const gloss = SUFFIX_MEANING[w.suffix].gloss(w.base);
  return choiceQuestion(
    rng,
    `wp:sbuild:${w.base}${w.suffix}`,
    { text: `Which word means "${gloss}"?` },
    w.base + w.suffix,
    SUFFIXES.filter((s) => s !== w.suffix).map((s) => w.base + s),
    { text: `-${w.suffix} means "${SUFFIX_MEANING[w.suffix].means}": ${w.base}${w.suffix} means ${gloss}.`, visual: { type: 'word', parts: [w.base, w.suffix] } },
  );
}

function affixSort(rng: Rng, kind: 'prefix' | 'suffix'): Question {
  if (kind === 'prefix') {
    const items = PREFIXES.flatMap((p) => rng.sample(PREFIX_WORDS.filter((w) => w.prefix === p), rng.int(1, 2)));
    const label = (p: Prefix) => `${p}- (${PREFIX_MEANING[p].means})`;
    return sortQuestion(
      rng,
      `wp:psort:${sortedKey(items.map((w) => w.prefix + w.base))}`,
      { text: 'Sort the words by what their prefix means.' },
      PREFIXES.map((p) => ({ label: label(p) })),
      items.map((w) => ({ label: w.prefix + w.base, bin: label(w.prefix) })),
      { text: items.map((w) => `${w.prefix}${w.base} means ${PREFIX_MEANING[w.prefix].gloss(w.base)}.`).join(' ') },
    );
  }
  const items = SUFFIXES.flatMap((s) => rng.sample(SUFFIX_WORDS.filter((w) => w.suffix === s), rng.int(1, 2)));
  const label = (s: Suffix) => `-${s} (${SUFFIX_MEANING[s].means})`;
  return sortQuestion(
    rng,
    `wp:ssort:${sortedKey(items.map((w) => w.base + w.suffix))}`,
    { text: 'Sort the words by their suffix.' },
    SUFFIXES.map((s) => ({ label: label(s) })),
    items.map((w) => ({ label: w.base + w.suffix, bin: label(w.suffix) })),
    { text: items.map((w) => `${w.base}${w.suffix} means ${SUFFIX_MEANING[w.suffix].gloss(w.base)}.`).join(' ') },
  );
}

// ---------- Syllables ----------

function syllableCount(rng: Rng): Question {
  const parts = rng.pick(SYLLABLE_WORDS).split('-');
  const word = parts.join('');
  const n = String(parts.length);
  return choiceQuestion(
    rng,
    `wp:sylcount:${word}`,
    { text: `How many syllables are in "${word}"?`, visual: { type: 'big', text: word }, speak: word },
    n,
    ['1', '2', '3', '4'].filter((x) => x !== n),
    { text: `${parts.join(' - ')}: ${parts.length} syllables. Each syllable has one vowel sound.`, visual: { type: 'word', parts } },
  );
}

function syllableSplit(rng: Rng): Question {
  const parts = rng.pick(SYLLABLE_WORDS).split('-');
  const word = parts.join('');
  const show = (ps: string[]) => ps.join(' | ');
  // Wrong splits move one break a letter left or right.
  const wrong: string[] = [];
  for (let b = 0; b < parts.length - 1; b++) {
    for (const d of [-1, 1]) {
      const ps = parts.slice();
      if (d < 0 && ps[b].length > 1) {
        ps[b + 1] = ps[b].slice(-1) + ps[b + 1];
        ps[b] = ps[b].slice(0, -1);
      } else if (d > 0 && ps[b + 1].length > 1) {
        ps[b] = ps[b] + ps[b + 1][0];
        ps[b + 1] = ps[b + 1].slice(1);
      } else continue;
      wrong.push(show(ps));
    }
  }
  return choiceQuestion(
    rng,
    `wp:split:${word}`,
    { text: `Where do the syllables break in "${word}"?`, speak: word },
    show(parts),
    rng.sample(unique(wrong), 2),
    { text: `${show(parts)}. Each syllable has one vowel sound.`, visual: { type: 'word', parts } },
  );
}

export const wordParts: Game = {
  id: 'word-parts',
  subject: 'reading',
  title: 'Word Parts',
  icon: '✂️',
  phonics: true,
  levels: [
    { grade: 1, name: 'Compound words (sun + flower)' },
    { grade: 1, name: 'More than one: -s and -es' },
    { grade: 2, name: 'Endings -ed and -ing' },
    { grade: 2, name: 'Comparing: -er and -est' },
    { grade: 2, name: "Contractions (don't, I'm)" },
    { grade: 3, name: 'Prefixes un-, re-, pre-' },
    { grade: 3, name: 'Suffixes -ful, -less, -ly' },
    { grade: 3, name: 'Syllables in long words' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [2, () => compoundBuild(rng)],
          [2, () => compoundSplit(rng)],
          [2, () => compoundMake(rng)],
        ]);
      case 1:
        return pickFormat(rng, [
          [3, () => pluralPick(rng)],
          [2, () => pluralSort(rng)],
          [2, () => oneOrMany(rng)],
        ]);
      case 2:
        return pickFormat(rng, [
          [2, () => edIng(rng, 'ed')],
          [2, () => edIng(rng, 'ing')],
          [2, () => baseWord(rng)],
        ]);
      case 3:
        return pickFormat(rng, [
          [3, () => compareCloze(rng)],
          [2, () => compareOrder(rng)],
          [2, () => compareSpell(rng)],
        ]);
      case 4:
        return pickFormat(rng, [
          [2, () => contractionMatch(rng)],
          [2, () => contractionMeaning(rng)],
          [2, () => contractionMake(rng)],
        ]);
      case 5:
      case 6: {
        const kind = level === 5 ? 'prefix' : 'suffix';
        return pickFormat(rng, [
          [3, () => affixMeaning(rng, kind)],
          [2, () => affixBuild(rng, kind)],
          [2, () => affixSort(rng, kind)],
        ]);
      }
      default:
        return pickFormat(rng, [
          [2, () => syllableCount(rng)],
          [2, () => syllableSplit(rng)],
        ]);
    }
  },
};
