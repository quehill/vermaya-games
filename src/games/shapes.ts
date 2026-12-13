import { choiceQuestion, pickFormat, sortQuestion } from '../engine/question';
import { piecesEqual, shapePieces } from '../engine/geometry';
import type { Cut, Game, Question, Rng, ShapeName, Visual } from '../engine/types';

// Shapes (K.G.2-4, 1.G.1-3, 2.G.1-3, 3.G.1-2, 3.NF.1)

const SIDES: Record<ShapeName, number> = {
  circle: 0,
  oval: 0,
  triangle: 3,
  square: 4,
  rectangle: 4,
  rhombus: 4,
  trapezoid: 4,
  pentagon: 5,
  hexagon: 6,
  octagon: 8,
};

const BASIC: ShapeName[] = ['circle', 'square', 'triangle', 'rectangle'];
const MORE: ShapeName[] = [...BASIC, 'hexagon', 'oval'];
const POLYGONS: ShapeName[] = ['triangle', 'square', 'rectangle', 'rhombus', 'trapezoid', 'pentagon', 'hexagon', 'octagon'];

const art = (w: string) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
const cap = (w: string) => w[0].toUpperCase() + w.slice(1);

const pic = (shape: ShapeName, shaded?: { parts: number; filled: number }): Visual => (shaded ? { type: 'shape', shape, shaded } : { type: 'shape', shape });

function sideText(s: ShapeName): string {
  const n = SIDES[s];
  if (n === 0) return `${cap(art(s))} is round. It has no straight sides and no corners.`;
  return `Trace and count: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}. ${cap(art(s))} has ${n} sides and ${n} corners.`;
}

function shpName(rng: Rng, set: ShapeName[]): Question {
  const s = rng.pick(set);
  const others = rng.sample(
    set.filter((x) => x !== s),
    set.length > 5 ? 3 : 2,
  );
  return choiceQuestion(rng, `shp:name:${s}`, { text: 'What shape is this?', visual: pic(s) }, s, others, { text: `This is ${art(s)}. ${sideText(s)}`, visual: pic(s) }, Object.fromEntries([s, ...others].map((x) => [x, { say: x }])));
}

function shpFind(rng: Rng, set: ShapeName[]): Question {
  const s = rng.pick(set);
  const others = rng.sample(
    set.filter((x) => x !== s),
    set.length > 5 ? 3 : 2,
  );
  return choiceQuestion(
    rng,
    `shp:find:${s}:${[...others].sort().join(',')}`,
    { text: `Find the ${s}.` },
    s,
    others,
    { text: sideText(s), visual: pic(s) },
    Object.fromEntries([s, ...others].map((x) => [x, { visual: pic(x) }])),
  );
}

const REAL: { e: string; what: string; shape: ShapeName }[] = [
  { e: '🍪', what: 'cookie', shape: 'circle' },
  { e: '🍩', what: 'donut', shape: 'circle' },
  { e: '🎯', what: 'target', shape: 'circle' },
  { e: '🕒', what: 'clock', shape: 'circle' },
  { e: '🌕', what: 'full moon', shape: 'circle' },
  { e: '🚪', what: 'door', shape: 'rectangle' },
  { e: '📱', what: 'phone', shape: 'rectangle' },
  { e: '💵', what: 'dollar bill', shape: 'rectangle' },
  { e: '📺', what: 'TV', shape: 'rectangle' },
  { e: '🍕', what: 'slice of pizza', shape: 'triangle' },
  { e: '⛺', what: 'tent', shape: 'triangle' },
  { e: '📐', what: 'ruler', shape: 'triangle' },
  { e: '🧇', what: 'waffle', shape: 'square' },
  { e: '🖼️', what: 'picture frame', shape: 'square' },
  { e: '🥚', what: 'egg', shape: 'oval' },
  { e: '🏉', what: 'football', shape: 'oval' },
  { e: '🛑', what: 'stop sign', shape: 'octagon' },
];

