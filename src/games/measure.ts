import { buildQuestion, choiceQuestion, nearNumbers, pickFormat, unique } from '../engine/question';
import type { CoinName, Game, Question, Rng, Visual } from '../engine/types';
import { countUp } from '../content/mathKit';

// ───────────────────────── Tell Time (1.MD.3, 2.MD.7, 3.MD.1) ─────────────────────────

const MINUTE_SETS = [[0], [0, 30, 30], [0, 15, 30, 45], Array.from({ length: 12 }, (_, i) => i * 5), Array.from({ length: 60 }, (_, i) => i)];

const wrapHour = (h: number) => ((((h - 1) % 12) + 12) % 12) + 1;
const fmt = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;
const clock = (h: number, m: number): Visual => ({ type: 'clock', hour: h, minute: m });

function randTime(rng: Rng, level: number): [number, number] {
  return [rng.int(1, 12), rng.pick(MINUTE_SETS[level])];
}

function timeWords(h: number, m: number): string {
  if (m === 0) return `${h} o'clock`;
  if (m === 30) return `half past ${h}`;
  if (m === 15) return `quarter past ${h}`;
  if (m === 45) return `quarter to ${wrapHour(h + 1)}`;
  return fmt(h, m);
}

/** How to read the clock, step by step. */
function readSteps(h: number, m: number): string {
  if (m === 0) return `The short hand points to ${h}. The long hand points to 12. It is ${h} o'clock: ${fmt(h, m)}.`;
  const hourPart = `The short hand is just past ${h}, so the hour is ${h}.`;
  if (m % 5 === 0) {
    const at = m / 5;
    return `${hourPart} The long hand points to ${at}. Count by 5s: ${countUp(5, m, 5)}. It is ${fmt(h, m)}.`;
  }
  const five = m - (m % 5);
  if (five === 0) return `${hourPart} The long hand is ${m} little marks past the 12. It is ${fmt(h, m)}.`;
  return `${hourPart} Count by 5s to ${five}: ${countUp(5, five, 5)}. Then count on ${m % 5} little marks: ${m}. It is ${fmt(h, m)}.`;
}

/** Common clock-reading mistakes. */
function wrongTimes(rng: Rng, h: number, m: number, level: number): string[] {
  const c: string[] = [];
  if (m === 0) c.push(fmt(12, (h * 5) % 60), fmt(wrapHour(h + 1), 0), fmt(wrapHour(h - 1), 0));
  else {
    if (m % 5 === 0) c.push(fmt(m / 5, (h * 5) % 60));
    c.push(fmt(wrapHour(h + 1), m));
    if (level >= 3) c.push(fmt(h, (m + 5) % 60), fmt(h, (m + 55) % 60));
    if (level >= 4) c.push(fmt(h, (m + 1) % 60), fmt(h, (m + 59) % 60));
    if (level <= 2) c.push(fmt(h, m === 30 ? 0 : 30), fmt(h, m === 15 ? 45 : 15));
  }
  return rng.sample(
    unique(c).filter((x) => x !== fmt(h, m)),
    level === 0 ? 2 : 3,
  );
}

function clkRead(rng: Rng, level: number): Question {
  const [h, m] = randTime(rng, level);
  return choiceQuestion(rng, `clk:read:${fmt(h, m)}`, { text: 'What time is it?', visual: clock(h, m) }, fmt(h, m), wrongTimes(rng, h, m, level), {
    text: readSteps(h, m),
    visual: clock(h, m),
  });
}

function clkFind(rng: Rng, level: number): Question {
  const [h, m] = randTime(rng, level);
  const wrong = wrongTimes(rng, h, m, level).slice(0, 2);
  const info = Object.fromEntries([fmt(h, m), ...wrong].map((t) => {
    const [hh, mm] = t.split(':').map(Number);
    return [t, { visual: clock(hh, mm) }];
  }));
  return choiceQuestion(rng, `clk:find:${fmt(h, m)}`, { text: `Which clock shows ${fmt(h, m)}?`, say: `Which clock shows ${timeWords(h, m)}?` }, fmt(h, m), wrong, {
    text: readSteps(h, m),
    visual: clock(h, m),
  }, info);
}

