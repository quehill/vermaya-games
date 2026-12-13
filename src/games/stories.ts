import { choiceQuestion, pickFormat } from '../engine/question';
import type { Game, Question, Rng, SequenceQuestion } from '../engine/types';
import { READ_SENTENCES, READ_STORIES, type ReadStory } from '../content/stories';
import { wordsByPattern, type PicWord } from '../content/words';

// ---------- Kindergarten: decodable sentences from templates ----------

const TEMPLATES = ['I see a {w}.', 'Look at the {w}.', 'Here is a {w}.', 'This is my {w}.', 'I like the {w}.'];
const NOUNS = wordsByPattern('cvc').filter((pw) => !['ten', 'six'].includes(pw.word));
const fill = (t: number, word: string) => TEMPLATES[t].replace('{w}', word);

/** Nouns spelled most like `pw` (cat → hat, cot), so children must read every letter. */
function lookAlikes(rng: Rng, pw: PicWord, n: number): PicWord[] {
  const score = (o: PicWord) => [...o.word].filter((c, i) => pw.word[i] === c).length + rng.next() * 1.5;
  return NOUNS.filter((o) => o !== pw)
    .sort((a, b) => score(b) - score(a))
    .slice(0, n);
}

function sentenceExplain(text: string, emoji: string) {
  return { text, visual: { type: 'story' as const, lines: [text], emoji } };
}

function templateToPic(rng: Rng): Question {
  const t = rng.int(0, TEMPLATES.length - 1);
  const pw = rng.pick(NOUNS);
  const text = fill(t, pw.word);
  return choiceQuestion(
    rng,
    `rm:s2p:${t}-${pw.word}`,
    { text: 'Read the sentence. Which picture matches?', visual: { type: 'story', lines: [text] } },
    pw.emoji,
    lookAlikes(rng, pw, 2).map((o) => o.emoji),
    sentenceExplain(text, pw.emoji),
  );
}

function picToTemplate(rng: Rng): Question {
  const t = rng.int(0, TEMPLATES.length - 1);
  const pw = rng.pick(NOUNS);
  const text = fill(t, pw.word);
  return choiceQuestion(
    rng,
    `rm:p2s:${t}-${pw.word}`,
    { text: 'Which sentence matches the picture?', visual: { type: 'big', text: pw.emoji } },
    text,
    lookAlikes(rng, pw, 2).map((o) => fill(t, o.word)),
    sentenceExplain(text, pw.emoji),
  );
}

function templateCloze(rng: Rng): Question {
  const t = rng.int(0, TEMPLATES.length - 1);
  const pw = rng.pick(NOUNS);
  const blank = fill(t, '___');
  return choiceQuestion(
    rng,
    `rm:cloze:${t}-${pw.word}`,
    { text: 'Which word finishes the sentence?', say: `Which word finishes the sentence? ${fill(t, 'blank')}`, visual: { type: 'story', lines: [blank], emoji: pw.emoji } },
    pw.word,
    lookAlikes(rng, pw, 2).map((o) => o.word),
    sentenceExplain(fill(t, pw.word), pw.emoji),
  );
}

function orderWords(rng: Rng, key: string, text: string, emoji: string): Question {
  const words = text.split(' ');
  return {
    kind: 'sequence',
    key,
    format: 'rm:order',
    prompt: { text: 'Put the words in order to make a sentence.', visual: { type: 'big', text: emoji } },
    tiles: rng.shuffle(words).map((label, i) => ({ id: `t${i}`, label })),
    answer: words,
    explain: { text: `${text} A sentence starts with a capital letter and ends with a period.`, visual: { type: 'story', lines: [text], emoji } },
  } satisfies SequenceQuestion;
}

// ---------- Grade 1: picture sentences ----------

/** Other sentences/pictures that can't be confused with this one (their word isn't in this sentence). */
const unrelated = (i: number) => {
  const s = READ_SENTENCES[i];
  const stem = (w: string) => w.slice(0, Math.max(3, w.length - 1));
  return READ_SENTENCES.filter((o, k) => k !== i && !s.text.toLowerCase().includes(stem(o.word)) && !o.text.toLowerCase().includes(stem(s.word)));
};

function sentenceToPic(rng: Rng): Question {
  const i = rng.int(0, READ_SENTENCES.length - 1);
  const s = READ_SENTENCES[i];
  return choiceQuestion(
    rng,
    `rm:s2p:${s.word}`,
    { text: 'Read the sentence. Which picture matches?', visual: { type: 'story', lines: [s.text] } },
    s.emoji,
    rng.sample(unrelated(i), 2).map((o) => o.emoji),
    sentenceExplain(s.text, s.emoji),
  );
}

