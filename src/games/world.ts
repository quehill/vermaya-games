import { choiceQuestion, pickFormat, sortQuestion, type ChoiceInfo } from '../engine/question';
import type { Game, Prompt, Question, Rng, SequenceQuestion } from '../engine/types';
import {
  BLOCKS_LIGHT,
  CHANGE_ANSWERS,
  CHANGES,
  DARK_THINGS,
  DAY_THINGS,
  FORCE_SCENES,
  JOBS,
  LIGHT_MAKERS,
  LOUD,
  MAGNETIC,
  MATERIALS,
  NIGHT_THINGS,
  NOT_COOLING,
  NOT_MAGNETIC,
  NOT_WARMING,
  PROPERTY_PAIRS,
  PULLS,
  PUSHES,
  QUIET,
  SEASONS,
  SEE_THROUGH,
  SENSES,
  SHADE_MAKERS,
  SOUND_MAKERS,
  STATES,
  SUN_OBJECTS,
  UNDO,
  VIBRATORS,
  WEATHERS,
  WEATHER_WORDS,
  type Thing,
} from '../content/world';

const names = (things: Thing[]): Record<string, ChoiceInfo> => Object.fromEntries(things.map((t) => [t.e, t.n]));
const spoken = (labels: string[]): Record<string, ChoiceInfo> => Object.fromEntries(labels.map((l) => [l, { say: l }]));
const sortedKey = (things: Thing[]) => things.map((t) => t.e).sort().join('');
const a = (word: string) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const big = (t: Thing) => ({ type: 'big' as const, text: t.e, caption: t.n });

interface Group {
  label: string;
  info: ChoiceInfo;
  /** Name used in the explanation. */
  name: string;
  items: Thing[];
}

/** Sort 2-3 items from each group into bins. */
function binSort(rng: Rng, keyPrefix: string, prompt: Prompt, groups: Group[], why = ''): Question {
  const per = groups.length >= 3 ? () => 2 : () => rng.int(2, 3);
  const parts = groups.map((g) => ({ g, items: rng.sample(g.items, Math.min(per(), g.items.length)) }));
  const all = parts.flatMap((p) => p.items);
  return sortQuestion(
    rng,
    `${keyPrefix}:${sortedKey(all)}`,
    prompt,
    groups.map((g) => ({ label: g.label, info: g.info })),
    parts.flatMap((p) => p.items.map((t) => ({ label: t.e, bin: p.g.label, info: t.n }))),
    {
      text: `${why ? why + ' ' : ''}${parts.map((p) => `${p.g.name}: ${p.items.map((t) => t.n).join(', ')}`).join('. ')}.`,
      visual: { type: 'row', items: parts.flatMap((p, i) => [...(i ? ['|'] : []), ...p.items.map((t) => t.e)]) },
    },
  );
}

// ---------- Level 0: weather ----------

const weatherInfo = Object.fromEntries(WEATHERS.map((w) => [w.e, { small: w.n, say: w.n }]));

function wearFor(rng: Rng): Question {
  const w = rng.pick(WEATHERS);
  const item = rng.pick(w.gear);
  const wrong = WEATHERS.filter((o) => o !== w).map((o) => rng.pick(o.gear));
  return choiceQuestion(
    rng,
    `wo:wear:${w.id}:${item.e}`,
    { text: `It is ${w.n}. What should you wear or bring?`, visual: { type: 'big', text: w.e, caption: w.n } },
    item.e,
    wrong.map((t) => t.e),
    { text: `Things for a ${w.n} day: ${w.gear.map((t) => t.n).join(', ')}.`, visual: { type: 'row', items: [w.e, '➡️', ...w.gear.map((t) => t.e)] } },
    names([item, ...wrong]),
  );
}

