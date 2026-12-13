import { choiceQuestion, pickFormat, sortQuestion, type ChoiceInfo } from '../engine/question';
import type { Choice, Game, Question, Rng, SequenceQuestion } from '../engine/types';
import {
  ADAPTATIONS,
  ALSO_LIVES,
  ANIMAL_NEEDS,
  BABIES,
  DIETS,
  HABITATS,
  LIFE_CYCLES,
  LIVING,
  NEEDY_ANIMALS,
  NEEDY_PLANTS,
  NONLIVING_NOTES,
  NOT_NEEDED,
  PLANT_NEEDS,
  STARTS,
  type Habitat,
  type LifeCycle,
  type Thing,
} from '../content/science';

const names = (things: Thing[]): Record<string, ChoiceInfo> => Object.fromEntries(things.map((t) => [t.e, t.n]));
const sortedKey = (things: Thing[]) => things.map((t) => t.e).sort().join('');
const a = (word: string) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const big = (t: Thing) => ({ type: 'big' as const, text: t.e, caption: t.n });

// ---------- Who Lives Where? ----------

const livesIn = (animal: string, h: Habitat) => h.animals.some((a) => a.e === animal) || (ALSO_LIVES[animal] ?? []).includes(h.id);
const ALL_ANIMALS = HABITATS.flatMap((h) => h.animals);
const habitatInfo = Object.fromEntries(HABITATS.map((h) => [h.emoji, { small: h.name, say: h.name }]));

function homeExplain(animal: Thing, home: Habitat) {
  return {
    text: `The ${animal.n} lives ${home.where}.`,
    visual: { type: 'big' as const, text: `${animal.e} ${home.emoji}`, caption: home.name },
  };
}

function whereHome(rng: Rng, wrong: number): Question {
  const home = rng.pick(HABITATS);
  const animal = rng.pick(home.animals);
  const others = rng.sample(
    HABITATS.filter((h) => !livesIn(animal.e, h)),
    wrong,
  );
  return choiceQuestion(
    rng,
    `ne:home:${animal.e}`,
    { text: `Where does the ${animal.n} live?`, visual: big(animal) },
    home.emoji,
    others.map((h) => h.emoji),
    homeExplain(animal, home),
    habitatInfo,
  );
}

function whoLives(rng: Rng, wrong: number): Question {
  const home = rng.pick(HABITATS);
  const animal = rng.pick(home.animals);
  const outsiders = rng.sample(
    ALL_ANIMALS.filter((a) => !livesIn(a.e, home)),
    wrong,
  );
  return choiceQuestion(
    rng,
    `ne:who:${home.id}:${animal.e}`,
    { text: `Who lives ${home.where}?`, visual: { type: 'big', text: home.emoji, caption: home.name } },
    animal.e,
    outsiders.map((a) => a.e),
    homeExplain(animal, home),
    names([animal, ...outsiders]),
  );
}

function notHere(rng: Rng): Question {
  const home = rng.pick(HABITATS);
  const locals = rng.sample(home.animals, 3);
  const odd = rng.pick(ALL_ANIMALS.filter((a) => !livesIn(a.e, home)));
  const oddHome = HABITATS.find((h) => h.animals.includes(odd))!;
  return choiceQuestion(
    rng,
    `ne:nothere:${home.id}:${sortedKey(locals)}:${odd.e}`,
    { text: `Which animal does NOT live ${home.where}?`, say: `Which animal does not live ${home.where}?`, visual: { type: 'big', text: home.emoji, caption: home.name } },
    odd.e,
    locals.map((a) => a.e),
    {
      text: `The ${locals.map((a) => a.n).join(', ')} live ${home.where}. The ${odd.n} lives ${oddHome.where}.`,
      visual: { type: 'row', items: [home.emoji, ...locals.map((a) => a.e), '≠', odd.e] },
    },
    names([...locals, odd]),
  );
}

