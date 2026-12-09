import type { Rng } from './types';

/** Seeded PRNG (mulberry32) so tests are deterministic. */
export function createRng(seed: number = Date.now()): Rng {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const shuffle = <T>(arr: readonly T[]): T[] => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  return {
    next,
    int,
    pick: <T>(arr: readonly T[]) => arr[Math.floor(next() * arr.length)],
    shuffle,
    sample: <T>(arr: readonly T[], n: number) => shuffle(arr).slice(0, n),
  };
}
