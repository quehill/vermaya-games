import { choiceQuestion, nearNumbers, pickFormat, sortQuestion, unique, type ChoiceInfo } from '../engine/question';
import type { Choice, ChoiceQuestion, Game, Question, Rng, SequenceQuestion } from '../engine/types';
import { CATEGORY_NOTES, GROW_EMOJI, ODD_ONE_OUT_LEVELS, PATTERN_SETS, type Category } from '../content/logic';

// ---------- Picture patterns ----------

const SHAPE_UNITS = [['AB'], ['AAB', 'ABB'], ['ABC', 'AABB', 'AABC', 'ABCC']];

interface ShapePattern {
  unit: string;
  map: Record<string, string>;
  /** Pictures used by the pattern. */
  symbols: string[];
  /** A picture from the same set that is not in the pattern. */
  spare: string;
}

function makeShape(rng: Rng, level: number): ShapePattern {
  const unit = rng.pick(SHAPE_UNITS[level]);
  const letters = unique(unit.split(''));
  const picked = rng.sample(rng.pick(PATTERN_SETS), letters.length + 1);
  const map = Object.fromEntries(letters.map((l, i) => [l, picked[i]]));
  return { unit, map, symbols: picked.slice(0, letters.length), spare: picked[letters.length] };
}

const at = (p: ShapePattern, i: number) => p.map[p.unit[i % p.unit.length]];
const run = (p: ShapePattern, from: number, n: number) => Array.from({ length: n }, (_, i) => at(p, from + i));
const unitText = (p: ShapePattern) => p.unit.split('').map((l) => p.map[l]).join(' ');

function shapeExplain(p: ShapePattern, full: string[]) {
  return { text: `The pattern repeats: ${unitText(p)}, again and again.`, visual: { type: 'row' as const, items: full } };
}

function shapeNext(rng: Rng, p: ShapePattern): Question {
  const len = p.unit.length * 2 + rng.int(0, p.unit.length - 1);
  const seq = run(p, 0, len);
  const answer = at(p, len);
  return choiceQuestion(
    rng,
    `pt:next:${[...seq, answer].join('')}`,
    { text: 'What comes next?', visual: { type: 'row', items: [...seq, '❓'] } },
    answer,
    [...p.symbols, p.spare],
    shapeExplain(p, [...seq, answer]),
  );
}

function shapeMissing(rng: Rng, p: ShapePattern): Question {
  const len = p.unit.length * 2 + rng.int(1, p.unit.length);
  const seq = run(p, 0, len);
  const hole = rng.int(1, len - 2);
  return choiceQuestion(
    rng,
    `pt:missing:${seq.join('')}:${hole}`,
    { text: 'Which one is missing?', visual: { type: 'row', items: seq.map((s, i) => (i === hole ? '❓' : s)) } },
    seq[hole],
    [...p.symbols, p.spare],
    shapeExplain(p, seq),
  );
}

function shapeExtend(rng: Rng, p: ShapePattern, level: number): SequenceQuestion {
  const len = p.unit.length * 2;
  const n = level === 0 ? 2 : 3;
  const seq = run(p, 0, len);
  const answer = run(p, len, n);
  const tiles: Choice[] = rng
    .shuffle([...answer, p.spare, rng.pick(p.symbols)])
    .map((label, i) => ({ id: `t${i}`, label }));
  return {
    kind: 'sequence',
    key: `pt:extend:${seq.join('')}`,
    format: 'pt:extend',
    prompt: {
      text: `Make the train longer! Add the next ${n}.`,
      visual: { type: 'row', items: [...seq, ...Array<string>(n).fill('❓')] },
    },
    tiles,
    answer,
    explain: shapeExplain(p, [...seq, ...answer]),
  };
}

/** True when the row repeats with some block length (at least two full repeats). */
function isPeriodic(arr: string[]): boolean {
  for (let per = 1; per * 2 <= arr.length; per++) {
    if (arr.every((x, k) => k < per || x === arr[k - per])) return true;
  }
  return false;
}