function weatherFor(rng: Rng): Question {
  const w = rng.pick(WEATHERS);
  const item = rng.pick(w.gear);
  return choiceQuestion(
    rng,
    `wo:weather:${item.e}`,
    { text: `What weather do you need the ${item.n} for?`, visual: big(item) },
    w.e,
    WEATHERS.filter((o) => o !== w).map((o) => o.e),
    { text: `You need the ${item.n} when it is ${w.n}.`, visual: { type: 'big', text: `${item.e} ${w.e}`, caption: w.n } },
    weatherInfo,
  );
}

function weatherSort(rng: Rng): Question {
  const ws = rng.next() < 0.4 ? WEATHERS : rng.sample(WEATHERS, 2);
  return binSort(
    rng,
    'wo:wxsort',
    { text: 'What goes with each kind of weather?' },
    ws.map((w) => ({ label: w.e, info: { small: w.n, say: w.n }, name: `${w.n} days`, items: w.gear })),
  );
}

function weatherWord(rng: Rng): Question {
  const [answer, ...wrong] = rng.sample(WEATHER_WORDS, 3);
  return choiceQuestion(
    rng,
    `wo:wxword:${answer.n}:${sortedKey(wrong)}`,
    { text: `Which picture shows ${answer.n} weather?` },
    answer.e,
    wrong.map((t) => t.e),
    { text: `${answer.e} means ${answer.n}.`, visual: big(answer) },
  );
}

// ---------- Level 1: day, night and the sun ----------

const dayNightInfo: Record<string, ChoiceInfo> = {
  '☀️': { small: 'Day', say: 'day' },
  '🌙': { small: 'Night', say: 'night' },
};

function dayOrNight(rng: Rng): Question {
  const day = rng.next() < 0.5;
  const t = rng.pick(day ? DAY_THINGS : NIGHT_THINGS);
  return choiceQuestion(
    rng,
    `wo:daynight:${t.e}`,
    { text: `${t.n[0].toUpperCase()}${t.n.slice(1)}. Is it day or night?`, visual: big(t) },
    day ? '☀️' : '🌙',
    [day ? '🌙' : '☀️'],
    {
      text: `${t.n[0].toUpperCase()}${t.n.slice(1)}: that happens ${day ? 'in the day, when the sun is up' : 'at night, when the sun is down'}.`,
      visual: { type: 'big', text: `${t.e} ${day ? '☀️' : '🌙'}` },
    },
    dayNightInfo,
  );
}

function dayNightSort(rng: Rng): Question {
  return binSort(rng, 'wo:dnsort', { text: 'Day or night? Sort them.' }, [
    { label: '☀️', info: dayNightInfo['☀️'], name: 'Day', items: DAY_THINGS },
    { label: '🌙', info: dayNightInfo['🌙'], name: 'Night', items: NIGHT_THINGS },
  ]);
}

function sunOrShade(rng: Rng): Question {
  const o = rng.pick(SUN_OBJECTS);
  const sun = `☀️${o.e}`;
  const shade = `🌳${o.e}`;
  return choiceQuestion(
    rng,
    `wo:sunshade:${o.e}`,
    { text: o.melts ? `Which ${o.n} melts first?` : `Which ${o.n} gets warmer?` },
    sun,
    [shade],
    {
      text: `Sunlight warms the Earth. The ${o.n} in the sun gets warmer${o.melts ? ' and melts first' : ''}. Shade blocks some sunlight.`,
      visual: { type: 'row', items: ['☀️', '➡️', o.e] },
    },
    { [sun]: { small: 'in the sun', say: 'in the sun' }, [shade]: { small: 'in the shade', say: 'in the shade' } },
  );
}

function whatWarms(rng: Rng): Question {
  const wrong = rng.sample(NOT_WARMING, 2);
  return choiceQuestion(
    rng,
    `wo:warms:${sortedKey(wrong)}`,
    { text: 'What warms the land, the water, and the air?' },
    '☀️',
    wrong.map((t) => t.e),
    { text: 'The sun! Sunlight warms the land, the water, and the air.', visual: { type: 'big', text: '☀️', caption: 'sun' } },
    { ...names(wrong), '☀️': 'sun' },
  );
}

