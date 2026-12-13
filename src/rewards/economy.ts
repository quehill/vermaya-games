import { getItem, ROOMS } from './catalog';
import { freeSlotFor, isOwned, missingFor, placeItem, setPet, wearItem } from './home';
import type { ExpansionId, HomeState } from './types';

/** Star rewards. Planning figure: about 40 stars a day at about 3 rounds a day. */
export const STAR_RULES = {
  /** Per correct answer (first try or fixed on retry; none when the answer had to be shown). */
  answer: 1,
  roundDone: 2,
  levelUp: 10,
  newGame: 5,
  firstRoundToday: 3,
} as const;

export interface RoundStats {
  /** Answers that ended correct (first try or fixed). */
  correct: number;
  /** Questions in the round. */
  answered: number;
  levelUps: number;
  newGames: number;
  firstRoundToday: boolean;
  /** False when the child stopped early: they keep what they earned, minus the "round done" bonus. */
  finished?: boolean;
}

export interface AwardLine {
  emoji: string;
  text: string;
  stars: number;
}

export interface Award {
  total: number;
  lines: AwardLine[];
}

export function roundAward(s: RoundStats): Award {
  const lines: AwardLine[] = [];
  if (s.correct > 0) lines.push({ emoji: '⭐', text: `${s.correct} right ${s.correct === 1 ? 'answer' : 'answers'}`, stars: s.correct * STAR_RULES.answer });
  if (s.answered > 0 && s.finished !== false) lines.push({ emoji: '🏁', text: 'Round done', stars: STAR_RULES.roundDone });
  if (s.levelUps > 0) lines.push({ emoji: '🚀', text: s.levelUps === 1 ? 'New level!' : `${s.levelUps} new levels!`, stars: s.levelUps * STAR_RULES.levelUp });
  if (s.newGames > 0) lines.push({ emoji: '🧭', text: s.newGames === 1 ? 'Tried a new game' : `Tried ${s.newGames} new games`, stars: s.newGames * STAR_RULES.newGame });
  if (s.firstRoundToday && s.answered > 0) lines.push({ emoji: '☀️', text: 'First round today', stars: STAR_RULES.firstRoundToday });
  return { total: lines.reduce((a, l) => a + l.stars, 0), lines };
}

/** Short summary like "⭐ 7 right answers, +2 round done, +10 new level!". */
export function awardText(a: Award): string {
  return a.lines.map((l) => `${l.emoji} ${l.text} +${l.stars}`).join(', ');
}

// ---------- Shopping ----------

export type BuyCheck =
  | { ok: true; price: number }
  | { ok: false; reason: 'unknown' | 'owned' | 'free' }
  | { ok: false; reason: 'stars'; need: number }
  | { ok: false; reason: 'locked'; needs: ExpansionId[] };

export function canBuy(home: HomeState, stars: number, id: string): BuyCheck {
  const it = getItem(id);
  if (!it) return { ok: false, reason: 'unknown' };
  if (isOwned(home, id)) return { ok: false, reason: it.price === 0 ? 'free' : 'owned' };
  if (it.kind === 'room') {
    const needs = missingFor(home, it.room);
    if (needs.length) return { ok: false, reason: 'locked', needs };
  }
  const balance = Number.isFinite(stars) ? Math.max(0, Math.floor(stars)) : 0;
  if (balance < it.price) return { ok: false, reason: 'stars', need: it.price - balance };
  return { ok: true, price: it.price };
}

/**
 * Buys an item: deducts stars and adds it to the home. Clothes are put on, furniture goes into a
 * free slot if there is one (otherwise storage), a new pet moves in. Returns null if not allowed.
 */
export function buy(home: HomeState, stars: number, id: string): { home: HomeState; stars: number } | null {
  const check = canBuy(home, stars, id);
  if (!check.ok) return null;
  const it = getItem(id)!;
  let h: HomeState = { ...home, wish: home.wish === id ? null : home.wish };
  switch (it.kind) {
    case 'room':
      h.rooms = { ...h.rooms, [it.room]: { wall: ROOMS[it.room].wall, floor: ROOMS[it.room].floorStyle, slots: ROOMS[it.room].slots.map(() => null) } };
      break;
    case 'expansion':
      h.expansions = [...h.expansions, it.exp];
      break;
    default:
      h.owned = [...h.owned, id];
  }
  if (it.kind === 'wear') h = wearItem(h, it.slot, id);
  if (it.kind === 'pet') h = setPet(h, id);
  if (it.kind === 'petwear') h = { ...h, petWear: id };
  if (it.kind === 'furniture') {
    const spot = freeSlotFor(h, id);
    if (spot) h = placeItem(h, spot.room, spot.slot, id);
  }
  return { home: h, stars: Math.floor(stars) - check.price };
}

export function setWish(home: HomeState, id: string | null): HomeState {
  if (id === null) return { ...home, wish: null };
  const it = getItem(id);
  if (!it || it.price === 0 || isOwned(home, id)) return home;
  return { ...home, wish: id };
}

export interface WishProgress {
  id: string;
  name: string;
  price: number;
  /** Stars still needed (0 = can buy now). */
  need: number;
  /** 0..1 */
  frac: number;
}

export function wishProgress(home: HomeState, stars: number): WishProgress | null {
  const it = getItem(home.wish);
  if (!it || isOwned(home, it.id)) return null;
  const have = Math.max(0, Math.floor(stars));
  return { id: it.id, name: it.name, price: it.price, need: Math.max(0, it.price - have), frac: Math.min(1, have / it.price) };
}
