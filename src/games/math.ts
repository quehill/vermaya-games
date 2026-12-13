import { buildQuestion, choiceQuestion, nearNumbers, pickFormat } from '../engine/question';
import type { ChoiceQuestion, Explain, Game, NumberLineVisual, Question, Rng, Visual } from '../engine/types';
import { NAMES, THINGS, countUp, distinctInts, things, type Thing } from '../content/mathKit';

// ───────────────────────── Quick Count (K.CC.4-5, K.OA.3-5, 1.OA.6) ─────────────────────────

function qcHowMany(rng: Rng, level: number): Question {
  const n = level === 0 ? rng.int(1, 5) : level === 1 ? rng.int(1, 10) : rng.int(11, 20);
  const visual: Visual = level === 0 ? { type: 'dots', count: n } : { type: 'tenframes', count: n };
  const explain =
    n > 10
      ? `One full ten-frame is 10. 10 and ${n - 10} more makes ${n}.`
      : n > 5 && level > 0
        ? `5 on top and ${n - 5} more makes ${n}.`
        : `Count them: ${countUp(1, n)}.`;
  const format = level === 0 ? 'dots' : 'frame';
  return choiceQuestion(rng, `qc:${format}:${n}`, { text: 'How many?', visual }, String(n), nearNumbers(rng, n, level === 2 ? 3 : 2, [1, 2], 1), {
    text: explain,
    visual,
  });
}

function qcTap(rng: Rng, min: number, max: number): Question {
  const t = rng.pick(THINGS);
  const n = rng.int(min, max);
  return choiceQuestion(
    rng,
    `qc:tap:${t.e}${n}`,
    { text: `Tap each ${t.one} to count. How many?`, visual: { type: 'objects', emoji: t.e, count: n, tappable: true } },
    String(n),
    nearNumbers(rng, n, max > 10 ? 3 : 2, [1, 2], 1),
    {
      text: `Touch each ${t.one} once as you count: ${countUp(1, n)}. The last number you say tells how many: ${n}.`,
      visual: { type: 'objects', emoji: t.e, count: n },
    },
  );
}

/** "Which has more / fewer?" with picture choices (groups of objects, dice dots, or ten-frames for teens). */
function qcCompare(rng: Rng, level: number, dice = false): Question {
  const more = rng.next() < 0.5;
  const n = level === 0 ? 2 : 3;
  const [min, max] = level === 0 ? [1, 6] : level === 1 ? [1, 10] : [11, 20];
  const counts = distinctInts(rng, n, min, max);
  const t = rng.pick(THINGS);
  const answer = more ? Math.max(...counts) : Math.min(...counts);
  const word = n === 2 ? (more ? 'more' : 'fewer') : more ? 'the most' : 'the fewest';
  const pic = (c: number): Visual =>
    level === 2 ? { type: 'tenframes', count: c } : dice ? { type: 'dots', count: c } : { type: 'groups', groups: [{ emoji: t.e, count: c }] };
  const info = Object.fromEntries(counts.map((c) => [String(c), { visual: pic(c) }]));
  const sorted = [...counts].sort((a, b) => a - b);
  return choiceQuestion(
    rng,
    `qc:${more ? 'more' : 'fewer'}:${level === 2 ? '' : dice ? 'dice' : t.e}${sorted.join('-')}`,
    { text: `Which has ${word}?` },
    String(answer),
    counts.filter((c) => c !== answer).map(String),
    {
      text: `Count each one: ${counts.join(', ')}. ${answer} is ${more ? 'more' : 'fewer'} than ${counts.filter((c) => c !== answer).join(' and ')}.`,
      visual: level === 2 ? { type: 'tenframes', count: answer } : dice ? pic(answer) : { type: 'groups', groups: sorted.map((c) => ({ emoji: t.e, count: c })) },
    },
    info,
  );
}

/** Dice patterns to 10: one die up to 6, then 5 on one die and the rest on the other. */
function qcDice(rng: Rng): Question {
  const n = rng.int(3, 10);
  const visual: Visual = { type: 'dots', count: n };
  return choiceQuestion(
    rng,
    `qc:dice:${n}`,
    { text: 'How many dots?', visual },
    String(n),
    nearNumbers(rng, n, 2, [1, 2], 1, 10),
    {
      text: n > 6 ? `One die shows 5. The other shows ${n - 5}. 5 and ${n - 5} more makes ${n}.` : `This is the ${n} on a die. Count them: ${countUp(1, n)}.`,
      visual,
    },
  );
}

function qcMake(rng: Rng, level: number): Question {
  const n = level === 0 ? rng.int(1, 5) : level === 1 ? rng.int(3, 10) : rng.int(11, 20);
  const teen = n > 10;
  const units = teen
    ? [
        { value: 10, label: '10' },
        { value: 1, label: '●' },
      ]
    : [{ value: 1, label: '●' }];
  return buildQuestion(
    `qc:make:${n}`,
    { text: `Make ${n}`, say: `Put ${n} ${n === 1 ? 'dot' : 'dots'} in the ten-frame.` },
    'frame',
    units,
    n,
    {
      text: teen
        ? `${n} is 10 and ${n - 10} more: fill one ten-frame, then add ${n - 10} more dots.`
        : n > 5
          ? `Fill the top row with 5, then add ${n - 5} more: ${countUp(1, n)}.`
          : `Add one dot at a time: ${countUp(1, n)}.`,
      visual: { type: 'tenframes', count: n },
    },
    teen ? 20 : 10,
  );
}