function stayCool(rng: Rng): Question {
  const answer = rng.pick(SHADE_MAKERS);
  const wrong = rng.sample(NOT_COOLING, 2);
  return choiceQuestion(
    rng,
    `wo:cool:${answer.e}:${sortedKey(wrong)}`,
    { text: 'It is hot and sunny. What helps you stay cool?', visual: { type: 'big', text: '☀️🥵' } },
    answer.e,
    wrong.map((t) => t.e),
    { text: `${cap(a(answer.n))} makes shade. Shade blocks sunlight, so it is cooler.`, visual: big(answer) },
    names([answer, ...wrong]),
  );
}

// ---------- Level 2: push and pull ----------

const PUSH_PULL = ['Push', 'Pull'];

function pushOrPull(rng: Rng): Question {
  const push = rng.next() < 0.5;
  const t = rng.pick(push ? PUSHES : PULLS);
  return choiceQuestion(
    rng,
    `wo:pushpull:${t.e}`,
    { text: `${t.n[0].toUpperCase()}${t.n.slice(1)}. Is it a push or a pull?`, visual: big(t) },
    push ? 'Push' : 'Pull',
    PUSH_PULL,
    {
      text: push ? `To ${t.n}, you push it away from you.` : `To ${t.n}, you pull it toward you.`,
      visual: big(t),
    },
    spoken(PUSH_PULL),
  );
}

function pushPullSort(rng: Rng): Question {
  return binSort(
    rng,
    'wo:ppsort',
    { text: 'Push or pull? Sort them.' },
    [
      { label: 'Push', info: { say: 'push' }, name: 'Push', items: PUSHES },
      { label: 'Pull', info: { say: 'pull' }, name: 'Pull', items: PULLS },
    ],
    'A push moves things away from you. A pull moves things toward you.',
  );
}

const FASTER = 'It goes faster and farther.';
const SLOWER = 'It goes slower and not as far.';
const NO_MOVE = 'It does not move at all.';

function harderSofter(rng: Rng): Question {
  const s = rng.pick(FORCE_SCENES);
  const hard = rng.next() < 0.5;
  return choiceQuestion(
    rng,
    `wo:force:${s.e}:${hard ? 'hard' : 'soft'}`,
    { text: `You ${s.act} ${hard ? 'harder' : 'very gently'}. What happens?`, visual: { type: 'big', text: s.e } },
    hard ? FASTER : SLOWER,
    [hard ? SLOWER : FASTER, NO_MOVE],
    {
      text: hard ? 'A bigger push or pull makes things go faster and farther.' : 'A small push or pull makes things go slower and not as far.',
      visual: { type: 'big', text: s.e },
    },
    spoken([FASTER, SLOWER, NO_MOVE]),
  );
}

function makeItMove(rng: Rng): Question {
  const push = rng.next() < 0.5;
  const t = rng.pick(push ? PUSHES : PULLS);
  const answer = push ? 'Give it a push' : 'Give it a pull';
  const wrong = rng.sample(['Look at it', 'Ask it to move', 'Wait a long time', 'Clap your hands'], 2);
  return choiceQuestion(
    rng,
    `wo:move:${t.e}`,
    { text: `You want to ${t.n}. What do you do?`, visual: big(t) },
    answer,
    wrong,
    { text: `Things only start to move when something pushes or pulls them. To ${t.n}, ${push ? 'push' : 'pull'}!`, visual: big(t) },
    spoken([answer, ...wrong]),
  );
}

// ---------- Level 3: seasons ----------

const seasonInfo = Object.fromEntries(SEASONS.map((s) => [s.e, { small: s.n, say: s.n }]));