/** The mistake must be the only single picture you could change to make a pattern again. */
function onlyFixAt(bad: string[], i: number, symbols: string[]): boolean {
  for (let j = 0; j < bad.length; j++) {
    if (j === i) continue;
    for (const s of symbols) {
      if (s === bad[j]) continue;
      const fixed = [...bad];
      fixed[j] = s;
      if (isPeriodic(fixed)) return false;
    }
  }
  return true;
}

const SPOT = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];

/** The pattern's own items as choices, shown together as one tappable row (layout: 'row'). */
function positionChoices(items: string[], picture: boolean): Choice[] {
  return items.map((s, k) =>
    picture
      ? { id: `c${k}`, label: String(k + 1), visual: { type: 'row', items: [s] } }
      : { id: `c${k}`, label: s },
  );
}

function shapeOops(rng: Rng, p: ShapePattern): Question {
  const reps = p.unit.length <= 2 ? 3 : 2;
  const seq = run(p, 0, p.unit.length * reps);
  let bad = seq;
  let i = 0;
  for (let tries = 0; tries < 40; tries++) {
    i = rng.int(p.unit.length, seq.length - 1);
    const pool = tries < 20 ? p.symbols.filter((s) => s !== seq[i]) : [p.spare];
    bad = [...seq];
    bad[i] = rng.pick(pool);
    if (onlyFixAt(bad, i, [...p.symbols, p.spare])) break;
  }
  const choices = positionChoices(bad, true);
  const q: ChoiceQuestion = {
    kind: 'choice',
    key: `pt:oops:${bad.join('')}`,
    format: 'pt:oops',
    prompt: { text: 'Find the mistake! Tap the one that breaks the pattern.' },
    choices,
    answer: choices[i].id,
    layout: 'row',
    explain: {
      text: `The ${SPOT[i]} one should be ${seq[i]}. The pattern is ${unitText(p)}, again and again.`,
      visual: { type: 'row', items: seq },
    },
  };
  return q;
}

function shapeLevel(rng: Rng, level: number): Question {
  const p = makeShape(rng, level);
  return pickFormat<Question>(rng, [
    [3, () => shapeNext(rng, p)],
    [2, () => shapeMissing(rng, p)],
    [2, () => shapeExtend(rng, p, level)],
    [level === 0 ? 1 : 2, () => shapeOops(rng, p)],
  ]);
}

// ---------- Number patterns ----------

type Rule = number | 'double' | 'half';

const RULES: Record<number, Rule[]> = {
  3: [1, 2, 5, 10],
  4: [3, 4, 25, -2, -5, -10, 'double'],
  5: [2, 3, 4, 5, 10, 'double'],
  6: [6, 7, 8, 9, 25, 50, 100, -3, -4, -25, -100, 'double', 'half'],
};

const apply = (rule: Rule, x: number) => (rule === 'double' ? x * 2 : rule === 'half' ? x / 2 : x + rule);

function startFor(rng: Rng, rule: Rule): number {
  if (rule === 'double') return rng.int(1, 6);
  if (rule === 'half') return 16 * rng.int(1, 6);
  if (rule < 0) return -rule * rng.int(5, 10);
  if (rule >= 6 && rule <= 9) return rule * rng.int(0, 5);
  return rule >= 5 ? rule * rng.int(0, 4) : rng.int(0, 10);
}

function terms(rng: Rng, rule: Rule, n = 5): number[] {
  const seq = [startFor(rng, rule)];
  while (seq.length < n) seq.push(apply(rule, seq[seq.length - 1]));
  return seq;
}

function ruleLabel(rule: Rule): string {
  if (rule === 'double' || rule === 'half') return rule;
  return rule > 0 ? `+${rule}` : `−${-rule}`;
}

function ruleSay(rule: Rule): string {
  if (rule === 'double') return 'double';
  if (rule === 'half') return 'cut in half';
  return rule > 0 ? `add ${rule}` : `take away ${-rule}`;
}

function ruleText(rule: Rule): string {
  if (rule === 'double') return 'doubles (the number is added to itself)';
  if (rule === 'half') return 'is cut in half';
  return rule > 0 ? `goes up by ${rule}` : `goes down by ${-rule}`;
}

const ruleStep = (rule: Rule) => (typeof rule === 'number' ? Math.abs(rule) : 1);
const fits = (rule: Rule, seq: number[]) => seq.every((x, k) => k === 0 || apply(rule, seq[k - 1]) === x);