function shpReal(rng: Rng, set: ShapeName[]): Question {
  const item = rng.pick(REAL.filter((r) => set.includes(r.shape)));
  const others = rng.sample(
    set.filter((x) => x !== item.shape),
    2,
  );
  return choiceQuestion(
    rng,
    `shp:real:${item.e}`,
    { text: `What shape is the ${item.what}?`, visual: { type: 'big', text: item.e } },
    item.shape,
    others,
    { text: `${cap(art(item.what))} looks like ${art(item.shape)}. ${sideText(item.shape)}`, visual: pic(item.shape) },
    Object.fromEntries([item.shape, ...others].map((x) => [x, { say: x }])),
  );
}

const SOLIDS: { e: string; what: string; solid: string }[] = [
  { e: '⚽', what: 'ball', solid: 'sphere' },
  { e: '🏀', what: 'basketball', solid: 'sphere' },
  { e: '🌍', what: 'globe', solid: 'sphere' },
  { e: '🍊', what: 'orange', solid: 'sphere' },
  { e: '🎲', what: 'die', solid: 'cube' },
  { e: '🧊', what: 'ice cube', solid: 'cube' },
  { e: '🥫', what: 'can', solid: 'cylinder' },
  { e: '🔋', what: 'battery', solid: 'cylinder' },
  { e: '🥁', what: 'drum', solid: 'cylinder' },
  { e: '🍦', what: 'ice cream cone', solid: 'cone' },
  { e: '🎉', what: 'party popper', solid: 'cone' },
  { e: '📦', what: 'box', solid: 'rectangular prism' },
  { e: '🧱', what: 'brick', solid: 'rectangular prism' },
];

const SOLID_HINT: Record<string, string> = {
  sphere: 'A sphere is round all over, like a ball. It can roll any way.',
  cube: 'A cube has 6 flat faces that are all squares.',
  cylinder: 'A cylinder has 2 flat circles on the ends and a curved side. It can roll and stack.',
  cone: 'A cone has 1 flat circle and comes to a point.',
  'rectangular prism': 'A rectangular prism is box-shaped. Its 6 faces are rectangles.',
};

function shpSolid(rng: Rng, withPrism: boolean): Question {
  const pool = SOLIDS.filter((s) => withPrism || s.solid !== 'rectangular prism');
  const item = rng.pick(pool);
  const names = [...new Set(pool.map((s) => s.solid))];
  const others = rng.sample(
    names.filter((n) => n !== item.solid),
    2,
  );
  return choiceQuestion(
    rng,
    `shp:solid:${item.e}`,
    { text: `What shape is the ${item.what}?`, visual: { type: 'big', text: item.e } },
    item.solid,
    others,
    { text: `It is ${art(item.solid)}. ${SOLID_HINT[item.solid]}` },
    Object.fromEntries([item.solid, ...others].map((x) => [x, { say: x }])),
  );
}

function shpFlatSolid(rng: Rng): Question {
  const flats = rng.sample(MORE, 2);
  const solids = rng.sample(SOLIDS.filter((s) => s.solid !== 'rectangular prism'), 2);
  return sortQuestion(
    rng,
    `shp:flatsolid:${[...flats, ...solids.map((s) => s.e)].sort().join(',')}`,
    { text: 'Flat shape or solid shape?', say: 'Sort them. Is it a flat shape or a solid shape?' },
    [
      { label: 'Flat', info: { say: 'flat' } },
      { label: 'Solid', info: { say: 'solid' } },
    ],
    [...flats.map((f) => ({ label: f, bin: 'Flat', info: { visual: pic(f) } })), ...solids.map((s) => ({ label: s.e, bin: 'Solid' }))],
    { text: `Flat shapes like ${art(flats[0])} lie flat on paper. Solid shapes like ${art(solids[0].solid)} (${solids[0].e}) you can hold and turn.` },
  );
}