function qcToTen(rng: Rng): Question {
  const n = rng.int(1, 9);
  return choiceQuestion(
    rng,
    `qc:to10:${n}`,
    { text: 'How many more to make 10?', visual: { type: 'tenframes', count: n } },
    String(10 - n),
    nearNumbers(rng, 10 - n, 2, [1, 2], 0, 10),
    { text: `Count the empty boxes. ${n} and ${10 - n} make 10.`, visual: { type: 'addframe', a: n, b: 10 - n, op: '+' } },
  );
}

function qcTeen(rng: Rng): Question {
  const n = rng.int(11, 19);
  const ones = n - 10;
  return choiceQuestion(
    rng,
    `qc:teen:${n}`,
    { text: `10 and how many more make ${n}?`, visual: { type: 'bond', whole: n, parts: [10, '?'] } },
    String(ones),
    nearNumbers(rng, ones, 3, [1, 2, 10], 0),
    { text: `${n} is one full ten and ${ones} more. 10 + ${ones} = ${n}.`, visual: { type: 'addframe', a: 10, b: ones, op: '+' } },
  );
}

export const quickCount: Game = {
  id: 'quick-count',
  subject: 'math',
  title: 'Quick Count',
  icon: '🎲',
  levels: [
    { grade: 0, name: 'Dots 1–5' },
    { grade: 0, name: 'Ten-frame 1–10' },
    { grade: 1, name: 'Two ten-frames 11–20' },
  ],
  generate(level, rng) {
    if (level === 0) {
      return pickFormat(rng, [
        [3, () => qcHowMany(rng, 0)],
        [3, () => qcTap(rng, 1, 6)],
        [2, () => qcCompare(rng, 0, rng.next() < 0.4)],
        [2, () => qcMake(rng, 0)],
      ]);
    }
    if (level === 1) {
      return pickFormat(rng, [
        [3, () => qcHowMany(rng, 1)],
        [2, () => qcDice(rng)],
        [2, () => qcTap(rng, 4, 10)],
        [2, () => qcCompare(rng, 1, rng.next() < 0.4)],
        [2, () => qcMake(rng, 1)],
        [2, () => qcToTen(rng)],
      ]);
    }
    return pickFormat(rng, [
      [3, () => qcHowMany(rng, 2)],
      [1, () => qcTap(rng, 10, 15)],
      [2, () => qcCompare(rng, 2)],
      [2, () => qcMake(rng, 2)],
      [2, () => qcTeen(rng)],
    ]);
  },
};

// ───────────────────────── Number Line (K.CC, 1.NBT.5, 2.MD.6, 2.NBT.8) ─────────────────────────

interface NlLevel {
  min: number;
  max: number;
  step: number;
  minorStep?: number;
  labels: number[];
  unit: number;
  choices: number;
  jumps: number[];
  count: number;
}

const NL_LEVELS: NlLevel[] = [
  { min: 0, max: 10, step: 1, labels: [0, 5, 10], unit: 1, choices: 3, jumps: [1, -1, 2, -2], count: 1 },
  { min: 0, max: 20, step: 1, labels: [0, 10, 20], unit: 1, choices: 4, jumps: [1, -1, 10, -10], count: 1 },
  { min: 0, max: 100, step: 10, labels: [0, 50, 100], unit: 10, choices: 4, jumps: [10, -10, 20, -20], count: 10 },
  // Small ticks at every 5, so fives sit on a tick.
  { min: 0, max: 100, step: 10, minorStep: 5, labels: [0, 50, 100], unit: 5, choices: 4, jumps: [5, -5, 10, -10], count: 5 },
  { min: 0, max: 1000, step: 100, minorStep: 50, labels: [0, 500, 1000], unit: 50, choices: 4, jumps: [100, -100, 50, -50], count: 100 },
];

const signed = (d: number) => (d > 0 ? `+${d}` : `−${-d}`);

/** Hops from one number to another: one per unit when there are only a few, else a single big hop. */
export function hops(from: number, to: number, unit: number, most = 5): { from: number; to: number; label: string }[] {
  const n = Math.abs(to - from) / unit;
  if (n === 0) return [];
  if (n > most || !Number.isInteger(n)) return [{ from, to, label: signed(to - from) }];
  const dir = Math.sign(to - from) * unit;
  return Array.from({ length: n }, (_, i) => ({ from: from + dir * i, to: from + dir * (i + 1), label: signed(dir) }));
}

function nlMark(rng: Rng, c: NlLevel): number {
  const steps = (c.max - c.min) / c.unit;
  let mark = c.min + c.unit * rng.int(1, steps - 1);
  if (c.labels.includes(mark)) mark += c.unit;
  return mark;
}

function nlLine(c: NlLevel, mark: number | undefined, extraLabels: number[] = [], extra: Partial<NumberLineVisual> = {}): NumberLineVisual {
  const v: NumberLineVisual = { type: 'numberline', min: c.min, max: c.max, step: c.step, labels: [...new Set([...c.labels, ...extraLabels])] };
  if (c.minorStep) v.minorStep = c.minorStep;
  if (mark !== undefined) v.mark = mark;
  return { ...v, ...extra };
}

const nearestLabel = (c: NlLevel, mark: number) => c.labels.reduce((best, l) => (Math.abs(l - mark) < Math.abs(best - mark) ? l : best), c.labels[0]);

/** Worked step: count jumps from the nearest labelled number, drawn as hops on the line. */
function nlCountFrom(c: NlLevel, mark: number): Explain {
  const near = nearestLabel(c, mark);
  const jumps = Math.abs(mark - near) / c.unit;
  const what = c.unit === 1 ? `${jumps} ${jumps === 1 ? 'jump' : 'jumps'}` : `${jumps} ${jumps === 1 ? 'jump' : 'jumps'} of ${c.unit}`;
  return {
    text: `Start at ${near} and count ${what} ${mark > near ? 'forward' : 'back'}. That is ${mark}.`,
    visual: nlLine(c, mark, [mark], { points: [near], jumps: hops(near, mark, c.unit) }),
  };
}