function habitatSort(rng: Rng, bins: number): Question {
  const per = bins === 3 ? 2 : rng.int(2, 3);
  let parts: { h: Habitat; animals: Thing[] }[] = [];
  for (let tries = 0; tries < 30; tries++) {
    const homes = rng.sample(HABITATS, bins);
    parts = homes.map((h) => ({
      h,
      animals: rng.sample(
        h.animals.filter((a) => homes.every((o) => o === h || !livesIn(a.e, o))),
        per,
      ),
    }));
    if (parts.every((p) => p.animals.length === per)) break;
  }
  const homes = parts.map((p) => p.h);
  const all = parts.flatMap((p) => p.animals);
  return sortQuestion(
    rng,
    `ne:sort:${sortedKey(all)}`,
    { text: 'Help each animal find its home.' },
    homes.map((h) => ({ label: h.emoji, info: { small: h.name, say: h.name } })),
    parts.flatMap((p) => p.animals.map((a) => ({ label: a.e, bin: p.h.emoji, info: a.n }))),
    {
      text: parts.map((p) => `${p.h.name}: ${p.animals.map((a) => a.n).join(', ')}`).join('. ') + '.',
      visual: { type: 'row', items: parts.flatMap((p, i) => [...(i ? ['|'] : []), p.h.emoji, ...p.animals.map((a) => a.e)]) },
    },
  );
}

const dietInfo = Object.fromEntries(DIETS.map((d) => [d.emoji, { small: d.name, say: d.id === 'both' ? 'plants and meat' : d.name }]));
const dietMeaning = { plants: 'only plants', meat: 'other animals (meat)', both: 'both plants and animals' };

function whatEats(rng: Rng): Question {
  const diet = rng.pick(DIETS);
  const animal = rng.pick(diet.animals);
  return choiceQuestion(
    rng,
    `ne:eat:${animal.e}`,
    { text: `What does the ${animal.n} eat?`, visual: big(animal) },
    diet.emoji,
    DIETS.filter((d) => d !== diet).map((d) => d.emoji),
    { text: `The ${animal.n} eats ${dietMeaning[diet.id]}.`, visual: { type: 'big', text: `${animal.e} ${diet.emoji}` } },
    dietInfo,
  );
}

function dietSort(rng: Rng, bins: number): Question {
  const diets = bins === 3 ? DIETS : DIETS.slice(0, 2);
  const per = bins === 3 ? 2 : rng.int(2, 3);
  const parts = diets.map((d) => ({ d, animals: rng.sample(d.animals, per) }));
  const all = parts.flatMap((p) => p.animals);
  const binName = { plants: 'Plant eaters', meat: 'Meat eaters', both: 'Eats both' };
  return sortQuestion(
    rng,
    `ne:dietsort:${sortedKey(all)}`,
    { text: 'Sort the animals by what they eat.' },
    diets.map((d) => ({ label: d.emoji, info: { small: binName[d.id], say: binName[d.id] } })),
    parts.flatMap((p) => p.animals.map((a) => ({ label: a.e, bin: p.d.emoji, info: a.n }))),
    {
      text: parts.map((p) => `${binName[p.d.id]}: ${p.animals.map((a) => a.n).join(', ')}`).join('. ') + '.',
      visual: { type: 'row', items: parts.flatMap((p, i) => [...(i ? ['|'] : []), p.d.emoji, ...p.animals.map((a) => a.e)]) },
    },
  );
}

function whichEater(rng: Rng): Question {
  const [diet, other] = rng.sample(DIETS.slice(0, 2), 2);
  const answer = rng.pick(diet.animals);
  const wrong = rng.sample(other.animals, 2);
  const ask = diet.id === 'plants' ? 'eats only plants' : 'eats meat';
  return choiceQuestion(
    rng,
    `ne:eater:${diet.id}:${answer.e}:${sortedKey(wrong)}`,
    { text: `Which animal ${ask}?`, visual: { type: 'big', text: diet.emoji } },
    answer.e,
    wrong.map((a) => a.e),
    {
      text: `The ${answer.n} ${ask}. ${wrong.map((a) => `the ${a.n}`).join(' and ').replace(/^t/, 'T')} ${diet.id === 'plants' ? 'eat meat' : 'eat only plants'}.`,
      visual: { type: 'big', text: `${answer.e} ${diet.emoji}` },
    },
    names([answer, ...wrong]),
  );
}

