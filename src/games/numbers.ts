import { buildQuestion, choiceQuestion, nearNumbers, pickFormat, unique } from '../engine/question';
import type { Game, Question, Rng, SequenceQuestion, Visual } from '../engine/types';
import { SIGN_SAY, THINGS, countUp, distinctInts, sign, twoDifferent } from '../content/mathKit';

// ───────────────────────── Compare It (K.CC.6-7, 1.NBT.3, 2.NBT.4, 3.NBT.1) ─────────────────────────

const PAIRS: [string, string][] = [
  ['🐶', '🦴'],
  ['🐰', '🥕'],
  ['🐝', '🌸'],
  ['🐵', '🍌'],
  ['🐭', '🧀'],
  ['🐦', '🐛'],
  ['🧒', '🎈'],
  ['🐼', '🎋'],
];

function blocksOf(n: number): Visual {
  return { type: 'blocks', hundreds: Math.floor(n / 100), tens: Math.floor(n / 10) % 10, ones: n % 10 };
}

function placeWords(n: number): string {
  const h = Math.floor(n / 100);
  const t = Math.floor(n / 10) % 10;
  const o = n % 10;
  const parts: string[] = [];
  if (h) parts.push(`${h} hundred${h === 1 ? '' : 's'}`);
  if (t || h) parts.push(`${t} ten${t === 1 ? '' : 's'}`);
  parts.push(`${o} one${o === 1 ? '' : 's'}`);
  return parts.join(', ');
}

/** Worked comparison: biggest place first. */
function compareWhy(a: number, b: number): string {
  const s = sign(a, b);
  if (a === b) return `${a} and ${b} are the same number, so ${a} = ${b}.`;
  const big = Math.max(a, b);
  const small = Math.min(a, b);
  if (big < 10) return `${small} comes before ${big} when you count, so ${big} is greater. ${a} ${s} ${b}.`;
  const places: [string, (n: number) => number][] = [
    ['hundreds', (n) => Math.floor(n / 100)],
    ['tens', (n) => Math.floor(n / 10) % 10],
    ['ones', (n) => n % 10],
  ];
  const start = big >= 100 ? 0 : 1;
  for (let i = start; i < 3; i++) {
    const [name, get] = places[i];
    if (get(a) !== get(b)) {
      const same = i > start ? `The ${places.slice(start, i).map((p) => p[0]).join(' and ')} are the same. ` : '';
      return `${same}Compare the ${name}: ${get(big)} is more than ${get(small)}, so ${big} is greater. ${a} ${s} ${b}.`;
    }
  }
  return `${a} ${s} ${b}.`;
}

function cmpGroups(rng: Rng): Question {
  const more = rng.next() < 0.5;
  const [a, b] = twoDifferent(rng, 1, 10);
  const t = rng.pick(THINGS);
  const answer = more ? Math.max(a, b) : Math.min(a, b);
  const other = answer === a ? b : a;
  return choiceQuestion(
    rng,
    `cmp:${more ? 'more' : 'fewer'}:${t.e}${Math.min(a, b)}-${Math.max(a, b)}`,
    { text: `Which group has ${more ? 'more' : 'fewer'}?` },
    String(answer),
    [String(other)],
    {
      text: `Count each group: ${a} and ${b}. ${answer} is ${more ? 'more' : 'fewer'} than ${other}.`,
      visual: { type: 'groups', groups: [{ emoji: t.e, count: a }, { emoji: t.e, count: b }] },
    },
    { [a]: { visual: { type: 'groups', groups: [{ emoji: t.e, count: a }] } }, [b]: { visual: { type: 'groups', groups: [{ emoji: t.e, count: b }] } } },
  );
}

function cmpSame(rng: Rng): Question {
  const n = rng.int(2, 9);
  const [t, u] = rng.sample(THINGS, 2);
  // Sometimes the choices are dice patterns, so the child matches a group to a dot pattern.
  const dice = rng.next() < 0.4;
  const counts = [n, ...nearNumbers(rng, n, 2, [1, 2], 1, 10).map(Number)];
  const choicePic = (c: number): Visual => (dice ? { type: 'dots', count: c } : { type: 'groups', groups: [{ emoji: u.e, count: c }] });
  const info = Object.fromEntries(counts.map((c) => [String(c), { visual: choicePic(c) }]));
  return choiceQuestion(
    rng,
    `cmp:same:${t.e}${dice ? 'dice' : u.e}${n}`,
    { text: `Find the ${dice ? 'dots' : 'group'} with the same number.`, visual: { type: 'groups', groups: [{ emoji: t.e, count: n }] } },
    String(n),
    counts.slice(1).map(String),
    dice
      ? { text: `There are ${n} ${t.many}. The picture with ${n} dots shows the same number.`, visual: { type: 'dots', count: n } }
      : { text: `There are ${n} ${t.many}. The group with ${n} ${u.many} has the same number.`, visual: { type: 'groups', groups: [{ emoji: t.e, count: n }, { emoji: u.e, count: n }] } },
    info,
  );
}

