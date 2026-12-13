import type { SceneItem, SceneVisual } from '../engine/types';

// Position words (K.G.1: above, below, beside, in front of, behind, next to; plus on, in, under, between).
// Scenes are drawn on a 4:3 box: x and y are percents of the width and height, sizes percents of the width.

export type Relation = 'on' | 'in' | 'under' | 'next to' | 'behind' | 'in front of' | 'above' | 'below' | 'between';

export interface PosThing {
  e: string;
  n: string;
}

export interface PosRef extends PosThing {
  /** Plural, for "between the two boxes". */
  many: string;
  size: number;
  /** Where "on" sits, as a fraction of the picture's height from its top (a chair seat is lower than a box top). */
  seat: number;
  rels: Relation[];
  /** Drawn up off the ground at this height (an open umbrella), so things can go under it. */
  raised?: number;
  /** Things that fly go with this reference (clouds). */
  sky?: boolean;
}

export const POS_REFS: PosRef[] = [
  { e: '📦', n: 'box', many: 'boxes', size: 32, seat: 0.08, rels: ['on', 'in', 'next to', 'behind', 'in front of', 'above', 'between'] },
  { e: '🧺', n: 'basket', many: 'baskets', size: 32, seat: 0.2, rels: ['in', 'next to', 'behind', 'in front of', 'between'] },
  { e: '🪑', n: 'chair', many: 'chairs', size: 48, seat: 0.52, rels: ['on', 'under', 'next to', 'behind'] },
  { e: '☂️', n: 'umbrella', many: 'umbrellas', size: 32, seat: 0.06, rels: ['under', 'next to', 'above'], raised: 54 },
  { e: '🌳', n: 'tree', many: 'trees', size: 50, seat: 0, rels: ['next to', 'behind', 'in front of', 'between'] },
  { e: '☁️', n: 'cloud', many: 'clouds', size: 26, seat: 0, rels: ['above', 'below', 'next to'], sky: true },
];

export const GROUND_THINGS: PosThing[] = [
  { e: '🐈', n: 'cat' },
  { e: '🐕', n: 'dog' },
  { e: '⚽', n: 'ball' },
  { e: '🧸', n: 'teddy bear' },
  { e: '🦆', n: 'duck' },
  { e: '🐇', n: 'rabbit' },
];

export const FLYING_THINGS: PosThing[] = [
  { e: '🐦', n: 'bird' },
  { e: '🎈', n: 'balloon' },
  { e: '🦋', n: 'butterfly' },
];

/** These look alike in a small picture, so they are never offered together. */
export const LOOKALIKE: [Relation, Relation][] = [
  ['in', 'behind'],
  ['under', 'behind'],
  ['in front of', 'under'],
];

export const REL_HINT: Record<Relation, string> = {
  on: 'On means on top of it.',
  in: 'In means inside it.',
  under: 'Under means below it, with the other thing over the top.',
  'next to': 'Next to means right beside it.',
  behind: 'Behind means at the back of it, so part of it is hidden.',
  'in front of': 'In front of means closer to you, so it covers part of the other thing.',
  above: 'Above means higher up, over it.',
  below: 'Below means lower down, under it.',
  between: 'Between means in the middle of two things.',
};

const GROUND = 80;
/** Height of a picture as a percent of the scene height (pictures are about 1.15× their font size). */
const H = (size: number) => (size * 1.15) / 0.75;
const stand = (size: number, raise = 0) => GROUND - H(size) / 2 + 2 - raise;

export function sentence(thing: PosThing, rel: Relation, ref: PosRef): string {
  return rel === 'between' ? `The ${thing.n} is between the two ${ref.many}.` : `The ${thing.n} is ${rel} the ${ref.n}.`;
}

/** Draws `thing` placed `rel` the reference. With `pair`, two references are drawn (for "between" questions). */
export function positionScene(thing: PosThing, rel: Relation, ref: PosRef, pair = false): SceneVisual {
  const s = FLYING_THINGS.some((f) => f.e === thing.e) ? 18 : 22;
  const items: SceneItem[] = [];
  // e.g. "cat under the chair" (pair distractors: "cat next to the boxes").
  const alt = pair && rel !== 'between' ? `${thing.n} ${rel} the ${ref.many}` : sentence(thing, rel, ref).replace(/^The /, '').replace(' is ', ' ').replace(/\.$/, '');
  const it = (e: string, x: number, y: number, size: number, z = 1): SceneItem => ({ e, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, size, z });
  if (pair || rel === 'between') {
    const rs = Math.min(ref.size, 20);
    const ry = stand(rs);
    const top = ry - H(rs) / 2;
    items.push(it(ref.e, 22, ry, rs, 2), it(ref.e, 64, ry, rs, 2));
    if (rel === 'between') items.push(it(thing.e, 43, stand(16), 16, 3));
    else if (rel === 'on') items.push(it(thing.e, 22, top + H(rs) * ref.seat - H(s) / 2 + 3, s, 3));
    else if (rel === 'in front of') items.push(it(thing.e, 20, stand(s * 1.05, -4), s * 1.05, 3));
    else items.push(it(thing.e, 87, stand(s), s, 3));
    return { type: 'scene', items, ground: true, alt };
  }
  if (ref.sky) {
    const cloudY = rel === 'above' ? 58 : rel === 'below' ? 26 : 36;
    items.push(it(ref.e, 50, cloudY, ref.size, 1));
    if (rel === 'above') items.push(it(thing.e, 50, 18, s, 2));
    else if (rel === 'below') items.push(it(thing.e, 50, stand(s, 4), s, 2));
    else items.push(it(thing.e, 50 + 0.55 * (ref.size + s), cloudY, s, 2));
    return { type: 'scene', items, ground: true, alt };
  }
  const ry = ref.raised ?? stand(ref.size);
  const top = ry - H(ref.size) / 2;
  items.push(it(ref.e, 50, ry, ref.size, 2));
  switch (rel) {
    case 'on':
      items.push(it(thing.e, 50, top + H(ref.size) * ref.seat - H(s) / 2 + 3, s, 3));
      break;
    case 'in': {
      const small = s * 0.85;
      items.push(it(thing.e, 50, top + H(ref.size) * ref.seat + H(small) * 0.05, small, 1));
      break;
    }
    case 'under': {
      const small = s * 0.85;
      items.push(it(thing.e, 50, stand(small), small, 1));
      break;
    }
    case 'next to':
      items.push(it(thing.e, 50 + 0.5 * (ref.size + s), stand(s), s, 2));
      break;
    case 'behind':
      items.push(it(thing.e, 50 + 0.36 * ref.size, stand(s * 0.9, 10), s * 0.9, 1));
      break;
    case 'in front of':
      items.push(it(thing.e, 50 - 0.12 * ref.size, stand(s * 1.05, -4), s * 1.05, 3));
      break;
    case 'above':
      items.push(it(thing.e, 50, Math.max(H(s) / 2 + 1, top - 8 - H(s) / 2), s, 2));
      break;
    case 'below':
      items.push(it(thing.e, 50, stand(s), s, 2));
      break;
  }
  return { type: 'scene', items, ground: true, alt };
}

/** Relations a thing can be shown in with this reference (flying things go above; ground things don't). */
export function relationsFor(ref: PosRef, flying: boolean): Relation[] {
  if (ref.sky) return ref.rels;
  return ref.rels.filter((r) => (flying ? r !== 'under' : r !== 'above'));
}