function livingExplain(t: Thing, living: boolean) {
  return {
    text: living
      ? `The ${t.n} is living. It grows, needs food and water, and makes more of its kind.`
      : NONLIVING_NOTES[t.e] ?? `The ${t.n} is not living. It does not grow by itself, eat, or have babies.`,
    visual: big(t),
  };
}

function isAlive(rng: Rng): Question {
  const living = rng.next() < 0.5;
  const item = rng.pick(living ? LIVING.living : LIVING.nonliving);
  return choiceQuestion(
    rng,
    `ne:alive:${item.e}`,
    { text: `Is the ${item.n} living?`, visual: big(item) },
    living ? '✅' : '❌',
    [living ? '❌' : '✅'],
    livingExplain(item, living),
    { '✅': { small: 'Living', say: 'living' }, '❌': { small: 'Not living', say: 'not living' } },
  );
}

function livingSort(rng: Rng): Question {
  const n = rng.int(2, 3);
  const alive = rng.sample(LIVING.living, n);
  const not = rng.sample(LIVING.nonliving, 5 - n + rng.int(0, 1));
  return sortQuestion(
    rng,
    `ne:livesort:${sortedKey([...alive, ...not])}`,
    { text: 'Sort: living or not living?' },
    [
      { label: '✅', info: { small: 'Living', say: 'living' } },
      { label: '❌', info: { small: 'Not living', say: 'not living' } },
    ],
    [...alive.map((t) => ({ label: t.e, bin: '✅', info: t.n })), ...not.map((t) => ({ label: t.e, bin: '❌', info: t.n }))],
    {
      text: `Living things grow, need food and water, and have babies: ${alive.map((t) => t.n).join(', ')}. Not living: ${not.map((t) => t.n).join(', ')}.`,
      visual: { type: 'row', items: [...alive.map((t) => t.e), '|', ...not.map((t) => t.e)] },
    },
  );
}

function whichLiving(rng: Rng): Question {
  const findLiving = rng.next() < 0.6;
  const [answer] = rng.sample(findLiving ? LIVING.living : LIVING.nonliving, 1);
  const wrong = rng.sample(findLiving ? LIVING.nonliving : LIVING.living, 2);
  return choiceQuestion(
    rng,
    `ne:whichlive:${findLiving ? 'yes' : 'not'}:${answer.e}:${sortedKey(wrong)}`,
    findLiving ? { text: 'Which one is living?' } : { text: 'Which one is NOT living?', say: 'Which one is not living?' },
    answer.e,
    wrong.map((t) => t.e),
    livingExplain(answer, findLiving),
    names([answer, ...wrong]),
  );
}

function needsOf(rng: Rng) {
  const plant = rng.next() < 0.5;
  const who = rng.pick(plant ? NEEDY_PLANTS : NEEDY_ANIMALS);
  const needs = plant ? PLANT_NEEDS : ANIMAL_NEEDS;
  return { plant, who, needs };
}

function needsText(plant: boolean) {
  return plant ? 'Plants need sunlight, water, and air to live and grow.' : 'Animals need food, water, air, and shelter to live and grow.';
}

function whatNeed(rng: Rng): Question {
  const { plant, who, needs } = needsOf(rng);
  const need = rng.pick(needs);
  const wrong = rng.sample(NOT_NEEDED, 3);
  return choiceQuestion(
    rng,
    `ne:need:${who.e}:${need.e}`,
    { text: `What does the ${who.n} need to live?`, visual: big(who) },
    need.e,
    wrong.map((t) => t.e),
    { text: `${needsText(plant)} You can live without ${wrong.map((t) => t.n).join(', ')}.`, visual: { type: 'row', items: [who.e, '➕', ...needs.map((t) => t.e)] } },
    names([need, ...wrong]),
  );
}