function cmpMatch(rng: Rng): Question {
  const [x, y] = rng.pick(PAIRS);
  const a = rng.int(2, 8);
  const b = rng.next() < 0.25 ? a : rng.pick([a - 1, a + 1, a + 2, a - 2].filter((v) => v >= 1 && v <= 9));
  const answer = a > b ? x : a < b ? y : '=';
  return choiceQuestion(
    rng,
    `cmp:match:${x}${a}-${y}${b}`,
    { text: `Are there more ${x} or more ${y}?`, say: 'Which is more? Or are they the same?', visual: { type: 'groups', groups: [{ emoji: x, count: a }, { emoji: y, count: b }] } },
    answer,
    [x, y, '='].filter((l) => l !== answer),
    {
      text:
        a === b
          ? `Match them up one to one. Every one has a partner, so they are the same: ${a} and ${b}.`
          : `Match them up one to one. ${Math.abs(a - b)} ${a > b ? x : y} ${Math.abs(a - b) === 1 ? 'has' : 'have'} no partner, so there are more ${a > b ? x : y}: ${Math.max(a, b)} is more than ${Math.min(a, b)}.`,
    },
    { '=': { small: 'same', say: 'the same' } },
  );
}

/** "Which number is bigger/smaller?" with 2-4 numeral choices. */
function cmpPick(rng: Rng, level: number, min: number, max: number, n: number): Question {
  const big = rng.next() < 0.5;
  const nums = level >= 3 ? closeNumbers(rng, n, min, max) : distinctInts(rng, n, min, max);
  const ans = big ? Math.max(...nums) : Math.min(...nums);
  const word = n === 2 ? (big ? 'bigger' : 'smaller') : big ? 'the greatest' : 'the least';
  // Compare against the closest competitor, since that is the comparison that matters.
  const ranked = [...nums].sort((a, b) => (big ? b - a : a - b));
  const other = ranked[1];
  return choiceQuestion(
    rng,
    `cmp:${big ? 'big' : 'small'}:${[...nums].sort((a, b) => a - b).join('-')}`,
    { text: `Which number is ${word}?` },
    String(ans),
    nums.filter((v) => v !== ans).map(String),
    {
      text: max <= 20 ? `Count up: ${[...nums].sort((a, b) => a - b).join(' comes before ')}. So ${ans} is ${word}.` : `${compareWhy(ans, other)} ${ans} is ${word}.`,
      visual: max <= 20 ? { type: 'numberline', min: 0, max: max <= 10 ? 10 : 20, step: 1, labels: nums, mark: ans } : { type: 'big', text: String(ans) },
    },
  );
}

/** Numbers close together (shared digits) so comparing needs place value. */
function closeNumbers(rng: Rng, n: number, min: number, max: number): number[] {
  const out = new Set<number>();
  const base = rng.int(min, max);
  const digits = String(base).split('');
  const swapped = Number([...digits].reverse().join(''));
  if (swapped >= min && swapped <= max && swapped !== base) out.add(swapped);
  out.add(base);
  const span = max >= 100 ? [10, 100, 1, 20] : [10, 1, 2, 20];
  for (let k = 0; out.size < n && k < 50; k++) {
    const v = base + rng.pick(span) * rng.pick([1, -1]);
    if (v >= min && v <= max) out.add(v);
  }
  while (out.size < n) out.add(rng.int(min, max));
  return rng.shuffle([...out].slice(0, n));
}

function cmpNumPic(rng: Rng): Question {
  const [a, b] = twoDifferent(rng, 1, 10);
  const more = rng.next() < 0.5;
  const ans = more ? Math.max(a, b) : Math.min(a, b);
  return choiceQuestion(
    rng,
    `cmp:numpic:${a}-${b}${more ? '+' : '-'}`,
    { text: more ? 'Which is more?' : 'Which is less?' },
    String(ans),
    [String(ans === a ? b : a)],
    { text: `The picture shows ${b}. ${ans} is ${more ? 'more' : 'less'} than ${ans === a ? b : a}.`, visual: { type: 'tenframes', count: b } },
    { [b]: { visual: { type: 'tenframes', count: b } } },
  );
}