function whichSeason(rng: Rng): Question {
  const season = rng.pick(SEASONS);
  const t = rng.pick(season.things);
  const wrong = rng.sample(
    SEASONS.filter((s) => s !== season),
    2,
  );
  return choiceQuestion(
    rng,
    `wo:season:${t.e}`,
    { text: `${t.n[0].toUpperCase()}${t.n.slice(1)}. Which season is it?`, visual: big(t) },
    season.e,
    wrong.map((s) => s.e),
    { text: `${t.n[0].toUpperCase()}${t.n.slice(1)}: that is ${season.n}!`, visual: { type: 'big', text: `${t.e} ${season.e}`, caption: season.n } },
    seasonInfo,
  );
}

function seasonSort(rng: Rng): Question {
  const ss = rng.sample(SEASONS, rng.next() < 0.4 ? 3 : 2);
  return binSort(
    rng,
    'wo:ssort',
    { text: 'Sort them by season.' },
    ss.map((s) => ({ label: s.e, info: { small: s.n, say: s.n }, name: s.n, items: s.things })),
  );
}

function seasonOrder(rng: Rng): SequenceQuestion {
  const start = rng.int(0, 3);
  const order = [0, 1, 2, 3].map((k) => SEASONS[(start + k) % 4]);
  return {
    kind: 'sequence',
    key: `wo:sorder:${order[0].n}`,
    format: 'wo:sorder',
    prompt: { text: `Start with ${order[0].n}. Put the seasons in order.` },
    tiles: rng.shuffle(order).map((s, i) => ({ id: `t${i}`, label: s.e, small: s.n, say: s.n })),
    answer: order.map((s) => s.e),
    explain: {
      text: `The seasons go around and around: spring, summer, fall, winter, then spring again.`,
      visual: { type: 'row', items: order.map((s) => s.e) },
    },
  };
}

function seasonNext(rng: Rng): Question {
  const i = rng.int(0, 3);
  const after = rng.next() < 0.6;
  const answer = SEASONS[(i + (after ? 1 : 3)) % 4];
  const wrong = SEASONS.filter((s) => s !== answer && s !== SEASONS[i]);
  return choiceQuestion(
    rng,
    `wo:${after ? 'after' : 'before'}:${SEASONS[i].n}`,
    { text: `Which season comes ${after ? 'after' : 'before'} ${SEASONS[i].n}?`, visual: { type: 'big', text: SEASONS[i].e, caption: SEASONS[i].n } },
    answer.e,
    wrong.map((s) => s.e),
    { text: 'The seasons go: spring, summer, fall, winter, and around again.', visual: { type: 'row', items: SEASONS.map((s) => s.e) } },
    seasonInfo,
  );
}

// ---------- Level 4: five senses ----------

const senseInfo = Object.fromEntries(SENSES.map((s) => [s.part.e, { small: s.verb, say: s.verb }]));

function whichSense(rng: Rng): Question {
  const sense = rng.pick(SENSES);
  const t = rng.pick(sense.things);
  const wrong = rng.sample(
    SENSES.filter((s) => s !== sense),
    2,
  );
  return choiceQuestion(
    rng,
    `wo:sense:${t.e}`,
    { text: `Which sense tells you ${t.clue}?`, visual: { type: 'big', text: t.e } },
    sense.part.e,
    wrong.map((s) => s.part.e),
    { text: `You ${sense.verb} with your ${sense.part.n}. That is how you know ${t.clue}.`, visual: { type: 'big', text: `${sense.part.e} ${t.e}` } },
    senseInfo,
  );
}

function bodyPart(rng: Rng): Question {
  const [sense, ...wrong] = rng.sample(SENSES, 3);
  return choiceQuestion(
    rng,
    `wo:part:${sense.id}:${wrong.map((s) => s.id).sort().join(',')}`,
    { text: `What do you use to ${sense.verb}?` },
    sense.part.e,
    wrong.map((s) => s.part.e),
    { text: `You ${sense.verb} with your ${sense.part.n}.`, visual: big(sense.part) },
    names([sense.part, ...wrong.map((s) => s.part)]),
  );
}