function nlRead(rng: Rng, level: number, c: NlLevel): Question {
  const mark = nlMark(rng, c);
  const spread = [c.unit, c.unit * 2, c.unit * 3, c.unit * 4];
  return choiceQuestion(
    rng,
    `nl:read:${level}:${mark}`,
    { text: 'What number is the arrow on?', visual: nlLine(c, mark) },
    String(mark),
    nearNumbers(rng, mark, c.choices - 1, spread, c.min, c.max),
    nlCountFrom(c, mark),
  );
}

/** Picture choices: compact number lines, one per row so each is big enough to read. */
function nlWhere(rng: Rng, level: number, c: NlLevel): Question {
  const mark = nlMark(rng, c);
  const others = nearNumbers(rng, mark, 2, [c.unit * 2, c.unit * 3, c.unit], c.min + c.unit, c.max - c.unit);
  const info = Object.fromEntries([String(mark), ...others].map((m) => [m, { visual: nlLine(c, Number(m), [], { compact: true }) }]));
  const q = choiceQuestion(
    rng,
    `nl:where:${level}:${mark}`,
    { text: `Where is ${mark}?`, visual: { type: 'big', text: String(mark) } },
    String(mark),
    others,
    nlCountFrom(c, mark),
    info,
  );
  return { ...q, layout: 'list' };
}

function nlJump(rng: Rng, level: number, c: NlLevel): Question {
  const d = rng.pick(c.jumps);
  const starts: number[] = [];
  for (let v = c.min; v <= c.max; v += c.unit) if (v + d >= c.min && v + d <= c.max) starts.push(v);
  const n = rng.pick(starts);
  const ans = n + d;
  const size = Math.abs(d);
  const word = d > 0 ? 'more' : 'less';
  return choiceQuestion(
    rng,
    `nl:jump:${level}:${n}${d > 0 ? '+' : ''}${d}`,
    { text: `What is ${size} ${word} than ${n}?`, visual: nlLine(c, n, [n]) },
    String(ans),
    nearNumbers(rng, ans, c.choices - 1, [size, c.unit, size * 2], c.min, c.max),
    {
      text: `Start at ${n} and jump ${d > 0 ? 'forward' : 'back'} ${size}. You land on ${ans}.`,
      visual: nlLine(c, ans, [n, ans], { points: [n], jumps: hops(n, ans, c.step === 1 ? 1 : size, 4) }),
    },
  );
}

function nlBetween(rng: Rng, level: number, c: NlLevel): Question {
  const gap = c.unit;
  const a = c.min + gap * rng.int(0, (c.max - c.min) / gap - 2);
  const ans = a + gap;
  const b = ans + gap;
  // A zoomed-in piece of the number line with the middle number hidden.
  const piece = (shown: boolean): Visual => ({
    type: 'numberline',
    min: Math.max(c.min, a - gap),
    max: Math.min(c.max, b + gap),
    step: gap,
    labels: shown ? [a, ans, b] : [a, b],
    ...(shown ? { points: [ans] } : { blanks: [ans] }),
  });
  return choiceQuestion(
    rng,
    `nl:between:${level}:${a}`,
    { text: `Which number is between ${a} and ${b}?`, visual: piece(false) },
    String(ans),
    nearNumbers(rng, ans, c.choices - 1, [gap * 2, gap * 3, gap], c.min, c.max).filter((x) => x !== String(ans)),
    {
      text: `Counting by ${gap === 1 ? 'ones' : `${gap}s`}: ${a}, ${ans}, ${b}. ${ans} comes right between.`,
      visual: piece(true),
    },
  );
}

function nlSequence(rng: Rng, level: number, c: NlLevel): Question {
  const by = c.count;
  const back = level <= 1 && rng.next() < 0.3;
  const len = 5;
  const span = by * (len - 1);
  const first = level === 4 ? by * rng.int(0, 5) : by * rng.int(0, Math.floor((c.max - span) / by));
  let seq = Array.from({ length: len }, (_, i) => first + by * i);
  if (back) seq = seq.reverse();
  const miss = rng.int(1, len - 1);
  const ans = seq[miss];
  return choiceQuestion(
    rng,
    `nl:seq:${level}:${seq[0]}${back ? 'down' : 'up'}:${miss}`,
    {
      text: 'What number is missing?',
      visual: { type: 'row', items: seq.map((v, i) => (i === miss ? '❓' : String(v))) },
    },
    String(ans),
    nearNumbers(rng, ans, c.choices - 1, [by, 1, by * 2], 0),
    {
      text: `Count ${back ? 'back ' : ''}by ${by === 1 ? 'ones' : `${by}s`}: ${seq.join(', ')}.`,
      visual: { type: 'row', items: seq.map(String) },
    },
  );
}

export const numberLine: Game = {
  id: 'number-line',
  subject: 'math',
  title: 'Number Line Jump',
  icon: '📏',
  levels: [
    { grade: 0, name: '0 to 10' },
    { grade: 1, name: '0 to 20' },
    { grade: 1, name: '0 to 100 by tens' },
    { grade: 2, name: '0 to 100 by fives' },
    { grade: 3, name: '0 to 1000' },
  ],
  generate(level, rng) {
    const c = NL_LEVELS[level];
    return pickFormat(rng, [
      [3, () => nlRead(rng, level, c)],
      [2, () => nlWhere(rng, level, c)],
      [2, () => nlJump(rng, level, c)],
      [1, () => nlBetween(rng, level, c)],
      [2, () => nlSequence(rng, level, c)],
    ]);
  },
};