function cmpSign(rng: Rng, level: number): Question {
  const [min, max] = level === 2 ? [0, 20] : level === 3 ? [10, 99] : [100, 999];
  let a: number;
  let b: number;
  if (rng.next() < 0.15) a = b = rng.int(min, max);
  else [a, b] = closeNumbers(rng, 2, min, max);
  const s = sign(a, b);
  return choiceQuestion(
    rng,
    `cmp:sign:${a}-${b}`,
    { text: 'Which sign goes in the box?', say: `Is ${a} greater than, less than, or equal to ${b}?`, visual: { type: 'big', text: `${a} ☐ ${b}` } },
    s,
    ['<', '>', '='].filter((x) => x !== s),
    { text: `${compareWhy(a, b)} The open side of < or > faces the bigger number.`, visual: { type: 'big', text: `${a} ${s} ${b}` } },
    { '<': { small: 'less', say: SIGN_SAY['<'] }, '>': { small: 'greater', say: SIGN_SAY['>'] }, '=': { small: 'equal', say: SIGN_SAY['='] } },
  );
}

function cmpBlocks(rng: Rng, level: number): Question {
  const [min, max] = level === 3 ? [11, 59] : [110, 499];
  const nums = closeNumbers(rng, 2, min, max);
  const more = rng.next() < 0.5;
  const ans = more ? Math.max(...nums) : Math.min(...nums);
  const other = nums.find((n) => n !== ans)!;
  return choiceQuestion(
    rng,
    `cmp:blocks:${Math.min(...nums)}-${Math.max(...nums)}${more ? '+' : '-'}`,
    { text: more ? 'Which shows more?' : 'Which shows less?' },
    String(ans),
    [String(other)],
    { text: `${ans} is ${placeWords(ans)}. ${other} is ${placeWords(other)}. ${compareWhy(ans, other)}`, visual: blocksOf(ans) },
    Object.fromEntries(nums.map((n) => [String(n), { visual: blocksOf(n) }])),
  );
}

function cmpOrder(rng: Rng, level: number): SequenceQuestion {
  const [min, max, n] = level === 2 ? [0, 20, 3] : level === 3 ? [10, 99, 4] : [100, 999, 4];
  const nums = level === 2 ? distinctInts(rng, n, min, max) : closeNumbers(rng, n, min, max);
  const up = rng.next() < 0.7;
  const sorted = [...nums].sort((a, b) => (up ? a - b : b - a));
  const tiles = rng.shuffle(nums).map((v, i) => ({ id: `t${i}`, label: String(v) }));
  return {
    kind: 'sequence',
    key: `cmp:order:${up ? 'up' : 'down'}:${sorted.join(',')}`,
    format: 'cmp:order',
    prompt: { text: up ? 'Put in order, smallest first.' : 'Put in order, biggest first.' },
    tiles,
    answer: sorted.map(String),
    explain: {
      text: `${max > 20 ? 'Compare the biggest place first. ' : ''}${up ? 'Smallest to biggest' : 'Biggest to smallest'}: ${sorted.join(', ')}.`,
      visual: { type: 'row', items: sorted.map(String) },
    },
  };
}

function roundTo(n: number, to: number): number {
  return Math.floor((n + to / 2) / to) * to;
}

function cmpRound(rng: Rng, to: 10 | 100): Question {
  let v = to === 10 ? rng.int(11, 989) : rng.int(101, 989);
  if (v % to === 0) v += rng.int(1, to - 1);
  const a = roundTo(v, to);
  const vlo = Math.floor(v / to) * to;
  const distract = unique([vlo, vlo + to, vlo - to, vlo + 2 * to].filter((x) => x !== a && x > 0)).slice(0, 3);
  return choiceQuestion(
    rng,
    `cmp:round${to}:${v}`,
    { text: `Round ${v} to the nearest ${to === 10 ? 'ten' : 'hundred'}.` },
    String(a),
    distract.map(String),
    {
      text: `${v} is between ${vlo} and ${vlo + to}. ${v % to >= to / 2 ? `It is ${to / 2} or more past ${vlo}, so it rounds up` : `It is less than halfway, so it rounds down`} to ${a}.`,
      visual: { type: 'numberline', min: vlo, max: vlo + to, step: to / 10, labels: [vlo, vlo + to / 2, vlo + to], mark: v - (v % (to / 10)) },
    },
  );
}

