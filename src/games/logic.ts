import { choiceQuestion, nearNumbers } from '../engine/question';
import type { Game, Rng } from '../engine/types';
import { ODD_ONE_OUT_LEVELS, PATTERN_SETS } from '../content/logic';

const SHAPE_UNITS = [['AB'], ['AAB', 'ABB'], ['ABC', 'AABB']];

function shapePattern(rng: Rng, level: number) {
  const unit = rng.pick(SHAPE_UNITS[level]);
  const letters = Array.from(new Set(unit.split('')));
  const set = rng.pick(PATTERN_SETS);
  const symbols = rng.sample(set, letters.length + 1);
  const map = Object.fromEntries(letters.map((l, i) => [l, symbols[i]]));
  const len = unit.length * 2 + rng.int(0, unit.length - 1);
  const seq = Array.from({ length: len }, (_, i) => map[unit[i % unit.length]]);
  const answer = map[unit[len % unit.length]];
  const full = [...seq, answer];
  return choiceQuestion(
    rng,
    `pt:${full.join('')}`,
    { text: 'What comes next?', visual: { type: 'row', items: [...seq, '❓'] } },
    answer,
    symbols.filter((s) => s !== answer),
    {
      text: `The pattern repeats: ${unit.split('').map((l) => map[l]).join(' ')}, again and again.`,
      visual: { type: 'row', items: full },
    },
  );
}

const NUMBER_RULES: (number | 'double')[][] = [
  [1, 2, 5, 10],
  [3, 4, 25, -2, -5, -10, 'double'],
];

function numberPattern(rng: Rng, level: number) {
  const rule = rng.pick(NUMBER_RULES[level - 3]);
  let start: number;
  if (rule === 'double') start = rng.int(1, 5);
  else if (rule < 0) start = -rule * rng.int(5, 10);
  else start = rule >= 5 ? rule * rng.int(0, 4) : rng.int(0, 10);
  const apply = (x: number) => (rule === 'double' ? x * 2 : x + rule);
  const seq = [start];
  for (let i = 0; i < 3; i++) seq.push(apply(seq[i]));
  const answer = apply(seq[3]);
  const step = rule === 'double' ? 1 : Math.abs(rule);
  const ruleText = rule === 'double' ? 'doubles' : rule > 0 ? `goes up by ${rule}` : `goes down by ${-rule}`;
  return choiceQuestion(
    rng,
    `pn:${seq.join(',')}`,
    { text: 'What number comes next?', visual: { type: 'row', items: [...seq.map(String), '❓'] } },
    String(answer),
    nearNumbers(rng, answer, 3, [step === 1 ? 2 : step, 1, step * 2]),
    { text: `Each time it ${ruleText}.`, visual: { type: 'row', items: [...seq, answer].map(String) } },
  );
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
  ],
  generate(level, rng) {
    return level <= 2 ? shapePattern(rng, level) : numberPattern(rng, level);
  },
};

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
    const [same, other] = rng.sample(ODD_ONE_OUT_LEVELS[level], 2);
    const group = rng.sample(same.items, 3);
    const odd = rng.pick(other.items);
    return choiceQuestion(
      rng,
      `oo:${[...group].sort().join('')}:${odd}`,
      { text: 'Which one does not belong?' },
      odd,
      group,
      {
        text: `${group.join(' ')} are all ${same.label}. ${odd} goes with ${other.label}.`,
        visual: { type: 'row', items: [...group, '≠', odd] },
      },
    );
  },
};
