import { choiceQuestion } from '../engine/question';
import type { Game, SequenceQuestion } from '../engine/types';
import { DIETS, HABITATS, LIFE_CYCLES, LIVING } from '../content/science';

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
  ],
  generate(level, rng) {
    if (level <= 1) {
      const [home, ...others] = rng.sample(HABITATS, 3);
      const animal = rng.pick(home.animals);
      const explain = {
        text: `${animal} lives in the ${home.name.toLowerCase()}.`,
        visual: { type: 'big' as const, text: `${animal} ${home.emoji}`, caption: home.name },
      };
      if (level === 0) {
        const names = Object.fromEntries(HABITATS.map((h) => [h.emoji, h.name]));
        return choiceQuestion(
          rng,
          `ne:0:${animal}`,
          { text: 'Where does it live?', visual: { type: 'big', text: animal } },
          home.emoji,
          others.map((h) => h.emoji),
          explain,
          names,
        );
      }
      return choiceQuestion(
        rng,
        `ne:1:${home.id}:${animal}`,
        { text: 'Who lives here?', visual: { type: 'big', text: home.emoji, caption: home.name } },
        animal,
        others.map((h) => rng.pick(h.animals)),
        explain,
      );
    }
    if (level === 2) {
      const diet = rng.pick(DIETS);
      const animal = rng.pick(diet.animals);
      const meaning = diet.id === 'plants' ? 'only plants' : diet.id === 'meat' ? 'other animals' : 'plants and animals';
      return choiceQuestion(
        rng,
        `ne:2:${animal}`,
        { text: 'What does it eat?', visual: { type: 'big', text: animal } },
        diet.emoji,
        DIETS.filter((d) => d !== diet).map((d) => d.emoji),
        { text: `${animal} eats ${meaning}.`, visual: { type: 'big', text: `${animal} ${diet.emoji}` } },
        Object.fromEntries(DIETS.map((d) => [d.emoji, d.name])),
      );
    }
    const living = rng.next() < 0.5;
    const item = rng.pick(living ? LIVING.living : LIVING.nonliving);
    return choiceQuestion(
      rng,
      `ne:3:${item}`,
      { text: 'Is it living?', visual: { type: 'big', text: item } },
      living ? '✅' : '❌',
      [living ? '❌' : '✅'],
      {
        text: living
          ? `${item} is living. It grows, needs food and water, and makes more of its kind.`
          : `${item} is not living. It does not grow by itself, eat, or make babies.`,
        visual: { type: 'big', text: item },
      },
      { '✅': 'Living', '❌': 'Not living' },
    );
  },
};

export const lifeCycles: Game = {
  id: 'life-cycles',
  subject: 'science',
  title: 'Life Cycles',
  icon: '🐣',
  levels: [
    { grade: 0, name: '3 steps' },
    { grade: 1, name: '4 steps' },
    { grade: 2, name: '4 steps + a trick picture' },
  ],
  generate(level, rng): SequenceQuestion {
    const cycle = rng.pick(LIFE_CYCLES);
    const stages = level === 0 ? cycle.short.map((i) => cycle.stages[i]) : cycle.stages;
    const used = new Set(stages.map((s) => s.emoji));
    const extras =
      level === 2
        ? rng.sample(
            LIFE_CYCLES.filter((c) => c !== cycle)
              .flatMap((c) => c.stages)
              .filter((s) => !used.has(s.emoji)),
            1,
          )
        : [];
    const tiles = rng.shuffle([...stages, ...extras]).map((s, i) => ({ id: `t${i}`, label: s.emoji, small: s.name }));
    return {
      kind: 'sequence',
      key: `lc:${level}:${cycle.name}`,
      prompt: { text: `Put the ${cycle.name} in order, from first to last` },
      tiles,
      answer: stages.map((s) => s.emoji),
      explain: {
        text: stages.map((s) => s.name).join(' → '),
        visual: { type: 'row', items: stages.map((s) => s.emoji) },
      },
    };
  },
};
