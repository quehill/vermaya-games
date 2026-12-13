import { describe, expect, it } from 'vitest';
import { DAY_MS, REVIEW_INTERVALS_MS, dueReviews, getProgress, isRecommended, recordAnswer, startLevel } from './adaptive';
import { createRng } from './rng';
import { MIX_ROUND_LENGTH, GAME_ROUND_LENGTH, makeQuestion, newHistory, planRound, remember } from './session';
import { choiceQuestion } from './question';
import { addUsage, mergeData, newProfile, overLimit, parseData, todayKey } from './storage';
import { scoreVoice } from './speech';
import type { Game, Profile } from './types';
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

describe('question variety', () => {
  // Two formats with three questions each.
  const fake: Game = {
    id: 'fake',
    subject: 'math',
    title: 'Fake',
    icon: '?',
    levels: [{ grade: 0, name: 'only' }],
    generate: (_l, rng) => {
      const f = rng.pick(['a', 'b']);
      const n = rng.int(1, 3);
      return choiceQuestion(rng, `fk:${f}:${n}`, { text: 'q' }, 'x', ['y'], { text: 'e' });
    },
  };
  const slot = { gameId: 'fake' };

  it('alternates formats within a round', () => {
    const p = newProfile('A', '🦄', 0);
    const h = newHistory();
    const rng = createRng(5);
    let last: string | undefined;
    for (let i = 0; i < 6; i++) {
      const q = makeQuestion(slot, p, fake, rng, h);
      expect(q.format).not.toBe(last);
      expect(h.keys.has(q.key)).toBe(false);
      remember(h, 'fake', q);
      last = q.format;
    }
  });

  it('prefers questions not seen in earlier sessions', () => {
    let p = newProfile('A', '🦄', 0);
    for (const k of ['fk:a:1', 'fk:a:2', 'fk:a:3']) {
      p = recordAnswer(p, fake, { ...fake.generate(0, createRng(1)), key: k }, true, 0, false);
    }
    expect(p.games.fake.seen).toHaveLength(3);
    for (let seed = 1; seed <= 20; seed++) expect(makeQuestion(slot, p, fake, createRng(seed), newHistory()).format).toBe('fk:b');
  });

  it('reads aloud by default for K and 1st grade only', () => {
    expect(newProfile('A', '🦄', 0).settings.readAloud).toBe(true);
    expect(newProfile('A', '🦄', 2).settings.readAloud).toBe(false);
    const old = { ...newProfile('A', '🦄', 1), settings: { phonicsAudio: true, dailyLimitMin: 0 } };
    expect(parseData(JSON.stringify({ version: 1, profiles: [old] }))!.profiles[0].settings.readAloud).toBe(true);
  });
});

describe('voice choice', () => {
  const v = (name: string, lang = 'en-US', localService = true) => ({ name, lang, localService });
  it('prefers natural female US English voices and avoids novelty voices', () => {
    expect(scoreVoice(v('Samantha'))).toBeGreaterThan(scoreVoice(v('Daniel', 'en-GB')));
    expect(scoreVoice(v('Microsoft Aria Online (Natural) - English (United States)', 'en-US', false))).toBeGreaterThan(
      scoreVoice(v('Microsoft Zira - English (United States)')),
    );
    expect(scoreVoice(v('Ava (Premium)'))).toBeGreaterThan(scoreVoice(v('Samantha')));
    expect(scoreVoice(v('Bubbles'))).toBeLessThan(0);
    expect(scoreVoice(v('Amélie', 'fr-CA'))).toBeLessThan(0);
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

  it('merges backups from another device without losing anyone', () => {
    const a = { ...newProfile('Ana', '🦊', 1, 1000), id: 'a', stars: 5 };
    const b = { ...newProfile('Ben', '🐻', 2, 1000), id: 'b', stars: 9 };
    const here = { version: 1 as const, profiles: [a, { ...b, updatedAt: 5000, stars: 20 }] };
    const there = { version: 1 as const, profiles: [{ ...a, updatedAt: 9000, stars: 50 }, { ...b, updatedAt: 2000 }, { ...newProfile('Cy', '🐸', 0), id: 'c' }] };
    const r = mergeData(here, there);
    expect(r.data.profiles.map((p) => [p.id, p.stars])).toEqual([['a', 50], ['b', 20], ['c', 0]]);
    expect([r.updated, r.kept, r.added]).toEqual([['Ana'], ['Ben'], ['Cy']]);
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
