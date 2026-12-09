import { describe, expect, it } from 'vitest';
import { GAMES } from './index';
import { createRng } from '../engine/rng';

describe('game generators', () => {
  for (const game of GAMES) {
    for (let level = 0; level < game.levels.length; level++) {
      it(`${game.id} level ${level} makes valid questions`, () => {
        for (let seed = 1; seed <= 300; seed++) {
          const q = game.generate(level, createRng(seed * 7919 + level));
          expect(q.key).toBeTruthy();
          expect(q.prompt.text).toBeTruthy();
          expect(q.explain.text).toBeTruthy();
          expect(JSON.parse(JSON.stringify(q))).toEqual(q);
          if (q.kind === 'choice') {
            const labels = q.choices.map((c) => c.label);
            expect(new Set(labels).size).toBe(labels.length);
            expect(new Set(q.choices.map((c) => c.id)).size).toBe(q.choices.length);
            expect(q.choices.length).toBeGreaterThanOrEqual(2);
            expect(q.choices.some((c) => c.id === q.answer)).toBe(true);
            for (const l of labels) expect(l).not.toMatch(/undefined|NaN/);
          } else {
            const pool = q.tiles.map((t) => t.label);
            const remaining = pool.slice();
            for (const a of q.answer) {
              const i = remaining.indexOf(a);
              expect(i, `${a} missing from tiles ${pool}`).toBeGreaterThanOrEqual(0);
              remaining.splice(i, 1);
            }
            expect(new Set(q.tiles.map((t) => t.id)).size).toBe(q.tiles.length);
          }
        }
      });
    }
  }

  it('math answers are correct', () => {
    const game = GAMES.find((g) => g.id === 'math-facts')!;
    for (let level = 0; level < game.levels.length; level++) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = game.generate(level, createRng(seed));
        if (q.kind !== 'choice' || q.prompt.visual?.type !== 'equation') throw new Error('unexpected');
        const [, a, op, b] = q.prompt.visual.text.match(/^(\d+) (.) (\d+)/)!;
        const expected = op === '+' ? +a + +b : op === '−' ? +a - +b : +a * +b;
        expect(expected).toBeGreaterThanOrEqual(0);
        expect(q.choices.find((c) => c.id === q.answer)!.label).toBe(String(expected));
      }
    }
  });

  it('game ids are unique and levels are ordered by grade', () => {
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length);
    for (const g of GAMES) {
      for (let i = 1; i < g.levels.length; i++) expect(g.levels[i].grade).toBeGreaterThanOrEqual(g.levels[i - 1].grade);
    }
  });
});
