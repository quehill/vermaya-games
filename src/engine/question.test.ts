import { describe, expect, it } from 'vitest';
import { createRng } from './rng';
import { choiceLayout, choiceQuestion, isCorrectSwap, reshuffle, swapQuestion, visibleLength } from './question';
import { area, piecesEqual, shapePieces, outline } from './geometry';
import type { Cut, ShapeName } from './types';
import { hops } from '../games/math';
import { FLYING_THINGS, GROUND_THINGS, POS_REFS, positionScene, relationsFor } from '../content/positions';

const explain = { text: 'why' };

describe('swap questions', () => {
  const q = swapQuestion(createRng(1), 'wb:chain:cat>cot', { text: 'Make cot', listen: 'cot' }, ['c', 'a', 't'], ['c', 'o', 't'], ['i', 'o', 'u'], explain);

  it('offers the needed letter once, plus the extras', () => {
    expect([...q.bank].sort()).toEqual(['i', 'o', 'u']);
    expect(q.format).toBe('wb:chain');
  });

  it('checks the finished word', () => {
    expect(isCorrectSwap(q, ['c', 'o', 't'])).toBe(true);
    expect(isCorrectSwap(q, ['c', 'a', 't'])).toBe(false);
    expect(isCorrectSwap(q, ['c', 'u', 't'])).toBe(false);
  });

  it('reshuffles only the bank', () => {
    const r = reshuffle(q, createRng(5));
    expect(r.kind).toBe('swap');
    if (r.kind !== 'swap') return;
    expect([...r.bank].sort()).toEqual([...q.bank].sort());
    expect(r.parts).toEqual(q.parts);
  });
});

describe('choice layout', () => {
  it('uses one column for sentence answers', () => {
    const q = choiceQuestion(createRng(1), 'x:y', { text: '?' }, 'It turns into steam.', ['It melts.', 'Nothing happens.'], explain);
    expect(choiceLayout(q)).toBe('list');
  });

  it('keeps short labels in the grid and honours a row layout without reordering it', () => {
    const q = choiceQuestion(createRng(1), 'x:y', { text: '?' }, '7', ['8', '9'], explain);
    expect(choiceLayout(q)).toBe('grid');
    const row = { ...q, layout: 'row' as const };
    expect(choiceLayout(row)).toBe('row');
    expect(reshuffle(row, createRng(9))).toEqual(row);
  });

  it('counts emoji and :art: tokens as one character', () => {
    expect(visibleLength(':tadpole:')).toBe(1);
    expect(visibleLength('🌬️')).toBe(1);
    expect(visibleLength('cat')).toBe(3);
  });
});

describe('cut shapes', () => {
  const cases: [ShapeName, Cut, number][] = [
    ['circle', 'wedges', 4],
    ['circle', 'strips', 2],
    ['square', 'grid', 4],
    ['square', 'diagonals', 4],
    ['square', 'diagonals', 2],
    ['rectangle', 'strips', 3],
    ['rectangle', 'grid', 6],
    ['triangle', 'tri', 2],
    ['triangle', 'tri', 3],
    ['triangle', 'tri', 4],
    ['hexagon', 'hex', 2],
    ['hexagon', 'hex', 3],
    ['hexagon', 'hex', 6],
  ];
  for (const [shape, cut, n] of cases) {
    it(`${shape} ${cut} ${n}: equal parts are equal, uneven parts are not, and parts fill the shape`, () => {
      const fair = shapePieces(shape, n, cut, false)!;
      const uneven = shapePieces(shape, n, cut, true)!;
      expect(fair).toHaveLength(n);
      expect(uneven).toHaveLength(n);
      expect(piecesEqual(fair)).toBe(true);
      expect(piecesEqual(uneven)).toBe(false);
      const whole = area(outline(shape));
      for (const pieces of [fair, uneven]) {
        const sum = pieces.reduce((s, p) => s + area(p), 0);
        expect(Math.abs(sum - whole) / whole).toBeLessThan(0.01);
      }
    });
  }

  it('refuses cuts it cannot draw', () => {
    expect(shapePieces('pentagon', 2, 'strips')).toBeNull();
    expect(shapePieces('hexagon', 4, 'hex')).toBeNull();
  });
});

describe('number line hops', () => {
  it('uses one hop per unit for short distances and one big hop otherwise', () => {
    expect(hops(8, 10, 1)).toEqual([
      { from: 8, to: 9, label: '+1' },
      { from: 9, to: 10, label: '+1' },
    ]);
    expect(hops(50, 20, 10)).toHaveLength(3);
    expect(hops(5, 25, 1)).toEqual([{ from: 5, to: 25, label: '+20' }]);
    expect(hops(30, 20, 1, 4)).toEqual([{ from: 30, to: 20, label: '−10' }]);
  });
});

describe('position scenes', () => {
  it('keeps every picture inside the scene', () => {
    for (const ref of POS_REFS) {
      for (const flying of [false, true]) {
        for (const rel of relationsFor(ref, flying || !!ref.sky)) {
          const thing = (flying || ref.sky ? FLYING_THINGS : GROUND_THINGS)[0];
          const scene = positionScene(thing, rel, ref);
          for (const it of scene.items) {
            const halfW = ((it.size ?? 22) * 1.15) / 2;
            const halfH = halfW / 0.75;
            expect(it.x - halfW, `${rel} ${ref.n}`).toBeGreaterThan(-3);
            expect(it.x + halfW, `${rel} ${ref.n}`).toBeLessThan(103);
            expect(it.y - halfH, `${rel} ${ref.n}`).toBeGreaterThan(-3);
            expect(it.y + halfH, `${rel} ${ref.n}`).toBeLessThan(103);
          }
        }
      }
    }
  });
});