function cmpCloser(rng: Rng): Question {
  const lo = rng.int(1, 9) * 10;
  const k = rng.pick([1, 2, 3, 4, 6, 7, 8, 9]);
  const v = lo + k;
  const ans = k < 5 ? lo : lo + 10;
  return choiceQuestion(
    rng,
    `cmp:closer:${v}`,
    { text: `Is ${v} closer to ${lo} or ${lo + 10}?`, visual: { type: 'numberline', min: lo, max: lo + 10, step: 1, labels: [lo, lo + 10], mark: v } },
    String(ans),
    [String(ans === lo ? lo + 10 : lo)],
    { text: `${v} is ${k} away from ${lo} and ${10 - k} away from ${lo + 10}. It is closer to ${ans}.`, visual: { type: 'numberline', min: lo, max: lo + 10, step: 1, labels: [lo, v, lo + 10], mark: v } },
  );
}

export const compareNumbers: Game = {
  id: 'compare-numbers',
  subject: 'math',
  title: 'Compare It',
  icon: '⚖️',
  levels: [
    { grade: 0, name: 'More, fewer, same' },
    { grade: 0, name: 'Numbers to 10' },
    { grade: 1, name: 'Numbers to 20 with < > =' },
    { grade: 1, name: 'Two-digit numbers' },
    { grade: 2, name: 'Three-digit numbers' },
    { grade: 3, name: 'Rounding' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [3, () => cmpGroups(rng)],
          [2, () => cmpSame(rng)],
          [2, () => cmpMatch(rng)],
        ]);
      case 1:
        return pickFormat(rng, [
          [3, () => cmpPick(rng, 1, 0, 10, rng.next() < 0.6 ? 2 : 3)],
          [2, () => cmpNumPic(rng)],
          [1, () => cmpGroups(rng)],
        ]);
      case 2:
        return pickFormat(rng, [
          [3, () => cmpSign(rng, 2)],
          [2, () => cmpPick(rng, 2, 0, 20, 3)],
          [2, () => cmpOrder(rng, 2)],
        ]);
      case 3:
      case 4:
        return pickFormat(rng, [
          [3, () => cmpSign(rng, level)],
          [2, () => cmpBlocks(rng, level)],
          [2, () => cmpOrder(rng, level)],
          [2, () => cmpPick(rng, level, level === 3 ? 10 : 100, level === 3 ? 99 : 999, 4)],
        ]);
      default:
        return pickFormat(rng, [
          [3, () => cmpRound(rng, 10)],
          [2, () => cmpRound(rng, 100)],
          [2, () => cmpCloser(rng)],
          [1, () => cmpSign(rng, 4)],
        ]);
    }
  },
};

// ───────────────────────── Tens & Ones (K.NBT.1, 1.NBT.2-6, 2.NBT.1-3, 2.NBT.8) ─────────────────────────

const UNITS_10 = [
  { value: 10, label: '+10' },
  { value: 1, label: '+1' },
];
const UNITS_100 = [{ value: 100, label: '+100' }, ...UNITS_10];

function digitSum(n: number): number {
  return String(n)
    .split('')
    .reduce((s, d) => s + Number(d), 0);
}

/** A number with at most `taps` blocks (so building it stays quick). */
function tapFriendly(rng: Rng, min: number, max: number, taps = 12): number {
  for (let i = 0; i < 100; i++) {
    const n = rng.int(min, max);
    if (digitSum(n) <= taps) return n;
  }
  return min;
}

function swapDigits(n: number): number {
  return Number(String(n).split('').reverse().join(''));
}

/** Plausible place-value mistakes: reversed digits, off by one ten / one. */
function placeDistractors(rng: Rng, n: number, count: number): string[] {
  const out: number[] = [];
  const sw = swapDigits(n);
  if (sw !== n && String(sw).length === String(n).length) out.push(sw);
  const near = [n + 10, n - 10, n + 1, n - 1, ...(n >= 100 ? [n + 100, n - 100] : [n + 2])];
  for (const x of rng.shuffle(near)) if (out.length < count && x > 0 && !out.includes(x)) out.push(x);
  return out.map(String);
}