function senseSort(rng: Rng): Question {
  const ss = rng.sample(SENSES, rng.next() < 0.4 ? 3 : 2);
  return binSort(
    rng,
    'wo:sensesort',
    { text: 'Which sense helps you notice each one?' },
    ss.map((s) => ({ label: s.part.e, info: { small: s.verb, say: s.verb }, name: `${s.verb} (${s.part.n})`, items: s.things })),
  );
}

// ---------- Level 5: sound and light ----------

function soundLightSort(rng: Rng): Question {
  return binSort(rng, 'wo:slsort', { text: 'Does it make light or sound?' }, [
    { label: '💡', info: { small: 'Light', say: 'light' }, name: 'Makes light', items: LIGHT_MAKERS.filter((t) => t.e !== '💡') },
    { label: '🔊', info: { small: 'Sound', say: 'sound' }, name: 'Makes sound', items: SOUND_MAKERS },
  ]);
}

function seeInDark(rng: Rng): Question {
  const answer = rng.pick(LIGHT_MAKERS.filter((t) => t.e !== '☀️'));
  const wrong = rng.sample([...DARK_THINGS, ...SOUND_MAKERS], 2);
  return choiceQuestion(
    rng,
    `wo:dark:${answer.e}:${sortedKey(wrong)}`,
    { text: 'The room is dark. What helps you see?', visual: { type: 'big', text: '🌑' } },
    answer.e,
    wrong.map((t) => t.e),
    { text: `${cap(a(answer.n))} gives off light. We need light to see things.`, visual: big(answer) },
    names([answer, ...wrong]),
  );
}

const VIBRATE = 'It shakes back and forth (vibrates).';
const NOT_VIBRATE = ['It gets very cold.', 'It glows with light.', 'It melts.'];

function vibrates(rng: Rng): Question {
  const t = rng.pick(VIBRATORS);
  const wrong = rng.sample(NOT_VIBRATE, 2);
  return choiceQuestion(
    rng,
    `wo:vibrate:${t.e}`,
    { text: `The ${t.n} makes a sound. What is it doing?`, visual: big(t) },
    VIBRATE,
    wrong,
    { text: `Sound is made when things vibrate. The ${t.n} shakes back and forth very fast.`, visual: big(t) },
    spoken([VIBRATE, ...wrong]),
  );
}

function lightThrough(rng: Rng): Question {
  const answer = rng.pick(SEE_THROUGH);
  const wrong = rng.sample(BLOCKS_LIGHT, 2);
  return choiceQuestion(
    rng,
    `wo:clear:${answer.e}:${sortedKey(wrong)}`,
    { text: 'Which one lets light shine through?', visual: { type: 'big', text: '🔦' } },
    answer.e,
    wrong.map((t) => t.e),
    { text: `Light passes through clear glass, like the ${answer.n}. The ${wrong.map((t) => t.n).join(' and the ')} block light and make a shadow.`, visual: big(answer) },
    names([answer, ...wrong]),
  );
}

function loudQuiet(rng: Rng): Question {
  return binSort(rng, 'wo:loud', { text: 'Loud or quiet? Sort the sounds.' }, [
    { label: '🔊', info: { small: 'Loud', say: 'loud' }, name: 'Loud', items: LOUD },
    { label: '🔈', info: { small: 'Quiet', say: 'quiet' }, name: 'Quiet', items: QUIET },
  ]);
}

// ---------- Level 6: materials ----------

const MATERIAL_NAMES = MATERIALS.map((m) => m.n);

function madeOf(rng: Rng): Question {
  const m = rng.pick(MATERIALS);
  const t = rng.pick(m.items);
  const wrong = rng.sample(
    MATERIAL_NAMES.filter((n) => n !== m.n),
    2,
  );
  return choiceQuestion(
    rng,
    `wo:made:${t.e}`,
    { text: `What is the ${t.n} made of?`, visual: big(t) },
    m.n,
    wrong,
    { text: `The ${t.n} is made of ${m.n}. Other things made of ${m.n}: ${m.items.filter((x) => x !== t).map((x) => x.n).join(', ')}.`, visual: { type: 'row', items: m.items.map((x) => x.e) } },
    spoken([m.n, ...wrong]),
  );
}