function clkHands(rng: Rng): Question {
  const h = rng.int(1, 12);
  return choiceQuestion(
    rng,
    `clk:hands:${h}`,
    { text: `The short hand points to ${h}. The long hand points to 12. What time is it?` },
    fmt(h, 0),
    unique([fmt(12, (h * 5) % 60), fmt(wrapHour(h + 1), 0), fmt(h, 30)]).filter((x) => x !== fmt(h, 0)).slice(0, 2),
    { text: `The short hand tells the hour: ${h}. The long hand on 12 means o'clock. ${h}:00.`, visual: clock(h, 0) },
  );
}

function clkWords(rng: Rng, level: number): Question {
  const [h, m] = randTime(rng, Math.max(1, level));
  const right = timeWords(h, m);
  const pool =
    level <= 1
      ? [`${h} o'clock`, `half past ${h}`, `half past ${wrapHour(h - 1)}`, `${wrapHour(h + 1)} o'clock`]
      : [`${h} o'clock`, `half past ${h}`, `quarter past ${h}`, `quarter to ${wrapHour(h + 1)}`, `quarter to ${h}`, `quarter past ${wrapHour(h + 1)}`];
  const wrong = rng.sample(pool.filter((p) => p !== right), level <= 1 ? 2 : 3);
  return choiceQuestion(
    rng,
    `clk:words:${fmt(h, m)}`,
    { text: 'What time is it?', visual: clock(h, m) },
    right,
    wrong,
    {
      text: `${readSteps(h, m)} ${m === 30 ? 'Half past means 30 minutes after the hour.' : m === 15 ? 'Quarter past means 15 minutes after.' : m === 45 ? 'Quarter to means 15 minutes before the next hour.' : ''}`.trim(),
      visual: clock(h, m),
    },
    Object.fromEntries([right, ...wrong].map((w) => [w, { say: w }])),
  );
}

const LATER: number[][] = [[60], [60], [60, 30], [60, 30, 15, 120], [10, 20, 25, 35, 45, 90]];

function durationWords(d: number): string {
  if (d === 60) return '1 hour';
  if (d === 120) return '2 hours';
  if (d === 90) return '1 hour and 30 minutes';
  return `${d} minutes`;
}

function clkLater(rng: Rng, level: number): Question {
  const [h, m] = randTime(rng, level);
  const d = rng.pick(LATER[level]);
  const total = h * 60 + m + d;
  const h2 = wrapHour(Math.floor(total / 60));
  const m2 = total % 60;
  const right = fmt(h2, m2);
  const wrong = unique([
    fmt(h, (m + d) % 60),
    fmt(wrapHour(h2 + 1), m2),
    fmt(wrapHour(h2 - 1), m2),
    fmt(h2, (m2 + 5) % 60),
    fmt(h2, (m2 + 55) % 60),
  ]).filter((x) => x !== right);
  return choiceQuestion(
    rng,
    `clk:later:${fmt(h, m)}+${d}`,
    { text: `It is ${fmt(h, m)}. What time will it be ${durationWords(d)} later?`, visual: clock(h, m) },
    right,
    rng.sample(wrong, 3),
    {
      text: d >= 60 && d % 60 === 0
        ? `Move the hour ahead ${d / 60}: ${fmt(h, m)} → ${right}. The minutes stay the same.`
        : `Count on ${d} minutes from ${fmt(h, m)}${m + d >= 60 ? `. Passing the 12 starts a new hour` : ''}: ${right}.`,
      visual: clock(h2, m2),
    },
  );
}

function clkElapsed(rng: Rng): Question {
  const h = rng.int(1, 11);
  const m1 = rng.int(0, 8) * 5;
  const m2 = rng.int(m1 / 5 + 2, 11) * 5 + rng.pick([0, 0, 2, 3]);
  const d = m2 - m1;
  return choiceQuestion(
    rng,
    `clk:elapsed:${fmt(h, m1)}-${fmt(h, m2)}`,
    { text: `How many minutes from ${fmt(h, m1)} to ${fmt(h, m2)}?`, visual: clock(h, m2) },
    String(d),
    nearNumbers(rng, d, 3, [5, 10, 1], 1, 59),
    { text: `Count on from ${m1} minutes to ${m2} minutes: ${m2} − ${m1} = ${d} minutes.`, visual: clock(h, m2) },
  );
}