function shpSides(rng: Rng, set: ShapeName[], corners: boolean): Question {
  const s = rng.pick(set);
  const n = SIDES[s];
  const word = corners ? 'corners' : 'sides';
  const distract = [n + 1, n - 1, n + 2, n - 2].filter((x) => x >= 0 && x !== n);
  return choiceQuestion(
    rng,
    `shp:${word}:${s}`,
    { text: `How many ${word}?`, say: `How many ${word} does this shape have?`, visual: pic(s) },
    String(n),
    rng.sample(distract, 2).map(String),
    { text: corners && n > 0 ? `Touch each corner and count: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}. ${cap(art(s))} has ${n} corners.` : sideText(s), visual: pic(s) },
  );
}

function shpWhichSides(rng: Rng, set: ShapeName[]): Question {
  const polys = set.filter((s) => SIDES[s] > 0);
  const s = rng.pick(polys);
  const n = SIDES[s];
  const others = rng.sample(
    set.filter((x) => SIDES[x] !== n),
    2,
  );
  return choiceQuestion(
    rng,
    `shp:which:${n}:${s}:${[...others].sort().join(',')}`,
    { text: `Which shape has ${n} sides?` },
    s,
    others,
    { text: `Count the sides of each shape. The ${s} has ${n} sides.`, visual: pic(s) },
    Object.fromEntries([s, ...others].map((x) => [x, { visual: pic(x) }])),
  );
}

function shpSortSides(rng: Rng): Question {
  const pool: ShapeName[] = ['triangle', 'square', 'rectangle', 'rhombus', 'trapezoid', 'hexagon', 'pentagon'];
  let items = rng.sample(pool, 4);
  if (!items.some((s) => SIDES[s] === 3)) items = ['triangle', ...items.slice(1)];
  const bin = (s: ShapeName) => (SIDES[s] === 3 ? '3 sides' : SIDES[s] === 4 ? '4 sides' : 'More than 4');
  return sortQuestion(
    rng,
    `shp:sortsides:${[...items].sort().join(',')}`,
    { text: 'Sort by number of sides.' },
    [{ label: '3 sides' }, { label: '4 sides' }, { label: 'More than 4' }],
    items.map((s) => ({ label: s, bin: bin(s), info: { visual: pic(s) } })),
    { text: items.map((s) => `${s}: ${SIDES[s]} sides`).join('. ') + '.' },
  );
}

function shpSortQuad(rng: Rng): Question {
  const quads = rng.sample(['square', 'rectangle', 'rhombus', 'trapezoid'] as ShapeName[], 2);
  const non = rng.sample(['triangle', 'pentagon', 'hexagon', 'octagon', 'circle'] as ShapeName[], 2);
  const items = [...quads, ...non];
  return sortQuestion(
    rng,
    `shp:quad:${[...items].sort().join(',')}`,
    { text: 'Is it a quadrilateral?', say: 'Sort the shapes. A quadrilateral has exactly 4 straight sides.' },
    [
      { label: 'Quadrilateral', info: { say: 'quadrilateral' } },
      { label: 'Not', info: { say: 'not a quadrilateral' } },
    ],
    items.map((s) => ({ label: s, bin: SIDES[s] === 4 ? 'Quadrilateral' : 'Not', info: { visual: pic(s) } })),
    { text: `A quadrilateral has exactly 4 straight sides. ${quads.join(' and ')} have 4 sides. ${non.map((s) => `${s}: ${SIDES[s] || 'no straight'} sides`).join(', ')}.` },
  );
}

const RIDDLES: { clue: string; shape: ShapeName }[] = [
  { clue: 'I have 4 equal sides and 4 square corners.', shape: 'square' },
  { clue: 'I have 4 square corners. Two of my sides are long and two are short.', shape: 'rectangle' },
  { clue: 'I have 4 equal sides, but my corners are not square.', shape: 'rhombus' },
  { clue: 'I have 4 sides. Only one pair of my sides goes the same way.', shape: 'trapezoid' },
  { clue: 'I have 3 sides and 3 corners.', shape: 'triangle' },
  { clue: 'I have 5 sides and 5 corners.', shape: 'pentagon' },
  { clue: 'I have 6 sides and 6 corners.', shape: 'hexagon' },
  { clue: 'I have 8 sides. You see me on a stop sign.', shape: 'octagon' },
  { clue: 'I am round. I have no corners.', shape: 'circle' },
];