// ───────────────────────── Add & Subtract / Times (K.OA, 1.OA, 2.OA, 2.NBT, 3.OA) ─────────────────────────

type Op = '+' | '-' | '×' | '÷';
type FactLevel = (rng: Rng) => { a: number; b: number; op: Op };
const FACT_LEVELS: { grade: 0 | 1 | 2 | 3; name: string; make: FactLevel }[] = [
  { grade: 0, name: 'Add within 5', make: (r) => { const a = r.int(0, 4); return { a, b: r.int(1, 5 - a), op: '+' }; } },
  { grade: 0, name: 'Add within 10', make: (r) => { const a = r.int(1, 9); return { a, b: r.int(1, 10 - a), op: '+' }; } },
  { grade: 1, name: 'Subtract within 10', make: (r) => { const a = r.int(2, 10); return { a, b: r.int(1, a), op: '-' }; } },
  { grade: 1, name: 'Add within 20', make: (r) => { const a = r.int(4, 12); return { a, b: r.int(3, 20 - a), op: '+' }; } },
  { grade: 1, name: 'Subtract within 20', make: (r) => { const a = r.int(11, 20); return { a, b: r.int(2, 10), op: '-' }; } },
  {
    grade: 2,
    name: '2-digit add (no regroup)',
    make: (r) => {
      const a = r.int(1, 7) * 10 + r.int(0, 8);
      const b = r.int(1, 9 - Math.floor(a / 10)) * 10 + r.int(0, 9 - (a % 10));
      return { a, b, op: '+' };
    },
  },
  {
    grade: 2,
    name: '2-digit add & subtract',
    make: (r) => {
      if (r.next() < 0.5) {
        const a = r.int(15, 69);
        return { a, b: r.int(11, 99 - a), op: '+' };
      }
      const a = r.int(30, 99);
      return { a, b: r.int(11, a - 5), op: '-' };
    },
  },
  { grade: 3, name: 'Times 2, 5, 10', make: (r) => ({ a: r.int(1, 10), b: r.pick([2, 5, 10]), op: '×' }) },
  { grade: 3, name: 'Times tables to 10', make: (r) => ({ a: r.int(2, 10), b: r.int(2, 10), op: '×' }) },
  // a ÷ b with a whole-number answer from the times tables (3.OA.2-4, 3.OA.6-7).
  { grade: 3, name: 'Divide (÷) within 100', make: (r) => { const b = r.int(2, 10); return { a: b * r.int(2, 10), b, op: '÷' }; } },
];

const SYM: Record<Op, string> = { '+': '+', '-': '−', '×': '×', '÷': '÷' };
const WORD: Record<Op, string> = { '+': 'plus', '-': 'minus', '×': 'times', '÷': 'divided by' };

function calc(a: number, b: number, op: Op): number {
  return op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : a / b;
}

/** Spoken form of an equation like "48 ÷ 6 = ?". */
const sayEquation = (eq: string) =>
  eq.replace(/\?/g, 'what').replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/×/g, 'times').replace(/÷/g, 'divided by').replace(/=/g, 'equals');

function line(min: number, max: number, extra: Partial<NumberLineVisual>): NumberLineVisual {
  const span = max - min;
  const step = span <= 20 ? 1 : 10;
  return { type: 'numberline', min, max, step, labels: [], ...extra };
}

/** Counting on (or back) along a number line, in hops of 1, from `from` to `to`. */
export function countOnLine(from: number, to: number): NumberLineVisual {
  const max = Math.max(from, to) <= 10 ? 10 : 20;
  return line(0, max, { labels: [...new Set([0, max, from, to])], points: [from], jumps: hops(from, to, 1, 10) });
}

function factExplain(a: number, b: number, op: Op, ans: number): { text: string; visual?: Visual } {
  if (op === '×') {
    return { text: `${a} rows of ${b} make ${ans}. Count by ${b}s: ${countUp(b, ans, b)}.`, visual: { type: 'array', rows: a, cols: b } };
  }
  if (op === '÷') {
    return { text: `Think multiplication: ${b} × what = ${a}? ${b} × ${ans} = ${a}, so ${a} ÷ ${b} = ${ans}.`, visual: { type: 'array', rows: b, cols: ans } };
  }
  if (a <= 20 && (op === '-' || a + b <= 20)) {
    // Make a ten, shown as two hops on a number line.
    if (op === '+' && a < 10 && a + b > 10) {
      return {
        text: `Make a ten: ${a} + ${10 - a} = 10, then ${a + b - 10} more is ${ans}.`,
        visual: line(Math.max(0, a - 2), Math.min(20, ans + 2), { labels: [a, 10, ans], points: [a], jumps: [{ from: a, to: 10, label: `+${10 - a}` }, { from: 10, to: ans, label: `+${ans - 10}` }] }),
      };
    }
    if (op === '-' && a > 10 && ans < 10) {
      return {
        text: `Take away ${a - 10} to get to 10, then ${b - (a - 10)} more. ${ans} are left.`,
        visual: line(Math.max(0, ans - 2), Math.min(20, a + 2), { labels: [ans, 10, a], points: [a], jumps: [{ from: a, to: 10, label: `−${a - 10}` }, { from: 10, to: ans, label: `−${10 - ans}` }] }),
      };
    }
    const text = op === '+' ? `${a} and ${b} more makes ${ans}.` : `Start with ${a}, take away ${b}, and ${ans} are left.`;
    return { text, visual: { type: 'addframe', a, b, op } };
  }
  const [at, ao, bt, bo] = [a - (a % 10), a % 10, b - (b % 10), b % 10];
  // Two-digit: jump the tens, then the ones, on an open number line.
  const dir = op === '+' ? 1 : -1;
  const mid = a + dir * bt;
  const jumps = [
    ...(bt ? [{ from: a, to: mid, label: `${dir > 0 ? '+' : '−'}${bt}` }] : []),
    ...(bo ? [{ from: mid, to: ans, label: `${dir > 0 ? '+' : '−'}${bo}` }] : []),
  ];
  const lo = Math.floor(Math.min(a, ans) / 10) * 10;
  const hi = Math.ceil(Math.max(a, ans) / 10) * 10;
  const visual = line(lo, Math.max(hi, lo + 20), { labels: [...new Set([a, mid, ans])], points: [a], jumps });
  if (op === '+') return { text: `Tens: ${at} + ${bt} = ${at + bt}. Ones: ${ao} + ${bo} = ${ao + bo}. Together: ${ans}.`, visual };
  if (bo === 0) return { text: `Take away ${bt / 10} tens: ${a} − ${bt} = ${ans}.`, visual };
  return { text: `${a} − ${bt} = ${a - bt}. Then ${a - bt} − ${bo} = ${ans}.`, visual };
}