function needSort(rng: Rng): Question {
  const { plant, who, needs } = needsOf(rng);
  const yes = rng.sample(needs, rng.int(2, 3));
  const no = rng.sample(NOT_NEEDED, 2);
  return sortQuestion(
    rng,
    `ne:needsort:${who.e}:${sortedKey([...yes, ...no])}`,
    { text: `What does the ${who.n} need to live?`, visual: big(who) },
    [
      { label: '✅', info: { small: 'Needs', say: 'needs it' } },
      { label: '❌', info: { small: 'Does not need', say: 'does not need it' } },
    ],
    [...yes.map((t) => ({ label: t.e, bin: '✅', info: t.n })), ...no.map((t) => ({ label: t.e, bin: '❌', info: t.n }))],
    { text: needsText(plant), visual: { type: 'row', items: [who.e, '➕', ...needs.map((t) => t.e)] } },
  );
}

function makesFood(rng: Rng): Question {
  const plant = rng.pick(NEEDY_PLANTS);
  const animals = rng.sample(NEEDY_ANIMALS, 2);
  return choiceQuestion(
    rng,
    `ne:makefood:${plant.e}:${sortedKey(animals)}`,
    { text: 'Which one makes its own food from sunlight?', visual: { type: 'big', text: '☀️' } },
    plant.e,
    animals.map((a) => a.e),
    {
      text: `Plants like the ${plant.n} use sunlight, water, and air to make their own food. Animals must eat plants or other animals.`,
      visual: { type: 'row', items: ['☀️', '➡️', plant.e] },
    },
    names([plant, ...animals]),
  );
}

function bodyHelps(rng: Rng): Question {
  const a = rng.pick(ADAPTATIONS);
  const home = HABITATS.find((h) => h.id === a.home)!;
  const wrong = rng.sample(
    ADAPTATIONS.filter((o) => o.home !== a.home),
    2,
  );
  return choiceQuestion(
    rng,
    `ne:why:${a.e}`,
    { text: `How does its body help the ${a.n} live ${home.where}?`, visual: big(a) },
    a.why,
    wrong.map((o) => o.why),
    { text: `${a.why} That helps the ${a.n} live ${home.where}.`, visual: { type: 'big', text: `${a.e} ${home.emoji}`, caption: home.name } },
    Object.fromEntries([a, ...wrong].map((o) => [o.why, { say: o.why }])),
  );
}

function whoIsBuilt(rng: Rng): Question {
  const a = rng.pick(ADAPTATIONS);
  const home = HABITATS.find((h) => h.id === a.home)!;
  const wrong = rng.sample(
    ADAPTATIONS.filter((o) => o.home !== a.home && o.e !== a.e),
    2,
  );
  return choiceQuestion(
    rng,
    `ne:fit:${a.e}`,
    { text: `${a.why} Who is it?`, visual: { type: 'big', text: home.emoji, caption: home.name } },
    a.e,
    wrong.map((o) => o.e),
    { text: `The ${a.n}! ${a.why} It lives ${home.where}.`, visual: { type: 'big', text: `${a.e} ${home.emoji}`, caption: home.name } },
    names([a, ...wrong]),
  );
}