function shpRiddle(rng: Rng): Question {
  const r = rng.pick(RIDDLES);
  const close = RIDDLES.filter((x) => x.shape !== r.shape && SIDES[x.shape] === SIDES[r.shape]).map((x) => x.shape);
  const pool = close.length >= 2 ? close : [...close, ...POLYGONS.filter((s) => s !== r.shape && !close.includes(s))];
  const others = [...close.slice(0, 2), ...rng.sample(pool.filter((s) => !close.slice(0, 2).includes(s)), 3)].slice(0, 3);
  return choiceQuestion(
    rng,
    `shp:riddle:${r.shape}`,
    { text: `${r.clue} What am I?` },
    r.shape,
    others,
    { text: `${r.clue} That is ${art(r.shape)}.`, visual: pic(r.shape) },
    Object.fromEntries([r.shape, ...others].map((x) => [x, { visual: pic(x), say: x }])),
  );
}

function shpBySides(rng: Rng): Question {
  const s = rng.pick(['triangle', 'pentagon', 'hexagon', 'octagon'] as ShapeName[]);
  const others = (['triangle', 'pentagon', 'hexagon', 'octagon'] as ShapeName[]).filter((x) => x !== s);
  return choiceQuestion(
    rng,
    `shp:byside:${s}`,
    { text: `A shape with ${SIDES[s]} sides is a…` },
    s,
    rng.sample(others, 2),
    { text: `Tri means 3, penta means 5, hexa means 6, octa means 8. ${cap(art(s))} has ${SIDES[s]} sides.`, visual: pic(s) },
    Object.fromEntries((['triangle', 'pentagon', 'hexagon', 'octagon'] as ShapeName[]).map((x) => [x, { say: x }])),
  );
}

// ── Fractions of shapes

const FRACTION_SHAPES: ShapeName[] = ['circle', 'rectangle', 'square'];

/** One way of cutting a shape, e.g. a hexagon into 3 rhombi, or a square into 4 not-equal strips. */
interface Cutting {
  shape: ShapeName;
  cut: Cut;
  parts: number;
  unequal: boolean;
}

const CUT_OPTIONS: [ShapeName, Cut][] = [
  ['circle', 'wedges'],
  ['circle', 'strips'],
  ['rectangle', 'strips'],
  ['rectangle', 'grid'],
  ['square', 'strips'],
  ['square', 'grid'],
  ['square', 'diagonals'],
  ['triangle', 'tri'],
  ['hexagon', 'hex'],
];

/** Every drawable cutting, checked against the drawing so "equal" really means equal areas. */
const CUTTINGS: Cutting[] = CUT_OPTIONS.flatMap(([shape, cut]) =>
  [2, 3, 4, 6, 8].flatMap((parts) =>
    [false, true].flatMap((unequal) => {
      const pieces = shapePieces(shape, parts, cut, unequal);
      return pieces && pieces.length === parts && piecesEqual(pieces) === !unequal ? [{ shape, cut, parts, unequal }] : [];
    }),
  ),
);

const cuttings = (parts: number[], unequal: boolean) => CUTTINGS.filter((c) => parts.includes(c.parts) && c.unequal === unequal);
const cutLabel = (c: Cutting) => `${c.shape} ${c.cut} ${c.parts}${c.unequal ? ' uneven' : ''}`;
const cutPic = (c: Cutting, filled = 0): Visual => ({ type: 'shape', shape: c.shape, shaded: { parts: c.parts, filled, cut: c.cut, ...(c.unequal ? { unequal: true } : {}) } });
const sameSize = (c: Cutting) => CUTTINGS.find((o) => o.shape === c.shape && o.parts === c.parts && !o.unequal);
const PART_NAME: Record<number, [string, string]> = {
  2: ['half', 'halves'],
  3: ['third', 'thirds'],
  4: ['fourth', 'fourths'],
  6: ['sixth', 'sixths'],
  8: ['eighth', 'eighths'],
};
const NUMBER_WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const GLYPH: Record<string, string> = { '1/2': '½', '1/3': '⅓', '1/4': '¼', '2/3': '⅔', '3/4': '¾' };