function clkFives(rng: Rng): Question {
  const at = rng.int(1, 11);
  const m = at * 5;
  return choiceQuestion(
    rng,
    `clk:fives:${at}`,
    { text: `The long hand points to ${at}. How many minutes past the hour?`, visual: clock(12, m) },
    String(m),
    unique([at, m + 5, m - 5, at * 10].filter((x) => x > 0 && x !== m)).slice(0, 3).map(String),
    { text: `Each number on the clock is 5 minutes. Count by 5s: ${countUp(5, m, 5)}.`, visual: clock(12, m) },
  );
}

const DAY: { e: string; what: string; ampm: 'AM' | 'PM'; time: string }[] = [
  { e: '🥣', what: 'Eat breakfast', ampm: 'AM', time: '7:00' },
  { e: '🚌', what: 'Ride the bus to school', ampm: 'AM', time: '8:00' },
  { e: '🌅', what: 'Wake up', ampm: 'AM', time: '6:30' },
  { e: '📚', what: 'Start school', ampm: 'AM', time: '8:30' },
  { e: '🍽️', what: 'Eat dinner', ampm: 'PM', time: '6:00' },
  { e: '🛁', what: 'Take a bath', ampm: 'PM', time: '7:00' },
  { e: '🌙', what: 'Go to bed', ampm: 'PM', time: '8:00' },
  { e: '⚽', what: 'Soccer after school', ampm: 'PM', time: '4:00' },
  { e: '🥪', what: 'Eat lunch', ampm: 'PM', time: '12:30' },
  { e: '🏠', what: 'Come home from school', ampm: 'PM', time: '3:30' },
];

function clkAmPm(rng: Rng): Question {
  const d = rng.pick(DAY);
  return choiceQuestion(
    rng,
    `clk:ampm:${d.e}`,
    { text: `${d.what} at ${d.time}. AM or PM?`, visual: { type: 'big', text: d.e } },
    d.ampm,
    [d.ampm === 'AM' ? 'PM' : 'AM'],
    { text: `AM is from midnight to noon (morning). PM is from noon to midnight (afternoon and night). ${d.what} at ${d.time} is ${d.ampm}.` },
    { AM: { say: 'A M', small: 'morning' }, PM: { say: 'P M', small: 'after noon' } },
  );
}

export const clockGame: Game = {
  id: 'clock',
  subject: 'math',
  title: 'Tell Time',
  icon: '🕐',
  levels: [
    { grade: 1, name: "O'clock" },
    { grade: 1, name: 'Half past' },
    { grade: 2, name: 'Quarter hours' },
    { grade: 2, name: 'Five minutes' },
    { grade: 3, name: 'To the minute' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [3, () => clkRead(rng, 0)],
          [2, () => clkFind(rng, 0)],
          [2, () => clkHands(rng)],
        ]);
      case 1:
        return pickFormat(rng, [
          [3, () => clkRead(rng, 1)],
          [2, () => clkFind(rng, 1)],
          [2, () => clkWords(rng, 1)],
          [1, () => clkLater(rng, 1)],
        ]);
      case 2:
        return pickFormat(rng, [
          [3, () => clkRead(rng, 2)],
          [2, () => clkFind(rng, 2)],
          [2, () => clkWords(rng, 2)],
          [1, () => clkLater(rng, 2)],
        ]);
      case 3:
        return pickFormat(rng, [
          [3, () => clkRead(rng, 3)],
          [2, () => clkFind(rng, 3)],
          [2, () => clkLater(rng, 3)],
          [1, () => clkFives(rng)],
          [1, () => clkAmPm(rng)],
        ]);
      default:
        return pickFormat(rng, [
          [3, () => clkRead(rng, 4)],
          [2, () => clkFind(rng, 4)],
          [2, () => clkLater(rng, 4)],
          [2, () => clkElapsed(rng)],
        ]);
    }
  },
};

// ───────────────────────── Coins (1st-grade coin ID, 2.MD.8) ─────────────────────────

const CENTS: Record<CoinName, number> = { penny: 1, nickel: 5, dime: 10, quarter: 25 };
const COINS: CoinName[] = ['penny', 'nickel', 'dime', 'quarter'];
const PLURAL: Record<CoinName, string> = { penny: 'pennies', nickel: 'nickels', dime: 'dimes', quarter: 'quarters' };
const c = (n: number) => `${n}¢`;
const centsSay = (n: number) => `${n} ${n === 1 ? 'cent' : 'cents'}`;