export const natureExplorer: Game = {
  id: 'nature-explorer',
  subject: 'science',
  title: 'Who Lives Where?',
  icon: '🌍',
  levels: [
    { grade: 0, name: 'Animal → home' },
    { grade: 0, name: 'Home → animal' },
    { grade: 1, name: 'What does it eat?' },
    { grade: 2, name: 'Living or not living?' },
    { grade: 2, name: 'What living things need' },
    { grade: 2, name: 'Habitat sort' },
    { grade: 3, name: 'Built for their home' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat<Question>(rng, [
          [3, () => whereHome(rng, 2)],
          [1, () => whoLives(rng, 2)],
          [2, () => habitatSort(rng, 2)],
        ]);
      case 1:
        return pickFormat<Question>(rng, [
          [3, () => whoLives(rng, 2)],
          [2, () => notHere(rng)],
          [1, () => habitatSort(rng, 2)],
          [1, () => whereHome(rng, 2)],
        ]);
      case 2:
        return pickFormat<Question>(rng, [
          [3, () => whatEats(rng)],
          [2, () => dietSort(rng, rng.next() < 0.3 ? 3 : 2)],
          [2, () => whichEater(rng)],
        ]);
      case 3:
        return pickFormat<Question>(rng, [
          [2, () => isAlive(rng)],
          [3, () => livingSort(rng)],
          [2, () => whichLiving(rng)],
          [1, () => whatNeed(rng)],
        ]);
      case 4:
        return pickFormat<Question>(rng, [
          [3, () => whatNeed(rng)],
          [2, () => needSort(rng)],
          [1, () => makesFood(rng)],
          [1, () => livingSort(rng)],
        ]);
      case 5:
        return pickFormat<Question>(rng, [
          [3, () => habitatSort(rng, 3)],
          [2, () => notHere(rng)],
          [1, () => whereHome(rng, 3)],
          [1, () => whoLives(rng, 3)],
        ]);
      default:
        return pickFormat<Question>(rng, [
          [3, () => bodyHelps(rng)],
          [2, () => whoIsBuilt(rng)],
          [1, () => habitatSort(rng, 3)],
          [1, () => notHere(rng)],
        ]);
    }
  },
};

// ---------- Life Cycles ----------

const cycleText = (stages: Thing[]) => stages.map((s) => s.n).join(' → ');
const cycleExplain = (c: LifeCycle, stages = c.stages) => ({
  text: `The ${c.name} life cycle: ${cycleText(stages)}.`,
  visual: { type: 'row' as const, items: stages.map((s) => s.e) },
});
const FOUR_STEP = LIFE_CYCLES.filter((c) => c.stages.length >= 4);

function orderCycle(rng: Rng, level: number): SequenceQuestion {
  const cycle = rng.pick(level === 0 ? LIFE_CYCLES : FOUR_STEP);
  const stages = level === 0 ? cycle.short.map((i) => cycle.stages[i]) : cycle.stages;
  const used = new Set(cycle.stages.map((s) => s.e));
  const extras =
    level >= 2
      ? rng.sample(
          LIFE_CYCLES.filter((c) => !c.stages.some((s) => used.has(s.e))).flatMap((c) => c.stages),
          1,
        )
      : [];
  const tiles: Choice[] = rng.shuffle([...stages, ...extras]).map((s, i) => ({ id: `t${i}`, label: s.e, small: s.n }));
  return {
    kind: 'sequence',
    key: `lc:order:${cycle.name}:${stages.length}${extras.length ? `:${extras[0].e}` : ''}`,
    format: 'lc:order',
    prompt: { text: `Put the ${cycle.name} life cycle in order, from first to last.` },
    tiles,
    answer: stages.map((s) => s.e),
    explain: {
      text: `${cycleExplain(cycle, stages).text}${extras.length ? ` ${extras[0].e} (${extras[0].n}) does not belong.` : ''}`,
      visual: { type: 'row', items: stages.map((s) => s.e) },
    },
  };
}

function firstOrLast(rng: Rng, level: number): Question {
  const cycle = rng.pick(LIFE_CYCLES);
  const stages = level === 0 ? cycle.short.map((i) => cycle.stages[i]) : cycle.stages;
  const first = rng.next() < 0.5;
  const answer = first ? stages[0] : stages[stages.length - 1];
  return choiceQuestion(
    rng,
    `lc:${first ? 'first' : 'last'}:${cycle.name}:${stages.length}`,
    { text: first ? `Which comes first in the ${cycle.name} life cycle?` : `Which comes last in the ${cycle.name} life cycle?` },
    answer.e,
    stages.map((s) => s.e),
    cycleExplain(cycle, stages),
    names(stages),
  );
}