function tapSteps(n: number): string {
  const steps = [
    [Math.floor(n / 100), '+100'],
    [Math.floor(n / 10) % 10, '+10'],
    [n % 10, '+1'],
  ] as const;
  return steps
    .filter(([k]) => k > 0)
    .map(([k, u]) => `${u} ${k} time${k === 1 ? '' : 's'}`)
    .join(', ');
}

/** Random number in [min, max] whose digits are all non-zero. */
function noZeros(rng: Rng, min: number, max: number): number {
  for (let i = 0; i < 100; i++) {
    const n = rng.int(min, max);
    if (!String(n).includes('0')) return n;
  }
  return min + 11;
}

function toRead(rng: Rng, min: number, max: number): Question {
  const n = rng.int(min, max);
  const v = blocksOf(n);
  const h = Math.floor(n / 100);
  const t = Math.floor(n / 10) % 10;
  const o = n % 10;
  const sum = [h ? `${h * 100}` : '', t ? `${t * 10}` : '', o ? `${o}` : ''].filter(Boolean).join(' + ');
  return choiceQuestion(
    rng,
    `tens:read:${n}`,
    { text: 'What number do the blocks show?', visual: v },
    String(n),
    placeDistractors(rng, n, 3),
    { text: `${placeWords(n)}. ${sum.includes('+') ? `${sum} = ${n}.` : `That is ${n}.`}`, visual: v },
  );
}

function toBuild(rng: Rng, min: number, max: number): Question {
  const n = tapFriendly(rng, min, max);
  const units = max >= 100 ? UNITS_100 : UNITS_10;
  return buildQuestion(
    `tens:build:${n}`,
    { text: `Show ${n} with blocks.`, say: `Show ${n} with blocks. Tap to add tens and ones.` },
    'blocks',
    units,
    n,
    { text: `${n} is ${placeWords(n)}. Tap ${tapSteps(n)}.`, visual: blocksOf(n) },
    max >= 100 ? 999 : 99,
  );
}

function toTeen(rng: Rng): Question {
  const n = rng.int(11, 19);
  const ones = n - 10;
  const distract = unique([n + 1, n - 1, ones * 10 + 1, ones + 1].filter((x) => x !== n && x > 0)).slice(0, 3);
  return choiceQuestion(
    rng,
    `tens:teen:${n}`,
    { text: `10 and ${ones} more is…`, say: `10 and ${ones} more is what number?`, visual: { type: 'addframe', a: 10, b: ones, op: '+' } },
    String(n),
    distract.map(String),
    { text: `One full ten-frame is 10. Count on ${ones} more: ${countUp(11, n)}. 10 + ${ones} = ${n}.`, visual: { type: 'addframe', a: 10, b: ones, op: '+' } },
  );
}

function toTeenOnes(rng: Rng): Question {
  const n = rng.int(11, 19);
  const ones = n - 10;
  return choiceQuestion(
    rng,
    `tens:teenones:${n}`,
    { text: `${n} is 10 and how many more?`, visual: { type: 'tenframes', count: n } },
    String(ones),
    nearNumbers(rng, ones, 2, [1, 2, 10], 0),
    { text: `${n} has one full ten and ${ones} extra ones. 10 + ${ones} = ${n}.`, visual: { type: 'bond', whole: n, parts: [10, ones] } },
  );
}

function toHowMany(rng: Rng, three: boolean): Question {
  const n = three ? rng.int(101, 999) : rng.int(21, 99);
  const places = three ? ['hundreds', 'tens', 'ones'] : ['tens', 'ones'];
  const idx = rng.int(0, places.length - 1);
  const place = places[idx];
  const digits = String(n).split('').map(Number);
  const ans = digits[idx];
  const distract = unique([...digits.filter((d) => d !== ans), ans + 1, ans - 1].filter((d) => d >= 0 && d !== ans)).slice(0, 3);
  return choiceQuestion(
    rng,
    `tens:howmany:${n}:${place}`,
    { text: `How many ${place} are in ${n}?`, visual: blocksOf(n) },
    String(ans),
    distract.map(String),
    { text: `${n} is ${placeWords(n)}. The ${place} digit is ${ans}.`, visual: blocksOf(n) },
  );
}

