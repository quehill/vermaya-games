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

export function makeQuestion(slot: Slot, profile: Profile, game: Game, rng: Rng, history: RoundHistory): Question {
  if (slot.review) return reshuffle(slot.review.question, rng);
  const level = getProgress(profile, game).level;
  const seen = new Set(profile.games[game.id]?.seen ?? []);
  const recent = history.formats[game.id] ?? [];
  const last = recent[recent.length - 1];
  // Best: new this round, not seen lately, and a format this game hasn't used in its last few questions.
  // Fall back step by step so small pools still work.
  let best: { q: Question; score: number } | undefined;
  for (let i = 0; i < 24; i++) {
    const q = game.generate(level, rng);
    const score =
      (history.noAudio && q.prompt.listen ? 16 : 0) +
      (history.keys.has(q.key) ? 8 : 0) +
      (seen.has(q.key) ? 4 : 0) +
      (q.format === last ? 2 : 0) +
      (recent.slice(-3).includes(q.format) ? 1 : 0);
    if (!best || score < best.score) best = { q, score };
    if (score === 0) break;
  }
  return best!.q;
}

export interface RoundHistory {
  keys: Set<string>;
  /** Formats used so far this round, per game, oldest first. */
  formats: Record<string, (string | undefined)[]>;
  /** Device can't speak: avoid questions that depend on hearing something. */
  noAudio?: boolean;
}

export function newHistory(noAudio = false): RoundHistory {
  return { keys: new Set(), formats: {}, noAudio };
}

export function remember(history: RoundHistory, gameId: string, q: Question): void {
  history.keys.add(q.key);
  history.formats[gameId] = [...(history.formats[gameId] ?? []), q.format];
}
