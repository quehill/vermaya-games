import { describe, expect, it } from 'vitest';
import { DAY_MS, REVIEW_INTERVALS_MS, dueReviews, getProgress, isRecommended, recordAnswer, startLevel } from './adaptive';
import { createRng } from './rng';
import { MIX_ROUND_LENGTH, GAME_ROUND_LENGTH, planRound } from './session';
import { addUsage, newProfile, overLimit, parseData, todayKey } from './storage';
import type { Profile } from './types';
import { GAMES, GAMES_BY_ID } from '../games';

const game = GAMES_BY_ID['math-facts'];
const q = game.generate(0, createRng(1));

function answerMany(p: Profile, results: boolean[], now = 0): Profile {
  for (const r of results) p = recordAnswer(p, game, q, r, now, false);
  return p;
}

describe('adaptive levels', () => {
  it('places children by grade', () => {
    expect(startLevel(game, 0)).toBe(0);
    expect(game.levels[startLevel(game, 2)].grade).toBe(2);
    expect(startLevel(GAMES_BY_ID['letter-match'], 3)).toBe(GAMES_BY_ID['letter-match'].levels.length - 1);
  });

  it('levels up after 5 of 6 correct', () => {
    let p = newProfile('A', '🦄', 0);
    p = answerMany(p, [true, true, true, true, true]);
    expect(getProgress(p, game).level).toBe(0);
    p = answerMany(p, [true]);
    expect(getProgress(p, game).level).toBe(1);
  });

  it('levels down after struggling', () => {
    let p = newProfile('A', '🦄', 1);
    const start = getProgress(p, game).level;
    p = answerMany(p, [false, true, false, false]);
    expect(getProgress(p, game).level).toBe(start - 1);
  });

  it('does not go below 0', () => {
    let p = newProfile('A', '🦄', 0);
    p = answerMany(p, Array(12).fill(false));
    expect(getProgress(p, game).level).toBe(0);
  });

  it('review answers do not change level', () => {
    let p = newProfile('A', '🦄', 0);
    for (let i = 0; i < 8; i++) p = recordAnswer(p, game, q, true, 0, true);
    expect(getProgress(p, game).level).toBe(0);
  });
});

describe('spaced review', () => {
  it('schedules missed items and promotes them through boxes', () => {
    let p = newProfile('A', '🦄', 0);
    p = recordAnswer(p, game, q, false, 0, false);
    expect(dueReviews(p, 0)).toHaveLength(0);
    expect(dueReviews(p, REVIEW_INTERVALS_MS[0])).toHaveLength(1);
    p = recordAnswer(p, game, q, true, 1000, true);
    const item = Object.values(p.reviews)[0];
    expect(item.box).toBe(1);
    expect(item.due).toBe(1000 + DAY_MS);
    for (let i = 0; i < REVIEW_INTERVALS_MS.length; i++) p = recordAnswer(p, game, q, true, 2000, true);
    expect(Object.keys(p.reviews)).toHaveLength(0);
  });

  it('a new miss resets the box', () => {
    let p = newProfile('A', '🦄', 0);
    p = recordAnswer(p, game, q, false, 0, false);
    p = recordAnswer(p, game, q, true, 0, true);
    p = recordAnswer(p, game, q, false, 0, true);
    expect(Object.values(p.reviews)[0].box).toBe(0);
  });
});

describe('rounds', () => {
  it('single-game rounds include due reviews', () => {
    let p = newProfile('A', '🦄', 0);
    p = recordAnswer(p, game, q, false, 0, false);
    const slots = planRound(p, GAMES, { type: 'game', gameId: game.id }, createRng(1), DAY_MS);
    expect(slots).toHaveLength(GAME_ROUND_LENGTH);
    expect(slots.filter((s) => s.review)).toHaveLength(1);
  });

  it('daily mix interleaves grade-appropriate games', () => {
    const p = newProfile('A', '🦄', 0);
    const slots = planRound(p, GAMES, { type: 'mix' }, createRng(3), 0);
    expect(slots).toHaveLength(MIX_ROUND_LENGTH);
    expect(new Set(slots.map((s) => s.gameId)).size).toBeGreaterThan(3);
    for (const s of slots) expect(isRecommended(GAMES_BY_ID[s.gameId], 0)).toBe(true);
    for (let i = 1; i < slots.length; i++) expect(slots[i].gameId).not.toBe(slots[i - 1].gameId);
  });
});

describe('storage', () => {
  it('round-trips and normalizes data', () => {
    const p = newProfile('Maya', '🦊', 2);
    const parsed = parseData(JSON.stringify({ version: 1, profiles: [p, { bogus: true }] }))!;
    expect(parsed.profiles).toEqual([p]);
    expect(parseData('not json')).toBeNull();
    expect(parseData(JSON.stringify({ version: 99, profiles: [] }))).toBeNull();
  });

  it('tracks daily usage against the limit', () => {
    const now = Date.now();
    let p = newProfile('A', '🦄', 0, now);
    p.settings.dailyLimitMin = 10;
    p = addUsage(p, 9 * 60, now);
    expect(overLimit(p, now)).toBe(false);
    p = addUsage(p, 60, now);
    expect(overLimit(p, now)).toBe(true);
    expect(overLimit(p, now + 2 * DAY_MS)).toBe(false);
    expect(p.usage.day).toBe(todayKey(now));
  });
});