function spreadFor(ans: number): number[] {
  return ans >= 20 ? [1, 10, 2] : [1, 2, 3];
}

function equationQ(rng: Rng, key: string, text: string, say: string, eq: string, ans: number, explain: { text: string; visual?: Visual }): ChoiceQuestion {
  return choiceQuestion(rng, key, { text, say, visual: { type: 'equation', text: eq } }, String(ans), nearNumbers(rng, ans, 3, spreadFor(ans), 0), explain);
}

function mfEquation(rng: Rng, a: number, b: number, op: Op): ChoiceQuestion {
  const ans = calc(a, b, op);
  return equationQ(rng, `mf:eq:${a}${op}${b}`, 'Solve it', `What is ${a} ${WORD[op]} ${b}?`, `${a} ${SYM[op]} ${b} = ?`, ans, factExplain(a, b, op, ans));
}

function mfMissing(rng: Rng, a: number, b: number, op: Op): ChoiceQuestion {
  const c = calc(a, b, op);
  const hideFirst = rng.next() < 0.4;
  const eq = hideFirst ? `? ${SYM[op]} ${b} = ${c}` : `${a} ${SYM[op]} ? = ${c}`;
  const ans = hideFirst ? a : b;
  const known = hideFirst ? b : a;
  const say = hideFirst ? `What number ${WORD[op]} ${b} makes ${c}?` : `${a} ${WORD[op]} what number makes ${c}?`;
  let explain: { text: string; visual?: Visual };
  if (op === '+') {
    explain =
      c <= 20
        ? { text: `Count on from ${known} up to ${c}: that is ${ans} more. ${a} + ${b} = ${c}.`, visual: countOnLine(known, c) }
        : { text: `Think subtraction: ${c} − ${known} = ${ans}. So ${a} + ${b} = ${c}.` };
  } else if (op === '-') {
    explain = hideFirst
      ? { text: `Think addition: ${c} + ${b} = ${a}. So ${a} − ${b} = ${c}.`, visual: a <= 20 ? { type: 'addframe', a, b, op: '-' } : undefined }
      : { text: `Take away from ${a} until ${c} are left. You took away ${b}, because ${c} + ${b} = ${a}.`, visual: a <= 20 ? { type: 'addframe', a, b, op: '-' } : undefined };
    if (!explain.visual) delete explain.visual;
  } else if (op === '÷') {
    explain = hideFirst
      ? { text: `Division undoes multiplication: ${c} × ${b} = ${a}. So ${a} ÷ ${b} = ${c}.`, visual: { type: 'array', rows: b, cols: c } }
      : { text: `Think multiplication: ${c} × what = ${a}? ${c} × ${b} = ${a}, so ${a} ÷ ${b} = ${c}.`, visual: { type: 'array', rows: b, cols: c } };
  } else {
    explain = {
      text: `Count by ${known}s until you reach ${c}: ${countUp(known, c, known)}. That is ${ans} jumps, so ${a} × ${b} = ${c}.`,
      visual: { type: 'array', rows: ans, cols: known },
    };
  }
  return equationQ(rng, `mf:miss:${eq}`, 'Find the missing number', say, eq, ans, explain);
}

function mfTrueFalse(rng: Rng, a: number, b: number, op: Op): ChoiceQuestion {
  const ans = calc(a, b, op);
  const wrong =
    op === '×'
      ? rng.pick([ans + a, ans - a, ans + b, ans + 1].filter((x) => x > 0 && x !== ans))
      : op === '÷'
        ? rng.pick([ans + 1, ans - 1, ans + 2].filter((x) => x > 0))
        : rng.pick([ans + 1, ans - 1, ...(ans >= 20 ? [ans + 10] : [])].filter((x) => x >= 0));
  const shown = rng.next() < 0.5 ? ans : wrong;
  const isTrue = shown === ans;
  return choiceQuestion(
    rng,
    `mf:tf:${a}${op}${b}=${shown}`,
    { text: 'True or false?', say: `Is ${a} ${WORD[op]} ${b} equal to ${shown}? True or false?`, visual: { type: 'equation', text: `${a} ${SYM[op]} ${b} = ${shown}` } },
    isTrue ? '✅' : '❌',
    [isTrue ? '❌' : '✅'],
    { text: `${a} ${SYM[op]} ${b} is ${ans}, so ${isTrue ? 'it is true' : `${shown} is false`}. ${factExplain(a, b, op, ans).text}`, visual: factExplain(a, b, op, ans).visual },
    { '✅': { small: 'true', say: 'true' }, '❌': { small: 'false', say: 'false' } },
  );
}

