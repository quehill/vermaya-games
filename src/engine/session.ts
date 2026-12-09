import { dueReviews, getProgress, isRecommended } from './adaptive';
import { reshuffle } from './question';
import type { Game, Profile, Question, ReviewItem, Rng } from './types';

export type RoundMode = { type: 'game'; gameId: string } | { type: 'mix' };

export interface Slot {
  gameId: string;
  review?: ReviewItem;
}

export const GAME_ROUND_LENGTH = 8;
export const MIX_ROUND_LENGTH = 10;

export function mixGames(profile: Profile, games: Game[]): Game[] {
  const played = games.filter((g) => (profile.games[g.id]?.answered ?? 0) > 0);
  const recommended = games.filter((g) => isRecommended(g, profile.grade));
  const pool = played.length >= 3 ? played : [...played, ...recommended.filter((g) => !played.includes(g))];
  return pool.length ? pool : games;
}

/**
 * Plans a round. Daily Mix interleaves several games (interleaved practice);
 * both modes weave in due spaced-review items.
 */
export function planRound(profile: Profile, games: Game[], mode: RoundMode, rng: Rng, now: number): Slot[] {
  if (mode.type === 'game') {
    const reviews = dueReviews(profile, now, mode.gameId).slice(0, 2);
    const slots: Slot[] = Array.from({ length: GAME_ROUND_LENGTH - reviews.length }, () => ({ gameId: mode.gameId }));
    reviews.forEach((r, i) => slots.splice(Math.min(slots.length, 2 + i * 3), 0, { gameId: r.gameId, review: r }));
    return slots;
  }

  const pool = mixGames(profile, games);
  const known = new Set(games.map((g) => g.id));
  const reviews = dueReviews(profile, now)
    .filter((r) => known.has(r.gameId))
    .slice(0, 3);
  const fresh: Slot[] = [];
  let order = rng.shuffle(pool);
  while (fresh.length < MIX_ROUND_LENGTH - reviews.length) {
    if (!order.length) {
      order = rng.shuffle(pool);
      // Avoid the same game twice in a row across reshuffles.
      if (order.length > 1 && order[0].id === fresh[fresh.length - 1]?.gameId) order.push(order.shift()!);
    }
    fresh.push({ gameId: order.shift()!.id });
  }
  reviews.forEach((r, i) => fresh.splice(Math.min(fresh.length, 1 + i * 3), 0, { gameId: r.gameId, review: r }));
  return fresh;
}

export function makeQuestion(slot: Slot, profile: Profile, game: Game, rng: Rng, usedKeys: Set<string>): Question {
  if (slot.review) return reshuffle(slot.review.question, rng);
  const level = getProgress(profile, game).level;
  let q = game.generate(level, rng);
  for (let i = 0; i < 8 && usedKeys.has(q.key); i++) q = game.generate(level, rng);
  return q;
}