function numberExplain(rule: Rule, seq: number[]) {
  return {
    text: `Each time it ${ruleText(rule)}. The rule is ${ruleLabel(rule)}.`,
    visual: { type: 'row' as const, items: seq.map(String) },
  };
}

function spreadFor(rule: Rule): number[] {
  const step = ruleStep(rule);
  return [step === 1 ? 2 : step, 1, step * 2];
}

function numNext(rng: Rng, rule: Rule): Question {
  const seq = terms(rng, rule);
  const shown = seq.slice(0, 4);
  return choiceQuestion(
    rng,
    `pn:next:${shown.join(',')}`,
    { text: 'What number comes next?', visual: { type: 'row', items: [...shown.map(String), '❓'] } },
    String(seq[4]),
    nearNumbers(rng, seq[4], 3, spreadFor(rule)),
    numberExplain(rule, seq),
  );
}

function numMissing(rng: Rng, rule: Rule): Question {
  const seq = terms(rng, rule);
  const hole = rng.int(1, 3);
  return choiceQuestion(
    rng,
    `pn:missing:${seq.join(',')}:${hole}`,
    {
      text: 'What number is missing?',
      visual: { type: 'row', items: seq.map((x, i) => (i === hole ? '❓' : String(x))) },
    },
    String(seq[hole]),
    nearNumbers(rng, seq[hole], 3, spreadFor(rule)),
    numberExplain(rule, seq),
  );
}

function numRule(rng: Rng, rule: Rule, level: number): Question {
  const seq = terms(rng, rule, 4);
  const near: Rule[] = typeof rule === 'number' ? [-rule, rule + Math.sign(rule), rule * 2] : [seq[1] - seq[0]];
  const pool = unique([...near, ...RULES[level], 1, 2, 10, -1, -2, 'double' as Rule]).filter(
    (r) => r !== 0 && r !== rule && !fits(r, seq),
  );
  const distractors = rng.sample(pool, Math.min(3, pool.length));
  const info: Record<string, ChoiceInfo> = Object.fromEntries(
    [rule, ...distractors].map((r) => [ruleLabel(r), { say: ruleSay(r) }]),
  );
  return choiceQuestion(
    rng,
    `pn:rule:${seq.join(',')}`,
    { text: 'What is the rule?', visual: { type: 'row', items: seq.map(String) } },
    ruleLabel(rule),
    distractors.map(ruleLabel),
    numberExplain(rule, seq),
    info,
  );
}

/** Could changing only position j turn the row into a +/− or double/half pattern? */
function fixableAt(bad: number[], j: number): boolean {
  const idx = bad.map((_, k) => k).filter((k) => k !== j);
  const [a, b] = idx;
  const d = (bad[b] - bad[a]) / (b - a);
  if (Number.isInteger(d) && idx.every((k) => bad[k] === bad[a] + (k - a) * d)) return true;
  return [2, 0.5].some((q) => bad[a] !== 0 && idx.every((k) => bad[k] === bad[a] * q ** (k - a)));
}

function numOops(rng: Rng, rule: Rule): Question {
  const seq = terms(rng, rule);
  const step = ruleStep(rule);
  let bad = seq;
  let i = 1;
  let ok = false;
  for (let tries = 0; tries < 40 && !ok; tries++) {
    i = rng.int(1, 4);
    const delta = rng.pick(step > 2 ? [1, 2, Math.ceil(step / 2)] : [1, 3]) * rng.pick([-1, 1]);
    const wrong = seq[i] + delta;
    if (wrong < 0 || seq.includes(wrong)) continue;
    bad = [...seq];
    bad[i] = wrong;
    ok = bad.every((_, j) => j === i || !fixableAt(bad, j));
  }
  if (bad === seq) {
    i = 4;
    bad = [...seq];
    bad[4] = seq[4] + (seq[4] > seq[3] ? 1 : -1);
  }
  const choices = positionChoices(bad.map(String), false);
  return {
    kind: 'choice',
    key: `pn:oops:${bad.join(',')}`,
    format: 'pn:oops',
    prompt: { text: 'Oops! Tap the number that does not fit the pattern.' },
    choices,
    answer: choices[i].id,
    layout: 'row',
    explain: {
      text: `It should be ${seq[i]}, not ${bad[i]}. Each time it ${ruleText(rule)}.`,
      visual: { type: 'row', items: seq.map(String) },
    },
  };
}

