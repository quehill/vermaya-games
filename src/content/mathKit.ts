import type { Rng } from '../engine/types';

/** Countable things for math pictures and story problems. */
export interface Thing {
  e: string;
  one: string;
  many: string;
}

export const THINGS: Thing[] = [
  { e: '🍎', one: 'apple', many: 'apples' },
  { e: '🐟', one: 'fish', many: 'fish' },
  { e: '⭐', one: 'star', many: 'stars' },
  { e: '🚗', one: 'car', many: 'cars' },
  { e: '🐞', one: 'ladybug', many: 'ladybugs' },
  { e: '🎈', one: 'balloon', many: 'balloons' },
  { e: '🌸', one: 'flower', many: 'flowers' },
  { e: '🐥', one: 'chick', many: 'chicks' },
  { e: '🍪', one: 'cookie', many: 'cookies' },
  { e: '⚽', one: 'ball', many: 'balls' },
  { e: '🦋', one: 'butterfly', many: 'butterflies' },
  { e: '🍓', one: 'strawberry', many: 'strawberries' },
  { e: '🐢', one: 'turtle', many: 'turtles' },
  { e: '🧁', one: 'cupcake', many: 'cupcakes' },
  { e: '🚀', one: 'rocket', many: 'rockets' },
  { e: '🐸', one: 'frog', many: 'frogs' },
  { e: '🍌', one: 'banana', many: 'bananas' },
  { e: '🐝', one: 'bee', many: 'bees' },
];

export const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Max', 'Ivy', 'Ben', 'Ana', 'Kai', 'Lily', 'Omar'];

export function things(n: number, t: Thing): string {
  return `${n} ${n === 1 ? t.one : t.many}`;
}

/** "1, 2, 3" style counting list. */
export function countUp(from: number, to: number, step = 1): string {
  const out: number[] = [];
  for (let v = from; v <= to; v += step) out.push(v);
  return out.join(', ');
}

/** Two different random ints in [min, max]. */
export function twoDifferent(rng: Rng, min: number, max: number): [number, number] {
  const a = rng.int(min, max);
  let b = rng.int(min, max - 1);
  if (b >= a) b++;
  return [a, b];
}

/** `n` distinct random ints in [min, max]. */
export function distinctInts(rng: Rng, n: number, min: number, max: number): number[] {
  const out = new Set<number>();
  while (out.size < n) out.add(rng.int(min, max));
  return [...out];
}

export function sign(a: number, b: number): '<' | '>' | '=' {
  return a < b ? '<' : a > b ? '>' : '=';
}

export const SIGN_SAY: Record<string, string> = { '<': 'less than', '>': 'greater than', '=': 'equal to' };