function total(coins: CoinName[]): number {
  return coins.reduce((s, x) => s + CENTS[x], 0);
}

/** Biggest coins first, as you'd count them. */
function sortCoins(coins: CoinName[]): CoinName[] {
  return [...coins].sort((a, b) => CENTS[b] - CENTS[a]);
}

function countOn(coins: CoinName[]): string {
  let s = 0;
  return sortCoins(coins)
    .map((x) => (s += CENTS[x]))
    .join(', ');
}

function greedy(amount: number, units: CoinName[]): CoinName[] {
  const out: CoinName[] = [];
  let left = amount;
  for (const u of [...units].sort((a, b) => CENTS[b] - CENTS[a])) {
    while (left >= CENTS[u]) {
      out.push(u);
      left -= CENTS[u];
    }
  }
  return out;
}

function moneyChoices(rng: Rng, ans: number, coins: CoinName[], n = 3): string[] {
  // Counting coins instead of cents is the classic mistake, so include it when it differs.
  const out: number[] = coins.length !== ans ? [coins.length] : [];
  for (const x of rng.shuffle([ans + 1, ans - 1, ans + 5, ans - 5, ans + 10, ans - 10])) if (out.length < n && x > 0 && !out.includes(x)) out.push(x);
  return out.map(c);
}

/** What to look for on each coin (1.MD coin recognition): color, size, and the person on the front. */
const LOOK: Record<CoinName, string> = {
  penny: 'brown, the color of copper. It has Abraham Lincoln on it',
  nickel: 'silver and bigger than a penny. It has Thomas Jefferson on it',
  dime: 'the smallest coin. It is silver and has Franklin D. Roosevelt on it',
  quarter: 'the biggest coin. It is silver and has George Washington on it',
};
const plain = (coins: CoinName[]): Visual => ({ type: 'coins', coins, show: 'plain' });
const PERSON: Record<CoinName, string> = { penny: 'Lincoln', nickel: 'Jefferson', dime: 'Roosevelt', quarter: 'Washington' };

/** "Which coin is a dime?" with coin photos and no printed names or values. */
function coinLook(rng: Rng): Question {
  const coin = rng.pick(COINS);
  return choiceQuestion(
    rng,
    `coin:look:${coin}`,
    { text: `Which coin is a ${coin}?` },
    coin,
    COINS.filter((x) => x !== coin),
    { text: `A ${coin} is ${LOOK[coin]}.`, visual: { type: 'coins', coins: [coin], show: 'name' } },
    Object.fromEntries(COINS.map((x) => [x, { visual: plain([x]) }])),
  );
}

/** "What is this coin called?" from its look. */
function coinCalled(rng: Rng): Question {
  const coin = rng.pick(COINS);
  const wrong = rng.sample(COINS.filter((x) => x !== coin), 2);
  return choiceQuestion(
    rng,
    `coin:called:${coin}:${[...wrong].sort().join(',')}`,
    { text: 'What is this coin called?', visual: plain([coin]) },
    coin,
    wrong,
    { text: `This is a ${coin}. A ${coin} is ${LOOK[coin]}. It is worth ${centsSay(CENTS[coin])}.`, visual: { type: 'coins', coins: [coin], show: 'value' } },
    Object.fromEntries(COINS.map((x) => [x, { say: x }])),
  );
}

/** Count coins drawn as they really look, so the child must know each coin (2.MD.8). */
function coinCountPlain(rng: Rng, kinds: CoinName[], maxTotal: number): Question {
  const coins = randomCoins(rng, kinds, 5, maxTotal);
  const ans = total(coins);
  return choiceQuestion(
    rng,
    `coin:plain:${coins.map((x) => x[0]).join('')}`,
    { text: 'How much money?', say: 'Look at each coin. How much money is there?', visual: plain(rng.shuffle(coins)) },
    c(ans),
    moneyChoices(rng, ans, coins),
    {
      text: `Find each coin: ${[...new Set(coins)].map((x) => `${x} (${PERSON[x]}) ${c(CENTS[x])}`).join(', ')}. Start with the biggest and count on: ${countOn(coins)}. That is ${c(ans)}.`,
      visual: { type: 'coins', coins, show: 'value' },
    },
  );
}