function toWords(rng: Rng, three: boolean): Question {
  const n = three ? rng.int(101, 999) : rng.int(20, 99);
  const w = placeWords(n);
  return choiceQuestion(
    rng,
    `tens:words:${n}`,
    { text: `${w}. What number is it?`, say: `${w}. What number is that?` },
    String(n),
    placeDistractors(rng, n, 3),
    { text: `Write the digits in order, biggest place first: ${n}.`, visual: blocksOf(n) },
  );
}

function expanded(n: number): string {
  const h = Math.floor(n / 100) * 100;
  const t = (Math.floor(n / 10) % 10) * 10;
  const o = n % 10;
  return [h, t, o].filter((x) => x > 0).join(' + ');
}

function toExpand(rng: Rng, three: boolean): Question {
  const n = three ? noZeros(rng, 111, 999) : noZeros(rng, 21, 99);
  const form = expanded(n);
  if (rng.next() < 0.5) {
    return choiceQuestion(
      rng,
      `tens:expand:${form}`,
      { text: `${form} = ?`, say: `${form.split('+').join('plus')} is what number?` },
      String(n),
      placeDistractors(rng, n, 3),
      { text: `Put the parts together: ${form} = ${n}.`, visual: blocksOf(n) },
    );
  }
  const digits = String(n).split('').map(Number);
  const wrong = three
    ? [`${digits[0]} + ${digits[1]} + ${digits[2]}`, expanded(swapDigits(n)), `${digits[0] * 100} + ${digits[1]} + ${digits[2] * 10}`, `${digits[0] * 10} + ${digits[1] * 10} + ${digits[2]}`]
    : [`${digits[0]} + ${digits[1]}`, `${digits[1] * 10} + ${digits[0]}`, `${digits[0] * 10} + ${digits[1] * 10}`];
  const opts = unique(wrong.filter((s) => s !== form && !s.includes(' 0') && !s.startsWith('0')));
  return choiceQuestion(
    rng,
    `tens:expand:${n}`,
    { text: `Which is the same as ${n}?` },
    form,
    rng.sample(opts, Math.min(3, opts.length)),
    { text: `${n} is ${placeWords(n)}: ${form}.`, visual: blocksOf(n) },
  );
}

function toValue(rng: Rng): Question {
  let n = rng.int(101, 999);
  const pos = rng.int(0, 2);
  let digits = String(n).split('').map(Number);
  if (digits[pos] === 0) {
    digits[pos] = rng.int(1, 9);
    n = Number(digits.join(''));
    digits = String(n).split('').map(Number);
  }
  const d = digits[pos];
  const ans = d * [100, 10, 1][pos];
  const distract = unique([d, d * 10, d * 100].filter((x) => x !== ans));
  return choiceQuestion(
    rng,
    `tens:value:${n}:${pos}`,
    { text: `What is the ${d} worth in ${n}?`, say: `In ${n}, what is the digit ${d} worth?`, visual: { type: 'big', text: String(n) } },
    String(ans),
    distract.map(String),
    { text: `The ${d} is in the ${['hundreds', 'tens', 'ones'][pos]} place, so it is worth ${ans}. ${n} = ${expanded(n)}.`, visual: blocksOf(n) },
  );
}

function toMoreLess(rng: Rng, by: 10 | 100, three: boolean): Question {
  const more = rng.next() < 0.5;
  const n = three ? rng.int(more ? 101 : 201, more ? 889 : 989) : rng.int(more ? 11 : 20, more ? 89 : 99);
  const ans = more ? n + by : n - by;
  const placeSlip = by === 100 ? (more ? n + 10 : n - 10) : three ? (more ? n + 100 : n - 100) : more ? n + 11 : n - 11;
  const distract = unique([more ? n - by : n + by, more ? n + 1 : n - 1, placeSlip, more ? n + 2 * by : n - 2 * by].filter((x) => x > 0 && x !== ans)).slice(0, 3);
  return choiceQuestion(
    rng,
    `tens:${more ? 'more' : 'less'}:${n}:${by}`,
    { text: `What is ${by} ${more ? 'more' : 'less'} than ${n}?`, visual: three ? { type: 'big', text: String(n) } : blocksOf(n) },
    String(ans),
    distract.map(String),
    {
      text: `${more ? 'Add' : 'Take away'} one ${by === 10 ? 'ten' : 'hundred'}. Only the ${by === 10 ? 'tens' : 'hundreds'} digit changes: ${n} → ${ans}.`,
      visual: blocksOf(ans),
    },
  );
}

