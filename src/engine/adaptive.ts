import type { Game, GameProgress, Grade, Profile, Question } from './types';

export const DAY_MS = 24 * 60 * 60 * 1000;
/** Leitner box intervals: box 0 = later this/next session, then days. */
export const REVIEW_INTERVALS_MS = [10 * 60 * 1000, 1 * DAY_MS, 3 * DAY_MS, 7 * DAY_MS, 16 * DAY_MS];
export const MAX_REVIEWS = 80;
/** How many recent question keys per game to remember across sessions. */
export const SEEN_LIMIT = 40;

/** Level-up when at least 5 of the last 6 first tries are correct (~85% rule). */
const UP_WINDOW = 6;
const UP_NEEDED = 5;
/** Level-down when 2 or fewer of the last 4 are correct. */
const DOWN_WINDOW = 4;
const DOWN_MAX = 2;

export function startLevel(game: Game, grade: Grade): number {
  const idx = game.levels.findIndex((l) => l.grade >= grade);
  return idx === -1 ? game.levels.length - 1 : idx;
}

/** A game is suggested for a grade if its levels span the grade (or one below). */
export function isRecommended(game: Game, grade: Grade): boolean {
  const min = game.levels[0].grade;
  const max = game.levels[game.levels.length - 1].grade;
  return min <= grade && max >= grade - 1;
}

export function getProgress(profile: Profile, game: Game): GameProgress {
  return (
    profile.games[game.id] ?? {
      level: startLevel(game, profile.grade),
      recent: [],
      sinceChange: 0,
      answered: 0,
      correct: 0,
      lastPlayed: 0,
    }
  );
}

export function nextLevel(p: GameProgress, maxLevel: number): GameProgress {
  const out = { ...p, recent: p.recent.slice() };
  const lastUp = out.recent.slice(-UP_WINDOW);
  const lastDown = out.recent.slice(-DOWN_WINDOW);
  if (out.sinceChange >= UP_WINDOW && lastUp.filter(Boolean).length >= UP_NEEDED && out.level < maxLevel) {
    out.level++;
    out.sinceChange = 0;
    out.recent = [];
  } else if (out.sinceChange >= DOWN_WINDOW && lastDown.filter(Boolean).length <= DOWN_MAX && out.level > 0) {
    out.level--;
    out.sinceChange = 0;
    out.recent = [];
  }
  return out;
}

/**
 * Records a first-try answer. Mutates and returns the given (already cloned) profile.
 * Missed items enter spaced review; correctly-recalled review items move up a box.
 */
export function recordAnswer(
  profile: Profile,
  game: Game,
  question: Question,
  correct: boolean,
  now: number,
  fromReview: boolean,
): Profile {
  const prev = getProgress(profile, game);
  let p: GameProgress = {
    ...prev,
    recent: [...prev.recent, correct].slice(-10),
    sinceChange: prev.sinceChange + 1,
    answered: prev.answered + 1,
    correct: prev.correct + (correct ? 1 : 0),
    lastPlayed: now,
    seen: [...(prev.seen ?? []).filter((k) => k !== question.key), question.key].slice(-SEEN_LIMIT),
  };
  // Review answers don't move the level: they may come from an older, easier level.
  if (!fromReview) p = nextLevel(p, game.levels.length - 1);
  profile.games = { ...profile.games, [game.id]: p };

  const reviewId = `${game.id}|${question.key}`;
  const reviews = { ...profile.reviews };
  const existing = reviews[reviewId];
  if (!correct) {
    reviews[reviewId] = { gameId: game.id, key: question.key, box: 0, due: now + REVIEW_INTERVALS_MS[0], question };
  } else if (existing) {
    const box = existing.box + 1;
    if (box >= REVIEW_INTERVALS_MS.length) delete reviews[reviewId];
    else reviews[reviewId] = { ...existing, box, due: now + REVIEW_INTERVALS_MS[box] };
  }
  profile.reviews = trimReviews(reviews);
  return profile;
}

function trimReviews(reviews: Profile['reviews']): Profile['reviews'] {
  const entries = Object.entries(reviews);
  if (entries.length <= MAX_REVIEWS) return reviews;
  entries.sort((a, b) => a[1].due - b[1].due);
  return Object.fromEntries(entries.slice(0, MAX_REVIEWS));
}

export function dueReviews(profile: Profile, now: number, gameId?: string) {
  return Object.values(profile.reviews)
    .filter((r) => r.due <= now && (!gameId || r.gameId === gameId))
    .sort((a, b) => a.due - b.due);
}

export function setLevel(profile: Profile, game: Game, level: number): Profile {
  const p = getProgress(profile, game);
  const clamped = Math.max(0, Math.min(game.levels.length - 1, level));
  profile.games = { ...profile.games, [game.id]: { ...p, level: clamped, recent: [], sinceChange: 0 } };
  return profile;
}