function coinValue(rng: Rng): Question {
  const coin = rng.pick(COINS);
  return choiceQuestion(
    rng,
    `coin:value:${coin}`,
    { text: `How much is a ${coin} worth?`, visual: { type: 'coins', coins: [coin], show: 'name' } },
    c(CENTS[coin]),
    COINS.filter((x) => x !== coin).map((x) => c(CENTS[x])),
    { text: `A ${coin} is worth ${centsSay(CENTS[coin])}. Penny 1¢, nickel 5¢, dime 10¢, quarter 25¢.`, visual: { type: 'coins', coins: COINS, show: 'value' } },
    Object.fromEntries(COINS.map((x) => [c(CENTS[x]), { say: centsSay(CENTS[x]) }])),
  );
}

function coinName(rng: Rng): Question {
  const coin = rng.pick(COINS);
  return choiceQuestion(
    rng,
    `coin:name:${coin}`,
    { text: `Which coin is worth ${c(CENTS[coin])}?`, say: `Which coin is worth ${centsSay(CENTS[coin])}?` },
    coin,
    COINS.filter((x) => x !== coin),
    { text: `A ${coin} is worth ${centsSay(CENTS[coin])}.`, visual: { type: 'coins', coins: [coin], show: 'name' } },
    Object.fromEntries(COINS.map((x) => [x, { say: x }])),
  );
}

function coinMost(rng: Rng): Question {
  const most = rng.next() < 0.6;
  const set = rng.sample(COINS, rng.pick([2, 3]));
  const ans = (most ? sortCoins(set) : sortCoins(set).reverse())[0];
  return choiceQuestion(
    rng,
    `coin:${most ? 'most' : 'least'}:${[...set].sort().join(',')}`,
    { text: `Which coin is worth the ${most ? 'most' : 'least'}?` },
    ans,
    set.filter((x) => x !== ans),
    {
      text: `${sortCoins(set).map((x) => `${x} ${c(CENTS[x])}`).join(', ')}. The ${ans} is worth the ${most ? 'most' : 'least'}.${set.includes('dime') && set.includes('nickel') ? ' A dime is small, but it is worth more than a nickel!' : ''}`,
      visual: { type: 'coins', coins: sortCoins(set), show: 'value' },
    },
    Object.fromEntries(set.map((x) => [x, { visual: { type: 'coins', coins: [x], show: 'name' } as Visual, say: x }])),
  );
}

function coinCountSame(rng: Rng): Question {
  const coin = rng.pick(['penny', 'nickel', 'dime', 'nickel', 'dime'] as CoinName[]);
  const n = rng.int(2, coin === 'penny' ? 9 : 8);
  const coins = Array.from({ length: n }, () => coin);
  const ans = n * CENTS[coin];
  const wrong = moneyChoices(rng, ans, coins);
  return choiceQuestion(
    rng,
    `coin:same:${coin}${n}`,
    { text: 'How much money?', visual: { type: 'coins', coins, show: 'name' } },
    c(ans),
    wrong,
    { text: `Each ${coin} is ${c(CENTS[coin])}. Count by ${CENTS[coin] === 1 ? 'ones' : `${CENTS[coin]}s`}: ${countOn(coins)}. That is ${c(ans)}.`, visual: { type: 'coins', coins, show: 'value' } },
  );
}

function randomCoins(rng: Rng, kinds: CoinName[], maxCoins: number, maxTotal: number): CoinName[] {
  for (let i = 0; i < 50; i++) {
    const n = rng.int(2, maxCoins);
    const coins = Array.from({ length: n }, () => rng.pick(kinds));
    if (new Set(coins).size >= 2 && total(coins) <= maxTotal) return sortCoins(coins);
  }
  return sortCoins([kinds[0], kinds[kinds.length - 1]]);
}

function coinCountMixed(rng: Rng, kinds: CoinName[], maxTotal: number): Question {
  const coins = randomCoins(rng, kinds, 6, maxTotal);
  const ans = total(coins);
  const shuffled = rng.shuffle(coins);
  const wrong = moneyChoices(rng, ans, coins);
  return choiceQuestion(
    rng,
    `coin:mixed:${coins.map((x) => x[0]).join('')}`,
    { text: 'How much money?', visual: { type: 'coins', coins: shuffled, show: 'name' } },
    c(ans),
    wrong,
    { text: `Start with the biggest coins and count on: ${countOn(coins)}. That is ${c(ans)}.`, visual: { type: 'coins', coins, show: 'value' } },
  );
}

