import { describe, expect, it } from 'vitest';
import { GAMES } from './index';
import { createRng } from '../engine/rng';
import { GAME_ROUND_LENGTH } from '../engine/session';
import type { Choice, Question } from '../engine/types';

function expectChoices(list: Choice[]) {
  expect(new Set(list.map((c) => c.id)).size).toBe(list.length);
  for (const c of list) expect(c.label).not.toMatch(/undefined|NaN/);
}

function checkQuestion(q: Question) {
  expect(q.key).toBeTruthy();
  expect(q.format, `format for ${q.key}`).toBeTruthy();
  expect(q.key.startsWith(q.format!)).toBe(true);
  expect(q.prompt.text).toBeTruthy();
  expect(q.explain.text).toBeTruthy();
  expect(JSON.parse(JSON.stringify(q))).toEqual(q);
  switch (q.kind) {
    case 'choice': {
      const labels = q.choices.map((c) => c.label);
      expect(new Set(labels).size).toBe(labels.length);
      expect(q.choices.length).toBeGreaterThanOrEqual(2);
      expect(q.choices.some((c) => c.id === q.answer)).toBe(true);
      expectChoices(q.choices);
      break;
    }
    case 'sequence': {
      const remaining = q.tiles.map((t) => t.label);
      for (const a of q.answer) {
        const i = remaining.indexOf(a);
        expect(i, `${a} missing from tiles ${q.tiles.map((t) => t.label)}`).toBeGreaterThanOrEqual(0);
        remaining.splice(i, 1);
      }
      expectChoices(q.tiles);
      break;
    }
    case 'sort': {
      expect(q.bins.length).toBeGreaterThanOrEqual(2);
      expect(q.items.length).toBeGreaterThanOrEqual(2);
      expectChoices(q.bins);
      expectChoices(q.items);
      for (const it of q.items) expect(q.bins.map((b) => b.id)).toContain(q.answer[it.id]);
      break;
    }
    case 'build': {
      expect(q.answer).toBeGreaterThan(0);
      expect(q.units.length).toBeGreaterThanOrEqual(1);
      if (q.max !== undefined) expect(q.answer).toBeLessThanOrEqual(q.max);
      // The answer must be reachable with the units offered.
      const smallest = Math.min(...q.units.map((u) => u.value));
      expect(q.answer % smallest).toBe(0);
      break;
    }
    case 'swap': {
      expect(q.answer.length).toBe(q.parts.length);
      expect(q.answer).not.toEqual(q.parts);
      expect(new Set(q.bank).size).toBe(q.bank.length);
      // Every changed spot can be filled from the bank.
      q.answer.forEach((a, i) => {
        if (a !== q.parts[i]) expect(q.bank).toContain(a);
      });
      break;
    }
  }
}

describe('game generators', () => {
  for (const game of GAMES) {
    for (let level = 0; level < game.levels.length; level++) {
      it(`${game.id} level ${level} makes valid, varied questions`, () => {
        const keys = new Set<string>();
        const formats = new Set<string>();
        for (let seed = 1; seed <= 400; seed++) {
          const q = game.generate(level, createRng(seed * 7919 + level));
          checkQuestion(q);
          keys.add(q.key);
          formats.add(q.format!);
        }
        // Variety: several question types per level, and enough distinct questions to fill a round.
        expect(formats.size, `${game.id} L${level} formats`).toBeGreaterThanOrEqual(2);
        expect(keys.size, `${game.id} L${level} distinct questions`).toBeGreaterThanOrEqual(GAME_ROUND_LENGTH);
      });
    }
  }

  it('math equations are answered correctly', () => {
    const game = GAMES.find((g) => g.id === 'math-facts')!;
    let checked = 0;
    for (let level = 0; level < game.levels.length; level++) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = game.generate(level, createRng(seed));
        if (q.kind !== 'choice' || q.prompt.visual?.type !== 'equation') continue;
        const text = q.prompt.visual.text;
        const answer = q.choices.find((c) => c.id === q.answer)!.label;
        const solved = text.replace('?', answer).replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
        const [lhs, rhs] = solved.split('=');
        if (answer === '✅' || answer === '❌') continue;
        expect(Function(`return (${lhs}) === (${rhs})`)(), `${text} -> ${answer}`).toBe(true);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(500);
  });

  it('game ids are unique and levels are ordered by grade', () => {
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length);
    for (const g of GAMES) {
      for (let i = 1; i < g.levels.length; i++) expect(g.levels[i].grade).toBeGreaterThanOrEqual(g.levels[i - 1].grade);
    }
  });
});
