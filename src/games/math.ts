import { choiceQuestion, nearNumbers } from '../engine/question';
import type { ChoiceQuestion, Game, Rng, Visual } from '../engine/types';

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
    const n = level === 0 ? rng.int(1, 5) : level === 1 ? rng.int(1, 10) : rng.int(11, 20);
    const visual: Visual = level === 0 ? { type: 'dots', count: n } : { type: 'tenframes', count: n };
    const explain =
      n > 10
        ? `One full ten-frame is 10. 10 and ${n - 10} more makes ${n}.`
        : n > 5 && level > 0
          ? `5 on top and ${n - 5} more makes ${n}.`
          : `Count them: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}.`;
    return choiceQuestion(rng, `qc:${level}:${n}`, { text: 'How many?', visual }, String(n), nearNumbers(rng, n, level === 2 ? 3 : 2, [1, 2], 1), {
      text: explain,
      visual,
    });
  },
};

const NL_LEVELS = [
  { min: 0, max: 10, step: 1, labels: [0, 5, 10], unit: 1, choices: 3 },
  { min: 0, max: 20, step: 1, labels: [0, 10, 20], unit: 1, choices: 4 },
  { min: 0, max: 100, step: 10, labels: [0, 50, 100], unit: 10, choices: 4 },
  { min: 0, max: 100, step: 10, labels: [0, 50, 100], unit: 5, choices: 4 },
  { min: 0, max: 1000, step: 100, labels: [0, 500, 1000], unit: 50, choices: 4 },
];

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
    const steps = (c.max - c.min) / c.unit;
    let mark = c.min + c.unit * rng.int(1, steps - 1);
    if (c.labels.includes(mark)) mark += c.unit;
    const spread = [c.unit, c.unit * 2, c.unit * 3, c.unit * 4];
    const distractors = nearNumbers(rng, mark, c.choices - 1, spread, c.min, c.max);
    const base = { min: c.min, max: c.max, step: c.step, labels: c.labels };
    return choiceQuestion(
      rng,
      `nl:${level}:${mark}`,
      { text: 'What number is the arrow on?', visual: { type: 'numberline', ...base, mark } },
      String(mark),
      distractors,
      {
        text: `Count the jumps from the nearest number. The arrow is on ${mark}.`,
        visual: { type: 'numberline', ...base, labels: [...c.labels, mark], mark },
      },
    );
  },
};

type FactLevel = (rng: Rng) => { a: number; b: number; op: '+' | '-' | '×' };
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
];

function factExplain(a: number, b: number, op: '+' | '-' | '×', ans: number): { text: string; visual?: Visual } {
  if (op === '×') {
    return { text: `${a} rows of ${b} make ${ans}.`, visual: { type: 'array', rows: a, cols: b } };
  }
  if (a <= 20 && (op === '-' || a + b <= 20)) {
    const text = op === '+' ? `${a} and ${b} more makes ${ans}.` : `Start with ${a}, take away ${b}, and ${ans} are left.`;
    return { text, visual: { type: 'addframe', a, b, op } };
  }
  const [at, ao, bt, bo] = [a - (a % 10), a % 10, b - (b % 10), b % 10];
  if (op === '+') return { text: `Tens: ${at} + ${bt} = ${at + bt}. Ones: ${ao} + ${bo} = ${ao + bo}. Together: ${ans}.` };
  if (bo === 0) return { text: `Take away ${bt / 10} tens: ${a} − ${bt} = ${ans}.` };
  return { text: `${a} − ${bt} = ${a - bt}. Then ${a - bt} − ${bo} = ${ans}.` };
}

export const mathFacts: Game = {
  id: 'math-facts',
  subject: 'math',
  title: 'Add & Subtract',
  icon: '➕',
  levels: FACT_LEVELS.map(({ grade, name }) => ({ grade, name })),
  generate(level, rng): ChoiceQuestion {
    const { a, b, op } = FACT_LEVELS[level].make(rng);
    const ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
    const spread = ans >= 20 ? [1, 2, 10] : [1, 2, 3];
    const text = `${a} ${op === '-' ? '−' : op} ${b} = ?`;
    return choiceQuestion(rng, `mf:${a}${op}${b}`, { text: 'Solve it', visual: { type: 'equation', text } }, String(ans), nearNumbers(rng, ans, 3, spread), factExplain(a, b, op, ans));
  },
};