function fracLabel(k: number, n: number, glyphs: boolean): string {
  return glyphs ? GLYPH[`${k}/${n}`] ?? `${k}/${n}` : `${k}/${n}`;
}

function fracSay(k: number, n: number): string {
  const [one, many] = PART_NAME[n];
  return `${NUMBER_WORD[k]} ${k === 1 ? one : many}`;
}

function shpWhichParts(rng: Rng, denoms: number[]): Question {
  const n = rng.pick(denoms);
  const right = rng.pick(cuttings([n], false));
  const uneven = cuttings([n], true);
  const lookalike = rng.pick(uneven.filter((c) => c.shape === right.shape).length ? uneven.filter((c) => c.shape === right.shape) : uneven);
  const other = rng.pick(cuttings([2, 3, 4].filter((p) => p !== n), false));
  const all = [right, lookalike, other];
  const name = PART_NAME[n][1];
  return choiceQuestion(
    rng,
    `shp:equal:${name}:${all.map(cutLabel).join(',')}`,
    { text: `Which shows ${name}?` },
    cutLabel(right),
    [lookalike, other].map(cutLabel),
    {
      text: `${cap(name)} means ${NUMBER_WORD[n]} equal parts. The ${lookalike.shape === right.shape ? `other ${lookalike.shape}` : lookalike.shape} has ${NUMBER_WORD[n]} parts too, but they are not the same size.`,
      visual: cutPic(right),
    },
    Object.fromEntries(all.map((c) => [cutLabel(c), { visual: cutPic(c) }])),
  );
}

/** "Are the parts equal?" — equal parts must be the same size (1.G.3, 2.G.3). */
function shpEqualYN(rng: Rng, denoms: number[]): Question {
  const unequal = rng.next() < 0.5;
  const c = rng.pick(cuttings(denoms, unequal));
  const fair = sameSize(c);
  return choiceQuestion(
    rng,
    `shp:eqyn:${cutLabel(c)}`,
    { text: 'Are the parts equal?', say: 'Look at the parts. Are they equal, all the same size?', visual: cutPic(c) },
    unequal ? 'Not equal' : 'Equal',
    [unequal ? 'Equal' : 'Not equal'],
    unequal
      ? { text: `Some parts are bigger than others, so they are not equal. Equal parts are all the same size, like these.`, visual: fair ? cutPic(fair) : cutPic(c) }
      : { text: `All ${NUMBER_WORD[c.parts]} parts are the same size, so they are equal parts: ${PART_NAME[c.parts][1]}.`, visual: cutPic(c) },
    { Equal: { say: 'equal' }, 'Not equal': { say: 'not equal' } },
  );
}

function shpEqualSort(rng: Rng, denoms: number[]): Question {
  const fair = rng.sample(cuttings(denoms, false), 2);
  const unfair = rng.sample(cuttings(denoms, true), 2);
  const items = [...fair, ...unfair];
  return sortQuestion(
    rng,
    `shp:eqsort:${items.map(cutLabel).sort().join(',')}`,
    { text: 'Equal parts or not?', say: 'Sort the shapes. Are the parts equal, or not equal?' },
    [
      { label: 'Equal', info: { say: 'equal parts' } },
      { label: 'Not equal', info: { say: 'not equal parts' } },
    ],
    items.map((c) => ({ label: cutLabel(c), bin: c.unequal ? 'Not equal' : 'Equal', info: { visual: cutPic(c) } })),
    { text: 'Equal parts are all the same size. If one part is bigger than another, the parts are not equal.' },
  );
}