function nextOrBefore(rng: Rng): Question {
  const cycle = rng.pick(LIFE_CYCLES);
  const after = rng.next() < 0.5;
  const i = after ? rng.int(0, cycle.stages.length - 2) : rng.int(1, cycle.stages.length - 1);
  const shown = cycle.stages[i];
  const answer = cycle.stages[after ? i + 1 : i - 1];
  const used = new Set(cycle.stages.map((s) => s.e));
  const others = cycle.stages.filter((s) => s !== shown && s !== answer);
  const outsider = rng.pick(LIFE_CYCLES.flatMap((c) => c.stages).filter((s) => !used.has(s.e)));
  const wrong = [...others, outsider].slice(0, 3);
  return choiceQuestion(
    rng,
    `lc:${after ? 'next' : 'before'}:${cycle.name}:${i}`,
    {
      text: after ? `What comes after the ${shown.n}?` : `What comes before the ${shown.n}?`,
      visual: { type: 'row', items: after ? [shown.e, '➡️', '❓'] : ['❓', '➡️', shown.e] },
    },
    answer.e,
    wrong.map((s) => s.e),
    cycleExplain(cycle),
    names([...wrong, shown, answer]),
  );
}

function looksApart(rng: Rng, n: number) {
  const out: typeof BABIES = [];
  for (const p of rng.shuffle(BABIES)) if (out.length < n && !out.some((o) => o.look === p.look)) out.push(p);
  return out;
}

function matchBabies(rng: Rng): Question {
  const pairs = looksApart(rng, 3);
  return sortQuestion(
    rng,
    `lc:match:${sortedKey(pairs.map((p) => p.baby))}`,
    { text: 'Match each baby to its grown-up.' },
    pairs.map((p) => ({ label: p.adult.e, info: p.adult.n })),
    pairs.map((p) => ({ label: p.baby.e, bin: p.adult.e, info: p.baby.n })),
    {
      text: `${pairs.map((p) => `${cap(a(p.baby.n))} grows up to be ${a(p.adult.n)}`).join('. ')}. Some babies look like their parents, and some change a lot as they grow.`,
      visual: { type: 'row', items: pairs.flatMap((p, i) => [...(i ? ['|'] : []), p.baby.e, '➡️', p.adult.e]) },
    },
  );
}

function whichBaby(rng: Rng): Question {
  const pair = rng.pick(BABIES.filter((p) => p.clear && p.look !== 'tree'));
  const adults = rng.sample(
    BABIES.filter((p) => p !== pair && p.look !== 'tree'),
    2,
  ).map((p) => p.adult);
  return choiceQuestion(
    rng,
    `lc:baby:${pair.baby.e}:${sortedKey(adults)}`,
    { text: 'Which one is a baby?' },
    pair.baby.e,
    adults.map((a) => a.e),
    {
      text: `The ${pair.baby.n} is the young one. It will grow up to be ${a(pair.adult.n)}.`,
      visual: { type: 'row', items: [pair.baby.e, '➡️', pair.adult.e] },
    },
  );
}

function babyOf(rng: Rng): Question {
  const [pair, ...others] = looksApart(rng, 3);
  return choiceQuestion(
    rng,
    `lc:babyof:${pair.adult.e}`,
    { text: `Which baby grows up to be ${a(pair.adult.n)}?`, visual: big(pair.adult) },
    pair.baby.e,
    others.map((p) => p.baby.e),
    {
      text: `${cap(a(pair.baby.n))} grows up to be ${a(pair.adult.n)}.`,
      visual: { type: 'row', items: [pair.baby.e, '➡️', pair.adult.e] },
    },
    names([pair.baby, ...others.map((p) => p.baby)]),
  );
}

function startSort(rng: Rng, bins: number): Question {
  const starts = bins === 3 ? STARTS : STARTS.slice(0, 2);
  const per = bins === 3 ? 2 : rng.int(2, 3);
  const parts = starts.map((s) => ({ s, things: rng.sample(s.things, per) }));
  const all = parts.flatMap((p) => p.things);
  return sortQuestion(
    rng,
    `lc:start:${sortedKey(all)}`,
    { text: 'How does each one start its life?' },
    starts.map((s) => ({ label: s.emoji, info: { small: s.name, say: s.name } })),
    parts.flatMap((p) => p.things.map((t) => ({ label: t.e, bin: p.s.emoji, info: t.n }))),
    {
      text: parts.map((p) => `${p.s.name}: ${p.things.map((t) => t.n).join(', ')}`).join('. ') + '.',
      visual: { type: 'row', items: parts.flatMap((p, i) => [...(i ? ['|'] : []), p.s.emoji, ...p.things.map((t) => t.e)]) },
    },
  );
}