function picToSentence(rng: Rng): Question {
  const i = rng.int(0, READ_SENTENCES.length - 1);
  const s = READ_SENTENCES[i];
  return choiceQuestion(
    rng,
    `rm:p2s:${s.word}`,
    { text: 'Which sentence matches the picture?', visual: { type: 'big', text: s.emoji } },
    s.text,
    rng.sample(unrelated(i), 2).map((o) => o.text),
    sentenceExplain(s.text, s.emoji),
  );
}

const SHORT_SENTENCES = READ_SENTENCES.filter((s) => s.text.split(' ').length <= 6);

// ---------- Stories ----------

const storiesFor = (grade: number) => READ_STORIES.filter((s) => s.grade === grade);

function storyQuestion(rng: Rng, grade: number): Question {
  const story = rng.pick(storiesFor(grade));
  const qi = rng.int(0, story.qs.length - 1);
  const q = story.qs[qi];
  return choiceQuestion(
    rng,
    `rm:story:${story.title}-${qi}`,
    { text: q.q, visual: { type: 'story', lines: story.lines, emoji: story.emoji } },
    q.a,
    q.wrong,
    { text: `${q.q} ${q.a[0].toUpperCase()}${q.a.slice(1)}.`, visual: { type: 'story', lines: story.lines, emoji: story.emoji } },
  );
}

function storyOrder(rng: Rng, grade: number): Question {
  const story = rng.pick(storiesFor(grade).filter((s) => s.ordered));
  const n = Math.min(story.lines.length, grade === 1 ? 4 : rng.pick([3, 4]));
  const start = rng.int(0, story.lines.length - n);
  const lines = story.lines.slice(start, start + n);
  return {
    kind: 'sequence',
    key: `rm:sequence:${story.title}-${start}-${n}`,
    format: 'rm:sequence',
    prompt: { text: `"${story.title}": put the sentences in story order.`, visual: { type: 'big', text: story.emoji, caption: story.title } },
    tiles: rng.shuffle(lines).map((label, i) => ({ id: `t${i}`, label })),
    answer: lines,
    explain: { text: 'Think about what happened first, next and last.', visual: { type: 'story', lines, emoji: story.emoji } },
  } satisfies SequenceQuestion;
}

function storyTitle(rng: Rng, grade: number): Question {
  const pool = storiesFor(grade);
  const story: ReadStory = rng.pick(pool);
  return choiceQuestion(
    rng,
    `rm:title:${story.title}`,
    { text: 'What is the best title for this story?', visual: { type: 'story', lines: story.lines } },
    story.title,
    rng.sample(
      pool.filter((s) => s !== story),
      2,
    ).map((s) => s.title),
    { text: `"${story.title}" tells what the whole story is about.`, visual: { type: 'big', text: story.emoji, caption: story.title } },
  );
}

export const readAndMatch: Game = {
  id: 'read-and-match',
  subject: 'reading',
  title: 'Read & Match',
  icon: '📚',
  levels: [
    { grade: 0, name: 'Read a sentence (I see a cat.)' },
    { grade: 1, name: 'Picture sentences' },
    { grade: 1, name: 'Short stories' },
    { grade: 2, name: 'Stories: who, what, why' },
    { grade: 3, name: 'Longer stories' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [3, () => templateToPic(rng)],
          [2, () => picToTemplate(rng)],
          [2, () => templateCloze(rng)],
          [
            2,
            () => {
              const t = rng.int(0, TEMPLATES.length - 1);
              const pw = rng.pick(NOUNS);
              return orderWords(rng, `rm:order:${t}-${pw.word}`, fill(t, pw.word), pw.emoji);
            },
          ],
        ]);
      case 1:
        return pickFormat(rng, [
          [3, () => sentenceToPic(rng)],
          [2, () => picToSentence(rng)],
          [
            2,
            () => {
              const s = rng.pick(SHORT_SENTENCES);
              return orderWords(rng, `rm:order:${s.word}`, s.text, s.emoji);
            },
          ],
          [1, () => storyQuestion(rng, 1)],
        ]);
      case 2:
        return pickFormat(rng, [
          [3, () => storyQuestion(rng, 1)],
          [2, () => storyOrder(rng, 1)],
          [1, () => sentenceToPic(rng)],
        ]);
      default: {
        const grade = level === 3 ? 2 : 3;
        return pickFormat(rng, [
          [4, () => storyQuestion(rng, grade)],
          [2, () => storyOrder(rng, grade)],
          [1, () => storyTitle(rng, grade)],
        ]);
      }
    }
  },
};