function coinMake(rng: Rng, level: number): Question {
  const kinds: CoinName[] = level === 1 ? rng.pick([['dime', 'penny'], ['nickel', 'penny']] as CoinName[][]) : level === 2 ? ['dime', 'nickel', 'penny'] : ['quarter', 'dime', 'nickel', 'penny'];
  let amount = 0;
  for (let i = 0; i < 50; i++) {
    amount = level === 1 ? rng.int(6, 45) : level === 2 ? rng.int(11, 60) : rng.int(26, 99);
    if (greedy(amount, kinds).length <= (level === 1 ? 7 : 8)) break;
  }
  const best = greedy(amount, kinds);
  return buildQuestion(
    `coin:make:${amount}:${kinds.map((k) => k[0]).join('')}`,
    { text: `Make ${c(amount)}`, say: `Make ${centsSay(amount)} with coins.` },
    'coins',
    kinds.map((k) => ({ value: CENTS[k], label: k })),
    amount,
    { text: `Use big coins first, then small ones: ${countOn(best)}. That makes ${c(amount)}.`, visual: { type: 'coins', coins: best, show: 'value' } },
  );
}

function coinHowMany(rng: Rng, level: number): Question {
  const opts: [CoinName, number][] =
    level <= 1
      ? [['nickel', 10], ['nickel', 15], ['nickel', 20], ['nickel', 25], ['dime', 20], ['dime', 30], ['dime', 50], ['penny', 5], ['penny', 10], ['nickel', 30], ['dime', 40]]
      : [['quarter', 50], ['quarter', 75], ['quarter', 100], ['dime', 100], ['nickel', 50], ['dime', 70], ['nickel', 100], ['quarter', 25]];
  const [coin, amt] = rng.pick(opts);
  const ans = amt / CENTS[coin];
  const amtText = amt === 100 ? '$1' : c(amt);
  return choiceQuestion(
    rng,
    `coin:howmany:${coin}${amt}`,
    { text: `How many ${PLURAL[coin]} make ${amtText}?`, say: `How many ${PLURAL[coin]} make ${amt === 100 ? 'one dollar' : centsSay(amt)}?` },
    String(ans),
    nearNumbers(rng, ans, 3, [1, 2, 5], 1),
    { text: `Count by ${CENTS[coin]}s until you reach ${amt}: ${countUp(CENTS[coin], amt, CENTS[coin])}. That is ${ans} ${ans === 1 ? coin : PLURAL[coin]}.`, visual: { type: 'coins', coins: Array.from({ length: Math.min(ans, 12) }, () => coin), show: 'value' } },
  );
}

function coinCompare(rng: Rng, kinds: CoinName[], maxTotal: number): Question {
  let a = randomCoins(rng, kinds, 5, maxTotal);
  let b = randomCoins(rng, kinds, 5, maxTotal);
  for (let i = 0; i < 20 && total(a) === total(b); i++) b = randomCoins(rng, kinds, 5, maxTotal);
  if (total(a) === total(b)) {
    a = ['dime', 'penny'];
    b = ['nickel', 'nickel', 'penny', 'penny'];
  }
  const [ta, tb] = [total(a), total(b)];
  const more = rng.next() < 0.6;
  const ans = more ? Math.max(ta, tb) : Math.min(ta, tb);
  const trick = (a.length > b.length && ta < tb) || (b.length > a.length && tb < ta);
  return choiceQuestion(
    rng,
    `coin:compare:${a.map((x) => x[0]).join('')}-${b.map((x) => x[0]).join('')}${more ? '+' : '-'}`,
    { text: `Which has ${more ? 'more' : 'less'} money?` },
    c(ans),
    [c(ans === ta ? tb : ta)],
    { text: `Count each: ${countOn(a)} is ${c(ta)}. ${countOn(b)} is ${c(tb)}. ${c(ans)} is ${more ? 'more' : 'less'}.${trick ? ' More coins does not always mean more money!' : ''}` },
    { [c(ta)]: { visual: { type: 'coins', coins: a, show: 'value' } }, [c(tb)]: { visual: { type: 'coins', coins: b, show: 'value' } } },
  );
}