function cycleLoop(rng: Rng): Question {
  const cycle = rng.pick(LIFE_CYCLES.filter((c) => c.loops));
  const first = cycle.stages[0];
  const last = cycle.stages[cycle.stages.length - 1];
  const wrong = cycle.stages.slice(1, -1);
  return choiceQuestion(
    rng,
    `lc:loop:${cycle.name}`,
    {
      text: `The ${last.n} is all grown up. What comes next in the cycle?`,
      visual: { type: 'row', items: [...cycle.stages.map((s) => s.e), '➡️', '❓'] },
    },
    first.e,
    wrong.map((s) => s.e),
    {
      text: `${cycle.kind === 'plant' ? 'The grown-up plant makes new seeds' : `Grown-up ${cycle.name}s lay eggs`}, so the cycle starts again: ${cycleText(cycle.stages)} → ${first.n}.`,
      visual: { type: 'row', items: [...cycle.stages.map((s) => s.e), '➡️', first.e] },
    },
    names(cycle.stages),
  );
}

/** Stages that belong to just one cycle, for "whose life cycle has a ___?" */
const SPECIAL_STAGES = ['hatching chick', 'chick', 'hatching duckling', 'duckling', 'caterpillar', 'chrysalis', 'tadpole', 'froglet', 'acorn'];
const SPECIAL = LIFE_CYCLES.flatMap((c) => c.stages.filter((s) => SPECIAL_STAGES.includes(s.n)).map((s) => ({ c, s })));
const BIRDS = ['chicken', 'duck'];

function hasStage(rng: Rng): Question {
  const { c, s } = rng.pick(SPECIAL);
  const grown = (x: LifeCycle) => x.stages[x.stages.length - 1];
  const others = rng.sample(
    LIFE_CYCLES.filter(
      (o) => o !== c && !o.stages.some((x) => x.e === s.e) && !(BIRDS.includes(o.name) && BIRDS.includes(c.name)),
    ),
    2,
  );
  return choiceQuestion(
    rng,
    `lc:has:${s.n}`,
    { text: `Whose life cycle has a ${s.n}?`, visual: big(s) },
    grown(c).e,
    others.map((o) => grown(o).e),
    cycleExplain(c),
    names([grown(c), ...others.map(grown)]),
  );
}

export const lifeCycles: Game = {
  id: 'life-cycles',
  subject: 'science',
  title: 'Life Cycles',
  icon: '🐣',
  levels: [
    { grade: 0, name: '3 steps' },
    { grade: 1, name: '4 steps' },
    { grade: 2, name: '4 steps + a trick picture' },
    { grade: 3, name: 'Cycle detective' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat<Question>(rng, [
          [3, () => orderCycle(rng, 0)],
          [2, () => firstOrLast(rng, 0)],
          [2, () => matchBabies(rng)],
          [2, () => whichBaby(rng)],
        ]);
      case 1:
        return pickFormat<Question>(rng, [
          [3, () => orderCycle(rng, 1)],
          [3, () => nextOrBefore(rng)],
          [1, () => matchBabies(rng)],
          [1, () => babyOf(rng)],
        ]);
      case 2:
        return pickFormat<Question>(rng, [
          [3, () => orderCycle(rng, 2)],
          [2, () => nextOrBefore(rng)],
          [1, () => firstOrLast(rng, 2)],
          [2, () => startSort(rng, 2)],
        ]);
      default:
        return pickFormat<Question>(rng, [
          [2, () => cycleLoop(rng)],
          [2, () => nextOrBefore(rng)],
          [2, () => startSort(rng, 3)],
          [2, () => hasStage(rng)],
          [1, () => orderCycle(rng, 3)],
        ]);
    }
  },
};