function whichMade(rng: Rng): Question {
  const [m, ...others] = rng.sample(MATERIALS, 3);
  const answer = rng.pick(m.items);
  const wrong = others.map((o) => rng.pick(o.items));
  return choiceQuestion(
    rng,
    `wo:whichmade:${m.n}:${answer.e}`,
    { text: `Which one is made of ${m.n}?` },
    answer.e,
    wrong.map((t) => t.e),
    { text: `The ${answer.n} is made of ${m.n}. ${wrong.map((t) => `The ${t.n} is made of ${others[wrong.indexOf(t)].n}.`).join(' ')}`, visual: big(answer) },
    names([answer, ...wrong]),
  );
}

function propertySort(rng: Rng): Question {
  const p = rng.pick(PROPERTY_PAIRS);
  return binSort(
    rng,
    `wo:prop:${p.id}`,
    { text: p.ask },
    [p.a, p.b].map((side) => ({ label: side.e, info: { small: side.label, say: side.label }, name: side.label, items: side.items })),
    p.why,
  );
}

function bestFor(rng: Rng): Question {
  const j = rng.pick(JOBS);
  const wrong = rng.sample(
    MATERIAL_NAMES.filter((n) => n !== j.best),
    2,
  );
  return choiceQuestion(
    rng,
    `wo:best:${j.job}`,
    { text: `What is the best material for ${j.job}?`, visual: { type: 'big', text: j.e, caption: j.job } },
    j.best,
    wrong,
    { text: `${j.best[0].toUpperCase()}${j.best.slice(1)}! ${j.why}`, visual: { type: 'big', text: j.e, caption: j.best } },
    spoken([j.best, ...wrong]),
  );
}

// ---------- Level 7: solids, liquids, gases ----------

const STATE_NAMES = STATES.map((s) => s.n);

function stateOf(rng: Rng): Question {
  const s = rng.next() < 0.3 ? STATES[2] : rng.pick(STATES.slice(0, 2));
  const t = rng.pick(s.items);
  return choiceQuestion(
    rng,
    `wo:state:${t.e}`,
    { text: `Is the ${t.n} a solid, a liquid, or a gas?`, visual: big(t) },
    s.n,
    STATE_NAMES,
    { text: `The ${t.n} is ${a(s.n)}. ${s.why}`, visual: big(t) },
    spoken(STATE_NAMES),
  );
}

function whichState(rng: Rng): Question {
  const s = rng.pick(STATES);
  const answer = rng.pick(s.items);
  const wrong = rng.sample(
    STATES.filter((o) => o !== s).flatMap((o) => o.items),
    2,
  );
  return choiceQuestion(
    rng,
    `wo:whichstate:${s.n}:${answer.e}`,
    { text: `Which one is ${a(s.n)}?` },
    answer.e,
    wrong.map((t) => t.e),
    { text: `The ${answer.n} is ${a(s.n)}. ${s.why}`, visual: big(answer) },
    names([answer, ...wrong]),
  );
}

function stateSort(rng: Rng): Question {
  const states = rng.next() < 0.6 ? STATES : STATES.slice(0, 2);
  return binSort(
    rng,
    'wo:statesort',
    { text: 'Sort: solid, liquid, or gas?' },
    states.map((s) => ({ label: `${s.n[0].toUpperCase()}${s.n.slice(1)}`, info: { say: s.n }, name: `${s.n}s`, items: s.items })),
    'Solids keep their shape. Liquids flow. Gases spread out.',
  );
}