const SHOP: { e: string; what: string }[] = [
  { e: '🍎', what: 'apple' },
  { e: '🍪', what: 'cookie' },
  { e: '🧃', what: 'juice box' },
  { e: '🍭', what: 'lollipop' },
  { e: '✏️', what: 'pencil' },
  { e: '🎈', what: 'balloon' },
  { e: '🍌', what: 'banana' },
  { e: '🧸', what: 'teddy bear' },
];

function coinEnough(rng: Rng): Question {
  const item = rng.pick(SHOP);
  const coins = randomCoins(rng, ['quarter', 'dime', 'nickel', 'penny'], 5, 99);
  const have = total(coins);
  const price = Math.max(5, have + rng.pick([-10, -5, -2, 0, 2, 5, 10]));
  const yes = have >= price;
  return choiceQuestion(
    rng,
    `coin:enough:${item.e}${price}:${coins.map((x) => x[0]).join('')}`,
    { text: `The ${item.what} costs ${c(price)}. Do you have enough?`, say: `The ${item.what} costs ${centsSay(price)}. Do you have enough money?`, visual: { type: 'coins', coins: rng.shuffle(coins), show: 'name' } },
    yes ? 'Yes' : 'No',
    [yes ? 'No' : 'Yes'],
    { text: `Count the coins: ${countOn(coins)}. You have ${c(have)}. ${have === price ? 'That is exactly enough!' : yes ? `${c(have)} is more than ${c(price)}, so yes.` : `${c(have)} is less than ${c(price)}, so no.`}`, visual: { type: 'coins', coins, show: 'value' } },
    { Yes: { say: 'yes' }, No: { say: 'no' } },
  );
}

function coinLeft(rng: Rng): Question {
  const item = rng.pick(SHOP);
  const have = rng.pick([25, 50, 75, 100]);
  const price = rng.int(1, have / 5 - 1) * 5 + rng.pick([0, 0, 1, 2, 3, 4]);
  const ans = have - price;
  const haveText = have === 100 ? '$1' : c(have);
  return choiceQuestion(
    rng,
    `coin:left:${item.e}${price}:${have}`,
    { text: `You have ${haveText}. You buy a ${item.e} for ${c(price)}. How much is left?`, say: `You have ${have === 100 ? 'one dollar' : centsSay(have)}. You buy a ${item.what} for ${centsSay(price)}. How much money is left?` },
    c(ans),
    nearNumbers(rng, ans, 3, [5, 10, 1], 0).map((x) => c(Number(x))),
    { text: `Count up from ${c(price)} to ${c(have)}: that is ${c(ans)}. ${have} − ${price} = ${ans}.` },
  );
}

export const coinsGame: Game = {
  id: 'coins',
  subject: 'math',
  title: 'Coins',
  icon: '🪙',
  levels: [
    { grade: 1, name: 'Coin names and values' },
    { grade: 1, name: 'Count same coins' },
    { grade: 2, name: 'Count mixed coins' },
    { grade: 2, name: 'Quarters and shopping' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [3, () => coinValue(rng)],
          [2, () => coinName(rng)],
          [3, () => coinLook(rng)],
          [2, () => coinCalled(rng)],
          [2, () => coinMost(rng)],
        ]);
      case 1:
        return pickFormat(rng, [
          [3, () => coinCountSame(rng)],
          [2, () => coinMake(rng, 1)],
          [2, () => coinHowMany(rng, 1)],
          [1, () => coinMost(rng)],
          [1, () => coinCalled(rng)],
        ]);
      case 2:
        return pickFormat(rng, [
          [3, () => coinCountMixed(rng, ['dime', 'nickel', 'penny'], 60)],
          [2, () => coinCountPlain(rng, ['dime', 'nickel', 'penny'], 60)],
          [2, () => coinMake(rng, 2)],
          [2, () => coinCompare(rng, ['dime', 'nickel', 'penny'], 60)],
        ]);
      default:
        return pickFormat(rng, [
          [3, () => coinCountMixed(rng, ['quarter', 'dime', 'nickel', 'penny'], 99)],
          [2, () => coinCountPlain(rng, ['quarter', 'dime', 'nickel', 'penny'], 99)],
          [2, () => coinMake(rng, 3)],
          [2, () => coinEnough(rng)],
          [1, () => coinLeft(rng)],
          [1, () => coinHowMany(rng, 3)],
          [1, () => coinCompare(rng, ['quarter', 'dime', 'nickel', 'penny'], 99)],
        ]);
    }
  },
};