function shpPart(rng: Rng, fracs: [number, number][], glyphs: boolean, pool: ShapeName[] = FRACTION_SHAPES): Question {
  const [k, n] = rng.pick(fracs);
  const options = cuttings([n], false).filter((c) => pool.includes(c.shape));
  const c = rng.pick(options.length ? options : cuttings([n], false));
  const right = fracLabel(k, n, glyphs);
  const opts = fracs.filter(([a, b]) => !(a === k && b === n)).map(([a, b]) => fracLabel(a, b, glyphs));
  if (!glyphs) {
    opts.push(`${n - k}/${n}`, `${k}/${n + 1}`, `${k + 1}/${n}`);
  }
  const value = (l: string) => {
    const f = fracs.find(([a, b]) => fracLabel(a, b, glyphs) === l);
    const [a, b] = f ?? l.split('/').map(Number);
    return a / b;
  };
  const distract = rng.sample([...new Set(opts.filter((o) => o !== right && !o.startsWith('0/') && value(o) !== k / n))], 3);
  const all = [right, ...distract];
  const sayOf = (l: string) => {
    const f = fracs.find(([a, b]) => fracLabel(a, b, glyphs) === l);
    if (f) return fracSay(f[0], f[1]);
    const [a, b] = l.split('/').map(Number);
    return PART_NAME[b] && a <= 8 ? fracSay(a, b) : `${a} over ${b}`;
  };
  return choiceQuestion(
    rng,
    `shp:part:${cutLabel(c)}:${k}/${n}`,
    { text: 'What part is shaded?', visual: cutPic(c, k) },
    right,
    distract,
    {
      text: `There are ${n} equal parts and ${k} ${k === 1 ? 'is' : 'are'} shaded. That is ${fracSay(k, n)}: ${k}/${n}.`,
      visual: cutPic(c, k),
    },
    Object.fromEntries(all.map((l) => [l, { say: sayOf(l) }])),
  );
}

/** Each equal part is 1/n of the whole (3.G.2). */
function shpUnit(rng: Rng): Question {
  const c = rng.pick(cuttings([2, 3, 4, 6, 8], false));
  const n = c.parts;
  const wrong = rng.sample([2, 3, 4, 6, 8].filter((x) => x !== n), 2).map((x) => `1/${x}`);
  wrong.push(`${n}/1`);
  return choiceQuestion(
    rng,
    `shp:unit:${cutLabel(c)}`,
    { text: 'Each part is what fraction of the whole?', visual: cutPic(c, 1) },
    `1/${n}`,
    wrong,
    { text: `The whole is cut into ${n} equal parts, so each part is 1/${n}: ${fracSay(1, n)} of the whole.`, visual: cutPic(c, 1) },
    Object.fromEntries([`1/${n}`, ...wrong].map((l) => [l, { say: l.endsWith('/1') ? `${n} over 1` : fracSay(1, Number(l.slice(2))) }])),
  );
}

function shpCountParts(rng: Rng, denoms: number[]): Question {
  const c = rng.pick(cuttings(denoms, false));
  const n = c.parts;
  return choiceQuestion(
    rng,
    `shp:parts:${cutLabel(c)}`,
    { text: 'How many equal parts?', visual: cutPic(c) },
    String(n),
    rng.sample([2, 3, 4, 6, 8].filter((x) => x !== n), 2).map(String),
    { text: `Count the parts: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}. ${cap(NUMBER_WORD[n])} equal parts are called ${PART_NAME[n][1]}.`, visual: cutPic(c) },
  );
}