function heatCool(rng: Rng): Question {
  const c = rng.pick(CHANGES);
  const wrong = rng.sample(
    CHANGE_ANSWERS.filter((a) => a !== c.a),
    2,
  );
  const heat = c.a !== 'It freezes.';
  return choiceQuestion(
    rng,
    `wo:change:${c.e}`,
    { text: c.q, visual: { type: 'big', text: c.e } },
    c.a,
    wrong,
    {
      text: heat ? `Heating makes it change: ${c.a.toLowerCase()} Heat can turn solids into liquids, and liquids into gas.` : `Cooling makes it change: ${c.a.toLowerCase()} Cold can turn liquids into solids.`,
      visual: { type: 'big', text: `${heat ? '🔥' : '❄️'} ${c.e}` },
    },
    spoken([c.a, ...wrong]),
  );
}

function canUndo(rng: Rng): Question {
  const u = rng.pick(UNDO);
  return choiceQuestion(
    rng,
    `wo:undo:${u.e}`,
    { text: `Can the ${u.n} change back to how it was?`, visual: { type: 'big', text: u.e, caption: u.n } },
    u.yes ? '✅' : '❌',
    [u.yes ? '❌' : '✅'],
    { text: `${u.yes ? 'Yes!' : 'No.'} ${u.why}`, visual: { type: 'big', text: u.e, caption: u.n } },
    { '✅': { small: 'Yes', say: 'yes' }, '❌': { small: 'No', say: 'no' } },
  );
}

// ---------- Level 8: magnets and forces ----------

const magnetInfo: Record<string, ChoiceInfo> = {
  '🧲': { small: 'Magnet pulls it', say: 'the magnet pulls it' },
  '🚫': { small: 'Magnet does not pull it', say: 'the magnet does not pull it' },
};

function magnetic(rng: Rng): Question {
  const yes = rng.next() < 0.5;
  const t = rng.pick(yes ? MAGNETIC : NOT_MAGNETIC);
  return choiceQuestion(
    rng,
    `wo:magnet:${t.e}`,
    { text: `Will a magnet pull the ${t.n}?`, visual: big(t) },
    yes ? '🧲' : '🚫',
    [yes ? '🚫' : '🧲'],
    {
      text: yes ? `Yes! Magnets pull things made of iron or steel, like the ${t.n}.` : `No. Magnets only pull iron and steel. The ${t.n} has none.`,
      visual: big(t),
    },
    magnetInfo,
  );
}

function magnetSort(rng: Rng): Question {
  return binSort(
    rng,
    'wo:magsort',
    { text: 'Will a magnet pull it? Sort them.' },
    [
      { label: '🧲', info: magnetInfo['🧲'], name: 'Magnet pulls', items: MAGNETIC },
      { label: '🚫', info: magnetInfo['🚫'], name: 'Magnet does not pull', items: NOT_MAGNETIC },
    ],
    'Magnets pull things made of iron or steel.',
  );
}

const TOGETHER = 'They pull together.';
const APART = 'They push apart.';

function poles(rng: Rng): Question {
  const a = rng.pick(['N', 'S']);
  const b = rng.pick(['N', 'S']);
  const same = a === b;
  return choiceQuestion(
    rng,
    `wo:poles:${a}${b}`,
    {
      text: `The ${a === 'N' ? 'north' : 'south'} end of one magnet faces the ${b === 'N' ? 'north' : 'south'} end of another. What happens?`,
      visual: { type: 'equation', text: `🧲 ${a} ⟷ ${b} 🧲` },
    },
    same ? APART : TOGETHER,
    [same ? TOGETHER : APART],
    { text: 'Opposite ends (N and S) pull together. The same ends (N and N, or S and S) push apart.', visual: { type: 'equation', text: `${a} ${same ? '⬅️➡️' : '➡️⬅️'} ${b}` } },
    spoken([TOGETHER, APART]),
  );
}