function numberLevel(rng: Rng, level: number): Question {
  const rule = rng.pick(RULES[level]);
  return pickFormat<Question>(rng, [
    [level === 3 ? 3 : 2, () => numNext(rng, rule)],
    [2, () => numMissing(rng, rule)],
    [level === 3 ? 2 : 3, () => numRule(rng, rule, level)],
    [level === 3 ? 1 : 2, () => numOops(rng, rule)],
  ]);
}

// ---------- Growing patterns ----------

function growParts(rng: Rng) {
  const emoji = rng.pick(GROW_EMOJI);
  const start = rng.int(1, 3);
  const add = rng.int(1, 2);
  const counts = [0, 1, 2, 3].map((k) => start + k * add);
  const explain = {
    text: `Each step gets ${add} more ${emoji}: ${counts.join(', ')}.`,
    visual: { type: 'groups' as const, groups: counts.map((count) => ({ emoji, count })) },
  };
  return { emoji, start, add, counts, explain };
}

function growCount(rng: Rng): Question {
  const { emoji, start, add, counts, explain } = growParts(rng);
  return choiceQuestion(
    rng,
    `pg:count:${emoji}:${start}:${add}`,
    {
      text: 'The pattern grows! How many in the next step?',
      visual: { type: 'groups', groups: counts.slice(0, 3).map((count) => ({ emoji, count })) },
    },
    String(counts[3]),
    nearNumbers(rng, counts[3], 3, [1, 2], 1),
    explain,
  );
}

function growPick(rng: Rng): Question {
  const { emoji, start, add, counts, explain } = growParts(rng);
  const options = unique([counts[3], counts[2], counts[3] + 1, counts[3] - 1]).filter((n) => n > 0).slice(0, 3);
  const info = Object.fromEntries(
    options.map((n) => [String(n), { visual: { type: 'groups' as const, groups: [{ emoji, count: n }] } }]),
  );
  return choiceQuestion(
    rng,
    `pg:pick:${emoji}:${start}:${add}`,
    {
      text: 'Which one comes next?',
      visual: { type: 'groups', groups: counts.slice(0, 3).map((count) => ({ emoji, count })) },
    },
    String(counts[3]),
    options.map(String),
    explain,
    info,
  );
}

function growSteps(rng: Rng): Question {
  const first = rng.int(1, 2);
  const seq = [rng.int(0, 10)];
  for (let k = 0; k < 4; k++) seq.push(seq[k] + first + k);
  const jumps = seq.slice(1).map((x, k) => x - seq[k]);
  return choiceQuestion(
    rng,
    `pg:steps:${seq.join(',')}`,
    { text: 'The jumps get bigger! What comes next?', visual: { type: 'row', items: [...seq.slice(0, 4).map(String), '❓'] } },
    String(seq[4]),
    nearNumbers(rng, seq[4], 3, [1, 2, 3]),
    {
      text: `The jumps are ${jumps.map((j) => `+${j}`).join(', ')}. Each jump is 1 bigger than the last.`,
      visual: { type: 'row', items: seq.map(String) },
    },
  );
}

function growingLevel(rng: Rng): Question {
  return pickFormat<Question>(rng, [
    [3, () => growCount(rng)],
    [2, () => growPick(rng)],
    [2, () => growSteps(rng)],
    [1, () => numRule(rng, rng.pick(RULES[5]), 5)],
  ]);
}

export const patternTrain: Game = {
  id: 'pattern-train',
  subject: 'logic',
  title: 'Pattern Train',
  icon: '🚂',
  levels: [
    { grade: 0, name: 'AB patterns' },
    { grade: 0, name: 'AAB and ABB patterns' },
    { grade: 1, name: 'ABC and AABB patterns' },
    { grade: 1, name: 'Counting by 1, 2, 5, 10' },
    { grade: 2, name: 'Tricky number patterns' },
    { grade: 2, name: 'Growing patterns' },
    { grade: 3, name: 'Pattern rule detective' },
  ],
  generate(level, rng) {
    if (level <= 2) return shapeLevel(rng, level);
    if (level === 5) return growingLevel(rng);
    return numberLevel(rng, level);
  },
};