function shpBiggerPart(rng: Rng, denoms: number[]): Question {
  const shape = rng.pick(FRACTION_SHAPES);
  const [a, b] = rng.sample(denoms, 2);
  const big = Math.min(a, b);
  const small = Math.max(a, b);
  const lab = (n: number) => PART_NAME[n][0];
  return choiceQuestion(
    rng,
    `shp:bigger:${shape}:${a}-${b}`,
    { text: 'Which shaded piece is bigger?', say: 'Both are the same size shape. Which shaded piece is bigger?' },
    lab(big),
    [lab(small)],
    { text: `More equal parts means smaller pieces. One ${lab(big)} is bigger than one ${lab(small)}.`, visual: pic(shape, { parts: big, filled: 1 }) },
    { [lab(a)]: { visual: pic(shape, { parts: a, filled: 1 }) }, [lab(b)]: { visual: pic(shape, { parts: b, filled: 1 }) } },
  );
}

export const shapesGame: Game = {
  id: 'shapes',
  subject: 'math',
  title: 'Shapes',
  icon: '🔷',
  levels: [
    { grade: 0, name: 'Circle, square, triangle' },
    { grade: 0, name: 'More shapes & solids' },
    { grade: 1, name: 'Sides and corners' },
    { grade: 1, name: 'Halves and fourths' },
    { grade: 2, name: 'Polygons and thirds' },
    { grade: 3, name: 'Quadrilaterals & fractions' },
  ],
  generate(level, rng) {
    switch (level) {
      case 0:
        return pickFormat(rng, [
          [3, () => shpName(rng, BASIC)],
          [3, () => shpFind(rng, BASIC)],
          [2, () => shpReal(rng, BASIC)],
        ]);
      case 1:
        return pickFormat(rng, [
          [2, () => shpName(rng, MORE)],
          [2, () => shpFind(rng, MORE)],
          [2, () => shpReal(rng, [...MORE, 'octagon'])],
          [2, () => shpSolid(rng, false)],
          [1, () => shpFlatSolid(rng)],
        ]);
      case 2:
        return pickFormat(rng, [
          [2, () => shpSides(rng, [...MORE, 'pentagon', 'rhombus', 'trapezoid'], false)],
          [2, () => shpSides(rng, POLYGONS, true)],
          [2, () => shpWhichSides(rng, POLYGONS.filter((s) => s !== 'square' && s !== 'rhombus' && s !== 'trapezoid'))],
          [1, () => shpSortSides(rng)],
          [2, () => shpSolid(rng, true)],
        ]);
      case 3:
        return pickFormat(rng, [
          [2, () => shpWhichParts(rng, [2, 4])],
          [2, () => shpEqualYN(rng, [2, 4])],
          [1, () => shpEqualSort(rng, [2, 4])],
          [3, () => shpPart(rng, [[1, 2], [1, 4], [3, 4]], true)],
          [2, () => shpCountParts(rng, [2, 4])],
          [1, () => shpBiggerPart(rng, [2, 4])],
        ]);
      case 4:
        return pickFormat(rng, [
          [2, () => shpWhichParts(rng, [2, 3, 4])],
          [1, () => shpEqualYN(rng, [2, 3, 4])],
          [1, () => shpEqualSort(rng, [2, 3, 4])],
          [2, () => shpPart(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]], true, [...FRACTION_SHAPES, 'triangle', 'hexagon'])],
          [2, () => shpName(rng, POLYGONS)],
          [2, () => shpBySides(rng)],
          [1, () => shpBiggerPart(rng, [2, 3, 4])],
        ]);
      default:
        return pickFormat(rng, [
          [2, () => shpSortQuad(rng)],
          [2, () => shpRiddle(rng)],
          [3, () =>
            shpPart(
              rng,
              [2, 3, 4, 6, 8].flatMap((n) => Array.from({ length: n - 1 }, (_, i) => [i + 1, n] as [number, number])),
              false,
              [...FRACTION_SHAPES, 'triangle', 'hexagon'],
            )],
          [2, () => shpUnit(rng)],
          [1, () => shpEqualYN(rng, [3, 4, 6, 8])],
          [1, () => shpCountParts(rng, [3, 4, 6, 8])],
          [1, () => shpBiggerPart(rng, [2, 3, 4, 6, 8])],
        ]);
    }
  },
};