function mfBond(rng: Rng, a: number, b: number, op: Op): ChoiceQuestion {
  // For + the whole is a+b; for − the whole is a.
  const [whole, p1, p2] = op === '+' ? [a + b, a, b] : [a, b, a - b];
  const hide = rng.int(0, 2);
  const ans = [whole, p1, p2][hide];
  const visual: Visual = { type: 'bond', whole: hide === 0 ? '?' : whole, parts: [hide === 1 ? '?' : p1, hide === 2 ? '?' : p2] };
  return choiceQuestion(
    rng,
    `mf:bond:${whole}-${p1}-${p2}:${hide}`,
    { text: 'What number is missing?', visual },
    String(ans),
    nearNumbers(rng, ans, 3, [1, 2, 3], 0),
    {
      text: hide === 0 ? `The parts ${p1} and ${p2} make the whole: ${p1} + ${p2} = ${whole}.` : `${whole} breaks into ${p1} and ${p2}. ${whole} − ${[p1, p2][2 - hide]} = ${ans}.`,
      visual: { type: 'bond', whole, parts: [p1, p2] },
    },
  );
}

function mfFamily(rng: Rng, a: number, b: number, op: Op): ChoiceQuestion {
  const c = calc(a, b, op);
  const given = `${a} ${SYM[op]} ${b} = ${c}`;
  let eq: string;
  let ans: number;
  let why: string;
  if (op === '+') {
    if (rng.next() < 0.5) [eq, ans, why] = [`${b} + ${a} = ?`, c, 'Switching the order does not change the total.'];
    else [eq, ans, why] = [`${c} − ${a} = ?`, b, `${a}, ${b} and ${c} are a fact family. Take a part from the whole to get the other part.`];
  } else if (op === '-') {
    if (rng.next() < 0.5) [eq, ans, why] = [`${c} + ${b} = ?`, a, `Adding back what was taken away gets you back to ${a}.`];
    else [eq, ans, why] = [`${a} − ${c} = ?`, b, `${a}, ${b} and ${c} are a fact family.`];
  } else if (op === '÷') {
    if (b === c || rng.next() < 0.5) [eq, ans, why] = [`${b} × ${c} = ?`, a, `Multiplication and division are a fact family: ${a} ÷ ${b} = ${c} because ${b} × ${c} = ${a}.`];
    else [eq, ans, why] = [`${a} ÷ ${c} = ?`, b, `${a} split into groups of ${c} makes ${b} groups, because ${b} × ${c} = ${a}.`];
  } else {
    // Multiplication facts also give division facts (3.OA.6).
    if (a !== b && rng.next() < 0.5) [eq, ans, why] = [`${b} × ${a} = ?`, c, `Turn the array around: ${b} rows of ${a} is the same as ${a} rows of ${b}.`];
    else [eq, ans, why] = [`${c} ÷ ${a} = ?`, b, `Division undoes multiplication: ${a} × ${b} = ${c}, so ${c} ÷ ${a} = ${b}.`];
  }
  return equationQ(
    rng,
    `mf:family:${given}:${eq}`,
    `${given}, so…`,
    `${sayEquation(given)}. So ${sayEquation(eq)}?`,
    eq,
    ans,
    {
      text: `${why} ${eq.replace('?', String(ans))}.`,
      visual: op === '×' ? { type: 'array', rows: b, cols: a } : op === '÷' ? { type: 'array', rows: b, cols: c } : { type: 'bond', whole: op === '+' ? c : a, parts: op === '+' ? [a, b] : [b, c] },
    },
  );
}

/** Unknown factor as division: 6 × ? = 48 means 48 ÷ 6 (3.OA.4, 3.OA.6). */
function mfFactor(rng: Rng, product: number, factor: number): ChoiceQuestion {
  const ans = product / factor;
  const eq = `${factor} × ? = ${product}`;
  return equationQ(rng, `mf:factor:${eq}`, 'Find the missing number', `${factor} times what number equals ${product}?`, eq, ans, {
    text: `Think division: ${product} ÷ ${factor} = ${ans}. Check: ${factor} × ${ans} = ${product}.`,
    visual: { type: 'array', rows: factor, cols: ans },
  });
}

/** Sharing and grouping stories for division (3.OA.2-3). */
function mfDivStory(rng: Rng, total: number, groups: number): ChoiceQuestion {
  const t = rng.pick(THINGS);
  const each = total / groups;
  const share = rng.next() < 0.5;
  const text = share
    ? `${total} ${t.e} are shared by ${groups} friends. Each friend gets the same. How many each?`
    : `There are ${total} ${t.e}. Put ${each} in each bag. How many bags?`;
  const ans = share ? each : groups;
  const visual: Visual | undefined = total <= 30 ? { type: 'objects', emoji: t.e, count: total } : undefined;
  return choiceQuestion(
    rng,
    `mf:story:div${share ? 'share' : 'bags'}:${total}÷${groups}:${t.e}`,
    { text, say: sayThings(text, t), ...(visual ? { visual } : {}) },
    String(ans),
    nearNumbers(rng, ans, 3, [1, 2, 3], 1),
    share
      ? { text: `Deal them out one at a time to ${groups} friends. ${total} ÷ ${groups} = ${each}, because ${groups} × ${each} = ${total}.`, visual: { type: 'array', rows: groups, cols: each } }
      : { text: `Make bags of ${each} until all ${total} are used: ${countUp(each, total, each)}. That is ${groups} bags. ${total} ÷ ${each} = ${groups}.`, visual: { type: 'array', rows: groups, cols: each } },
  );
}

/** Spoken form of a story: emoji become words, with singular/plural agreement. */
function sayThings(text: string, t: Thing): string {
  return text
    .split(` ${t.e}`)
    .map((part, i, all) => {
      if (i === all.length - 1) return part;
      const m = /(\d+)$/.exec(part);
      return m ? part.slice(0, -m[1].length) + things(Number(m[1]), t) : `${part} ${t.many}`;
    })
    .join('');
}