function toAddTens(rng: Rng): Question {
  const plus = rng.next() < 0.5;
  let a: number;
  let b: number;
  if (plus) {
    a = rng.int(11, 69);
    b = rng.int(1, Math.floor((99 - a) / 10)) * 10;
  } else if (rng.next() < 0.5) {
    a = rng.int(2, 9) * 10;
    b = rng.int(1, a / 10 - 1) * 10;
  } else {
    a = rng.int(21, 99);
    b = rng.int(1, Math.floor(a / 10) - 1) * 10;
  }
  const ans = plus ? a + b : a - b;
  const op = plus ? '+' : '−';
  return choiceQuestion(
    rng,
    `tens:addtens:${a}${plus ? '+' : '-'}${b}`,
    { text: `${a} ${op} ${b} = ?`, say: `${a} ${plus ? 'plus' : 'minus'} ${b} is what?`, visual: blocksOf(a) },
    String(ans),
    unique([ans + 10, ans - 10, plus ? a + b / 10 : a - b / 10, ans + 1].filter((x) => x >= 0 && x !== ans)).slice(0, 3).map(String),
    {
      text: `${b} is ${b / 10} ten${b === 10 ? '' : 's'}. ${plus ? 'Count on' : 'Count back'} by tens from ${a}: ${Array.from({ length: b / 10 + 1 }, (_, i) => a + (plus ? 10 : -10) * i).join(', ')}.`,
      visual: blocksOf(ans),
    },
  );
}

function toSkip(rng: Rng): Question {
  const by = rng.pick([5, 10, 100]);
  const start = by === 100 ? rng.int(1, 5) * 100 + rng.pick([0, 0, 10, 50]) : by * rng.int(2, 150 / by) + (by === 10 ? rng.pick([0, 100, 200, 300]) : 0);
  const seq = Array.from({ length: 5 }, (_, i) => start + by * i);
  const miss = rng.int(1, 4);
  return choiceQuestion(
    rng,
    `tens:skip:${by}:${start}:${miss}`,
    { text: `Count by ${by}s. What is missing?`, visual: { type: 'row', items: seq.map((v, i) => (i === miss ? '❓' : String(v))) } },
    String(seq[miss]),
    unique([seq[miss] + 1, seq[miss] - 1, seq[miss] + by, seq[miss] + (by === 100 ? 10 : 100)].filter((x) => x > 0 && x !== seq[miss])).slice(0, 3).map(String),
    { text: `Add ${by} each time: ${seq.join(', ')}.`, visual: { type: 'row', items: seq.map(String) } },
  );
}

export const tensAndOnes: Game = {
  id: 'tens-and-ones',
  subject: 'math',
  title: 'Tens & Ones',
  icon: '🧮',
  levels: [
    { grade: 0, name: 'Teen numbers' },
    { grade: 1, name: 'Tens and ones' },
    { grade: 1, name: '10 more, 10 less' },
    { grade: 2, name: 'Hundreds, tens, ones' },
    { grade: 2, name: '10 or 100 more or less' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [3, () => toTeen(rng)],
          [2, () => toTeenOnes(rng)],
          [2, () => toRead(rng, 11, 19)],
          [2, () => toBuild(rng, 11, 19)],
        ]);
      case 1:
        return pickFormat(rng, [
          [3, () => toRead(rng, 20, 99)],
          [2, () => toBuild(rng, 20, 99)],
          [2, () => toHowMany(rng, false)],
          [1, () => toWords(rng, false)],
          [2, () => toExpand(rng, false)],
        ]);
      case 2:
        return pickFormat(rng, [
          [3, () => toMoreLess(rng, 10, false)],
          [2, () => toAddTens(rng)],
          [2, () => toBuild(rng, 20, 99)],
          [1, () => toRead(rng, 20, 99)],
        ]);
      case 3:
        return pickFormat(rng, [
          [3, () => toRead(rng, 100, 999)],
          [2, () => toBuild(rng, 100, 999)],
          [2, () => toExpand(rng, true)],
          [2, () => toValue(rng)],
          [1, () => toWords(rng, true)],
          [1, () => toHowMany(rng, true)],
        ]);
      default:
        return pickFormat(rng, [
          [3, () => toMoreLess(rng, rng.next() < 0.5 ? 10 : 100, true)],
          [2, () => toSkip(rng)],
          [2, () => toExpand(rng, true)],
          [1, () => toBuild(rng, 100, 999)],
        ]);
    }
  },
};