// ---------- Odd one out ----------

function catLabel(c: Category): string {
  return c.icon ?? c.label;
}

function catInfo(c: Category): ChoiceInfo {
  return c.icon ? { small: c.label, say: c.label } : { say: c.label };
}

function notesFor(items: string[]): string {
  return items
    .map((i) => CATEGORY_NOTES[i])
    .filter(Boolean)
    .join(' ');
}

const sorted = (items: string[]) => [...items].sort().join('');

function oddPick(rng: Rng, cats: Category[]): Question {
  const [same, other] = rng.sample(cats, 2);
  const group = rng.sample(same.items, 3);
  const odd = rng.pick(other.items);
  return choiceQuestion(
    rng,
    `oo:odd:${sorted(group)}:${odd}`,
    { text: 'Which one does not belong?' },
    odd,
    group,
    {
      text: `${group.join(' ')} are all ${same.label}. ${odd} goes with ${other.label}. ${notesFor([...group, odd])}`.trim(),
      visual: { type: 'row', items: [...group, '≠', odd] },
    },
  );
}

function belongPick(rng: Rng, cats: Category[]): Question {
  const [same, ...others] = rng.sample(cats, 3);
  const [answer, ...group] = rng.sample(same.items, 4);
  const distractors = others.map((c) => rng.pick(c.items));
  return choiceQuestion(
    rng,
    `oo:belong:${sorted(group)}:${answer}`,
    { text: 'Which one goes with these?', visual: { type: 'row', items: group } },
    answer,
    distractors,
    {
      text: `${group.join(' ')} ${answer} are all ${same.label}. ${notesFor([answer])}`.trim(),
      visual: { type: 'row', items: [...group, answer] },
    },
  );
}

function groupSort(rng: Rng, cats: Category[], level: number): Question {
  const chosen = rng.sample(cats, 2);
  const parts = chosen.map((c) => ({ c, items: rng.sample(c.items, rng.int(2, 3)) }));
  const all = parts.flatMap((p) => p.items);
  return sortQuestion(
    rng,
    `oo:sort:${sorted(all)}`,
    { text: level === 0 ? 'Sort them by color.' : 'Sort them into groups.' },
    chosen.map((c) => ({ label: catLabel(c), info: catInfo(c) })),
    parts.flatMap((p) => p.items.map((label) => ({ label, bin: catLabel(p.c) }))),
    {
      text: parts.map((p) => `${p.c.label}: ${p.items.join(' ')}`).join('. ') + '.',
      visual: { type: 'row', items: [...parts[0].items, '|', ...parts[1].items] },
    },
  );
}

function whyPick(rng: Rng, cats: Category[]): Question {
  const [same, ...others] = rng.sample(cats, 3);
  const group = rng.sample(same.items, 3);
  const info = Object.fromEntries([same, ...others].map((c) => [catLabel(c), catInfo(c)]));
  return choiceQuestion(
    rng,
    `oo:why:${sorted(group)}`,
    { text: 'Why do these go together?', visual: { type: 'row', items: group } },
    catLabel(same),
    others.map(catLabel),
    { text: `${group.join(' ')} are all ${same.label}. ${notesFor(group)}`.trim(), visual: { type: 'row', items: group } },
    info,
  );
}

export const oddOneOut: Game = {
  id: 'odd-one-out',
  subject: 'logic',
  title: 'Odd One Out',
  icon: '🧩',
  levels: [
    { grade: 0, name: 'Colors' },
    { grade: 0, name: 'Kinds of things' },
    { grade: 1, name: 'What things do' },
    { grade: 2, name: 'Animal groups' },
  ],
  generate(level, rng) {
    const cats = ODD_ONE_OUT_LEVELS[level];
    return pickFormat<Question>(rng, [
      [3, () => oddPick(rng, cats)],
      [2, () => belongPick(rng, cats)],
      [2, () => groupSort(rng, cats, level)],
      [2, () => whyPick(rng, cats)],
    ]);
  },
};