const PLACES = [
  ['on the grass', 'by the pond'],
  ['in the box', 'on the table'],
  ['in the tree', 'on the fence'],
  ['in the red bag', 'in the blue bag'],
];

/** Picture story problems: add to, take from, put together, compare; unknowns in different spots. */
function mfStory(rng: Rng, level: number, a: number, b: number, op: Op): ChoiceQuestion {
  const t: Thing = rng.pick(THINGS);
  const [n1, n2] = rng.sample(NAMES, 2);
  const small = op === '+' ? a + b <= 20 : a <= 20;
  type Story = { kind: string; text: string; ans: number; groups: number[]; eq: string; why?: string };
  const E = t.e;
  const are = (n: number) => (n === 1 ? 'is' : 'are');
  let options: Story[];
  if (op === '+') {
    const c = a + b;
    const [p, q] = rng.sample(PLACES, 1)[0];
    options = [{ kind: 'add', text: `${n1} has ${a} ${E}. ${n1} gets ${b} more. How many ${E} now?`, ans: c, groups: [a, b], eq: `${a} + ${b} = ${c}` }];
    if (a > 0) options.push({ kind: 'join', text: `${a} ${E} ${are(a)} ${p}. ${b} ${E} ${are(b)} ${q}. How many ${E} in all?`, ans: c, groups: [a, b], eq: `${a} + ${b} = ${c}` });
    if (level >= 3) {
      options.push({
        kind: 'change',
        text: `${n1} has ${a} ${E}. ${n1} gets some more. Now ${n1} has ${c}. How many more did ${n1} get?`,
        ans: b,
        groups: [a],
        eq: `${a} + ${b} = ${c}`,
        why: `Count on from ${a} up to ${c}: that is ${b} more.`,
      });
      options.push({
        kind: 'cmp',
        text: `${n1} has ${c} ${E}. ${n2} has ${a} ${E}. How many more does ${n1} have?`,
        ans: b,
        groups: [c, a],
        eq: `${c} − ${a} = ${b}`,
        why: `Line them up and match. ${n1} has ${b} extra. Or count up from ${a} to ${c}.`,
      });
    }
  } else {
    const c = a - b;
    options = [
      { kind: 'take', text: `There ${are(a)} ${a} ${E}. ${b} ${b === 1 ? 'goes' : 'go'} away. How many ${E} are left?`, ans: c, groups: [a], eq: `${a} − ${b} = ${c}` },
      {
        kind: 'gone',
        text: `There were ${a} ${E}. Some went away. Now there ${are(c)} ${c}. How many went away?`,
        ans: b,
        groups: [a],
        eq: `${a} − ${c} = ${b}`,
        why: `Count back from ${a} to ${c}: that is ${b}. Check: ${c} + ${b} = ${a}.`,
      },
    ];
    if (c > 0 && b !== c)
      options.push({
        kind: 'cmp',
        text: `${n1} has ${a} ${E}. ${n2} has ${b} ${E}. How many more does ${n1} have?`,
        ans: c,
        groups: [a, b],
        eq: `${a} − ${b} = ${c}`,
        why: `Line them up and match. ${n1} has ${c} extra. Or count up from ${b} to ${a}.`,
      });
    if (level >= 4)
      options.push({
        kind: 'start',
        text: `${n1} had some ${E}. ${n1} gave away ${b}. Now ${n1} has ${c}. How many did ${n1} have at first?`,
        ans: a,
        groups: [c],
        eq: `${c} + ${b} = ${a}`,
        why: `Put back the ${b} that were given away: ${c} + ${b} = ${a}.`,
      });
  }
  const s = rng.pick(options);
  const say = sayThings(s.text, t);
  const prompt = small
    ? { text: s.text, say, visual: { type: 'groups', groups: s.groups.map((count) => ({ emoji: E, count })) } as Visual }
    : { text: s.text, say };
  const fe = factExplain(a, b, op, calc(a, b, op));
  const explain: { text: string; visual?: Visual } = { text: `${s.eq}. ${s.why ?? fe.text}` };
  if (fe.visual) explain.visual = fe.visual;
  return choiceQuestion(rng, `mf:story:${s.kind}:${a}${op}${b}:${E}`, prompt, String(s.ans), nearNumbers(rng, s.ans, 3, spreadFor(s.ans), 0), explain);
}

// ── Multiplication formats (3.OA.1-4, 3.OA.7)

function mfArray(rng: Rng, a: number, b: number): ChoiceQuestion {
  const p = a * b;
  return choiceQuestion(
    rng,
    `mf:array:${a}×${b}`,
    { text: `${a} rows of ${b}. How many dots?`, visual: { type: 'array', rows: a, cols: b } },
    String(p),
    nearNumbers(rng, p, 3, [b, a, 1].filter((x) => x > 0), 1),
    { text: `Count by ${b}s, one row at a time: ${countUp(b, p, b)}. ${a} × ${b} = ${p}.`, visual: { type: 'array', rows: a, cols: b } },
  );
}

function mfArrayMatch(rng: Rng, a: number, b: number): ChoiceQuestion {
  const right = `${a} × ${b}`;
  const wrong = [`${a} + ${b}`, `${a} × ${b + 1}`, `${a + 1} × ${b}`];
  if (a > 2) wrong.push(`${a - 1} × ${b}`);
  const say = (s: string) => s.replace('×', 'times').replace('+', 'plus');
  const all = [right, ...wrong];
  return choiceQuestion(
    rng,
    `mf:match:${a}×${b}`,
    { text: 'Which matches the dots?', visual: { type: 'array', rows: a, cols: b } },
    right,
    rng.sample(wrong, 3),
    { text: `There are ${a} rows with ${b} in each row, so it is ${a} × ${b} = ${a * b}.`, visual: { type: 'array', rows: a, cols: b } },
    Object.fromEntries(all.map((s) => [s, { say: say(s) }])),
  );
}