const tugInfo: Record<string, ChoiceInfo> = {
  '⬅️': { small: 'Left', say: 'left' },
  '➡️': { small: 'Right', say: 'right' },
  '⏸️': { small: 'It will not move', say: 'it will not move' },
};

function tugOfWar(rng: Rng): Question {
  const left = rng.int(1, 4);
  const right = rng.next() < 0.3 ? left : rng.int(1, 4);
  const answer = left === right ? '⏸️' : left > right ? '⬅️' : '➡️';
  return choiceQuestion(
    rng,
    `wo:tug:${left}:${right}`,
    {
      text: 'Tug of war! Every kid pulls just as hard. Which way will the rope move?',
      visual: { type: 'groups', groups: [{ emoji: '🧒', count: left }, { emoji: '🪢', count: 1 }, { emoji: '🧒', count: right }] },
    },
    answer,
    ['⬅️', '➡️', '⏸️'],
    {
      text:
        left === right
          ? 'Both sides pull the same. The forces are balanced, so the rope does not move.'
          : `The ${left > right ? 'left' : 'right'} side pulls harder (${Math.max(left, right)} kids against ${Math.min(left, right)}). Unbalanced forces make the rope move that way.`,
      visual: { type: 'groups', groups: [{ emoji: '🧒', count: left }, { emoji: '🪢', count: 1 }, { emoji: '🧒', count: right }] },
    },
    tugInfo,
  );
}

export const ourWorld: Game = {
  id: 'our-world',
  subject: 'science',
  title: 'Our World',
  icon: '🌦️',
  levels: [
    { grade: 0, name: 'Weather' },
    { grade: 0, name: 'Day, night, and the sun' },
    { grade: 0, name: 'Push and pull' },
    { grade: 1, name: 'Seasons' },
    { grade: 1, name: 'Five senses' },
    { grade: 1, name: 'Sound and light' },
    { grade: 2, name: 'Materials' },
    { grade: 2, name: 'Solid, liquid, gas' },
    { grade: 3, name: 'Magnets and forces' },
  ],
  generate(level, rng) {
    const formats: [number, () => Question][][] = [
      [
        [3, () => wearFor(rng)],
        [2, () => weatherFor(rng)],
        [2, () => weatherSort(rng)],
        [1, () => weatherWord(rng)],
      ],
      [
        [3, () => dayNightSort(rng)],
        [2, () => dayOrNight(rng)],
        [2, () => sunOrShade(rng)],
        [1, () => whatWarms(rng)],
        [1, () => stayCool(rng)],
      ],
      [
        [3, () => pushOrPull(rng)],
        [3, () => pushPullSort(rng)],
        [2, () => harderSofter(rng)],
        [1, () => makeItMove(rng)],
      ],
      [
        [3, () => whichSeason(rng)],
        [2, () => seasonSort(rng)],
        [2, () => seasonOrder(rng)],
        [2, () => seasonNext(rng)],
      ],
      [
        [3, () => whichSense(rng)],
        [2, () => bodyPart(rng)],
        [2, () => senseSort(rng)],
      ],
      [
        [2, () => soundLightSort(rng)],
        [2, () => seeInDark(rng)],
        [2, () => vibrates(rng)],
        [2, () => lightThrough(rng)],
        [1, () => loudQuiet(rng)],
      ],
      [
        [3, () => madeOf(rng)],
        [2, () => whichMade(rng)],
        [3, () => propertySort(rng)],
        [2, () => bestFor(rng)],
      ],
      [
        [3, () => stateOf(rng)],
        [2, () => whichState(rng)],
        [2, () => stateSort(rng)],
        [2, () => heatCool(rng)],
        [2, () => canUndo(rng)],
      ],
      [
        [2, () => magnetic(rng)],
        [2, () => magnetSort(rng)],
        [2, () => poles(rng)],
        [3, () => tugOfWar(rng)],
      ],
    ];
    return pickFormat<Question>(rng, formats[Math.min(level, formats.length - 1)]);
  },
};