function mfGroups(rng: Rng, level: number): ChoiceQuestion {
  const t = rng.pick(THINGS);
  const g = rng.int(2, 5);
  const n = level === 7 ? rng.pick([2, 5, 10]) : rng.int(2, 6);
  const p = g * n;
  return choiceQuestion(
    rng,
    `mf:groups:${g}×${n}:${t.e}`,
    {
      text: `${g} groups of ${n}. How many ${t.e} in all?`,
      say: sayThings(`${g} groups of ${n}. How many ${t.e} in all?`, t),
      visual: { type: 'groups', groups: Array.from({ length: g }, () => ({ emoji: t.e, count: n })) },
    },
    String(p),
    nearNumbers(rng, p, 3, [n, 1, g], 1),
    { text: `Count by ${n}s for each group: ${countUp(n, p, n)}. ${g} × ${n} = ${p}.`, visual: { type: 'array', rows: g, cols: n } },
  );
}

function mfSkip(rng: Rng, level: number): ChoiceQuestion {
  const f = level === 7 ? rng.pick([2, 5, 10]) : rng.int(3, 9);
  const s = rng.int(1, 6);
  const seq = Array.from({ length: 5 }, (_, i) => f * (s + i));
  const miss = rng.int(2, 4);
  return choiceQuestion(
    rng,
    `mf:skip:${f}:${s}:${miss}`,
    { text: `Count by ${f}s. What is missing?`, visual: { type: 'row', items: seq.map((v, i) => (i === miss ? '❓' : String(v))) } },
    String(seq[miss]),
    nearNumbers(rng, seq[miss], 3, [1, f, 2], 1),
    { text: `Add ${f} each time: ${seq.join(', ')}.`, visual: { type: 'row', items: seq.map(String) } },
  );
}

function mfStoryTimes(rng: Rng, level: number, a: number, b: number): ChoiceQuestion {
  const t = rng.pick(THINGS);
  const g = Math.max(2, Math.min(a, b));
  const n = Math.max(a, b);
  const p = g * n;
  const share = level === 8 && rng.next() < 0.5;
  const visual: Visual | undefined = p <= 30 ? { type: 'groups', groups: Array.from({ length: g }, () => ({ emoji: t.e, count: n })) } : undefined;
  const text = share
    ? `${p} ${t.e} are shared by ${g} friends. Each friend gets the same. How many each?`
    : `There are ${g} bags. Each bag has ${n} ${t.e}. How many ${t.e} in all?`;
  const ans = share ? n : p;
  const explain = share
    ? { text: `Deal them out one at a time. ${g} × ${n} = ${p}, so each friend gets ${n}.`, visual: visual ?? ({ type: 'array', rows: g, cols: n } as Visual) }
    : { text: `${g} groups of ${n}: count by ${n}s: ${countUp(n, p, n)}. ${g} × ${n} = ${p}.`, visual: { type: 'array', rows: g, cols: n } as Visual };
  return choiceQuestion(
    rng,
    `mf:story:${share ? 'share' : 'bags'}:${g}×${n}:${t.e}`,
    share ? { text, say: sayThings(text, t) } : { text, say: sayThings(text, t), ...(visual ? { visual } : {}) },
    String(ans),
    nearNumbers(rng, ans, 3, share ? [1, 2, 3] : [n, 1, g], 1),
    explain,
  );
}

export const mathFacts: Game = {
  id: 'math-facts',
  subject: 'math',
  title: 'Add & Subtract',
  icon: '➕',
  levels: FACT_LEVELS.map(({ grade, name }) => ({ grade, name })),
  generate(level, rng): ChoiceQuestion {
    const { a, b, op } = FACT_LEVELS[level].make(rng);
    if (op === '×') {
      return pickFormat(rng, [
        [3, () => mfEquation(rng, a, b, op)],
        [2, () => mfMissing(rng, a, b, op)],
        [2, () => mfArray(rng, Math.max(2, Math.min(a, 6)), b)],
        [1, () => mfArrayMatch(rng, Math.max(2, Math.min(a, 6)), b)],
        [2, () => mfGroups(rng, level)],
        [1, () => mfSkip(rng, level)],
        [2, () => mfStoryTimes(rng, level, a, b)],
        [1, () => mfTrueFalse(rng, a, b, op)],
        [level === 8 ? 2 : 1, () => mfFamily(rng, a, b, op)],
        [level === 8 ? 1 : 0, () => mfFactor(rng, a * b, b)],
      ]);
    }
    if (op === '÷') {
      return pickFormat(rng, [
        [3, () => mfEquation(rng, a, b, op)],
        [2, () => mfMissing(rng, a, b, op)],
        [2, () => mfFactor(rng, a, b)],
        [2, () => mfDivStory(rng, a, b)],
        [1, () => mfTrueFalse(rng, a, b, op)],
        [2, () => mfFamily(rng, a, b, op)],
      ]);
    }
    const small = op === '+' ? a + b <= 20 : a <= 20;
    return pickFormat(rng, [
      [3, () => mfEquation(rng, a, b, op)],
      [2, () => mfMissing(rng, a, b, op)],
      [3, () => mfStory(rng, level, a, b, op as '+' | '-')],
      [1, () => mfTrueFalse(rng, a, b, op)],
      [small ? 1 : 0, () => mfBond(rng, a, b, op)],
      [level >= 1 ? 1 : 0, () => mfFamily(rng, a, b, op)],
    ]);
  },
};
