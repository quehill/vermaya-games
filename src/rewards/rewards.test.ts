import { describe, expect, it } from 'vitest';
import { ITEMS, ROOMS, getItem, type FurnitureItem } from './catalog';
import { STAR_RULES, buy, canBuy, roundAward, setWish, wishProgress } from './economy';
import { defaultHome, findPlaced, isOwned, normalizeHome, placeItem, wearItem } from './home';
import { computeLayout, floorY, spotsOf, stairEnds, type Spot } from './layout';
import { ACTIVITIES, chooseActivity, createSim, planPath, stepSim, syncWorld, type Needs, type World } from './sim';
import type { HomeState } from './types';

function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const full = (over: Partial<Needs> = {}): Needs => ({ energy: 95, hunger: 95, hygiene: 95, fun: 95, creativity: 95, curiosity: 95, ...over });

/** Buys a list of items with plenty of stars. */
function withItems(ids: string[], home: HomeState = defaultHome()): HomeState {
  let h = home;
  for (const id of ids) {
    const r = buy(h, 1e6, id);
    if (!r) throw new Error(`could not buy ${id}`);
    h = r.home;
  }
  return h;
}

describe('catalog', () => {
  it('has unique ids, sensible prices and fits', () => {
    const ids = new Set<string>();
    for (const it of ITEMS) {
      expect(ids.has(it.id), it.id).toBe(false);
      ids.add(it.id);
      expect(it.price).toBeGreaterThanOrEqual(0);
      if (it.kind === 'pet') expect(it.price).toBeGreaterThanOrEqual(150);
      if (it.kind === 'expansion') expect(it.price).toBeGreaterThanOrEqual(600);
      if (it.kind === 'room') expect(it.price).toBeGreaterThanOrEqual(250);
      if (it.kind === 'furniture' && it.rooms !== 'any') {
        // Every piece of furniture fits at least one slot of a room it belongs to.
        expect(it.rooms.some((r) => ROOMS[r].slots.some((s) => s.place === it.place)), it.id).toBe(true);
      }
    }
  });
});

describe('economy', () => {
  it('gives a star per correct answer plus round bonus', () => {
    const a = roundAward({ correct: 7, answered: 8, levelUps: 0, newGames: 0, firstRoundToday: false });
    expect(a.total).toBe(7 * STAR_RULES.answer + STAR_RULES.roundDone);
  });

  it('adds level-up, new game and first-round-of-the-day bonuses', () => {
    const a = roundAward({ correct: 7, answered: 8, levelUps: 1, newGames: 2, firstRoundToday: true });
    expect(a.total).toBe(7 + 2 + 10 + 10 + 3);
    expect(a.lines.map((l) => l.emoji)).toEqual(['⭐', '🏁', '🚀', '🧭', '☀️']);
  });

  it('has no streak bonus: daily bonus is flat and missing a day costs nothing', () => {
    const day1 = roundAward({ correct: 5, answered: 5, levelUps: 0, newGames: 0, firstRoundToday: true }).total;
    const day9 = roundAward({ correct: 5, answered: 5, levelUps: 0, newGames: 0, firstRoundToday: true }).total;
    expect(day1).toBe(day9);
  });

  it('gives nothing for an empty round', () => {
    expect(roundAward({ correct: 0, answered: 0, levelUps: 0, newGames: 0, firstRoundToday: true }).total).toBe(0);
  });

  it('keeps stars earned before stopping early, without the round-done bonus', () => {
    const a = roundAward({ correct: 3, answered: 4, levelUps: 1, newGames: 0, firstRoundToday: false, finished: false });
    expect(a.total).toBe(3 + STAR_RULES.levelUp);
  });
});

describe('shopping', () => {
  it('cannot overspend', () => {
    const h = defaultHome();
    expect(canBuy(h, 30, 'stove')).toEqual({ ok: false, reason: 'stars', need: 50 });
    expect(buy(h, 79, 'stove')).toBeNull();
    const r = buy(h, 80, 'stove')!;
    expect(r.stars).toBe(0);
    expect(isOwned(r.home, 'stove')).toBe(true);
  });

  it('cannot buy twice, or buy free items', () => {
    const r = buy(defaultHome(), 200, 'hat-crown')!;
    expect(r.stars).toBe(175);
    expect(buy(r.home, r.stars, 'hat-crown')).toBeNull();
    expect(canBuy(r.home, 100, 'bed')).toEqual({ ok: false, reason: 'free' });
    expect(canBuy(r.home, 100, 'nope')).toEqual({ ok: false, reason: 'unknown' });
  });

  it('wears clothes and places furniture when bought', () => {
    let h = buy(defaultHome(), 100, 'hat-crown')!.home;
    expect(h.look.hat).toBe('hat-crown');
    h = withItems(['room-kitchen', 'stove'], h);
    expect(findPlaced(h, 'stove')?.room).toBe('kitchen');
  });

  it('keeps furniture in storage when there is no room for it', () => {
    const h = withItems(['stove']);
    expect(isOwned(h, 'stove')).toBe(true);
    expect(findPlaced(h, 'stove')).toBeNull();
  });

  it('needs the expansion before the room', () => {
    const h = defaultHome();
    expect(canBuy(h, 1e6, 'room-living')).toEqual({ ok: false, reason: 'locked', needs: ['wide'] });
    expect(canBuy(h, 1e6, 'room-petcorner')).toEqual({ ok: false, reason: 'locked', needs: ['upstairs', 'wide'] });
    const w = withItems(['exp-wide']);
    expect(canBuy(w, 1e6, 'room-living').ok).toBe(true);
  });

  it('tracks a wishlist goal and clears it when bought', () => {
    let h = setWish(defaultHome(), 'pet-dog');
    expect(wishProgress(h, 188)).toMatchObject({ need: 12, price: 200 });
    h = buy(h, 200, 'pet-dog')!.home;
    expect(h.wish).toBeNull();
    expect(h.pet).toBe('pet-dog');
    expect(setWish(h, 'bed').wish).toBeNull();
  });
});

describe('normalizeHome', () => {
  it('gives old profiles the starter home', () => {
    const h = normalizeHome(undefined);
    expect(h).toEqual(defaultHome());
    expect(h.rooms.bedroom!.slots).toContain('bed');
  });

  it('survives garbage', () => {
    const junk: unknown[] = [null, 42, 'x', [], { look: 5, rooms: [], owned: 'a' }, { rooms: { bedroom: { slots: 7 } } }, { owned: [null, 1, {}] }];
    for (const j of junk) {
      const h = normalizeHome(j);
      expect(h.version).toBe(1);
      expect(h.rooms.bedroom).toBeTruthy();
      expect(h.look.skin).toBeTruthy();
    }
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    cyclic.look = cyclic;
    expect(normalizeHome(cyclic).version).toBe(1);
  });

  it('drops unknown or unowned items and fixes bad placement', () => {
    const h = normalizeHome({
      owned: ['stove', 'stove', 'ghost', 'hat-crown', 'room-kitchen'],
      look: { hat: 'hat-crown', glasses: 'gl-star', top: 'top-super', skin: 'skin-9' },
      rooms: {
        bedroom: { wall: 'wall-stars', floor: 'floor-wood', slots: ['bed', 'bed', 'stove', 'ghost', 'window', 'tv'] },
        kitchen: { slots: [null, 'stove'] },
        attic: {},
      },
      wish: 'ghost',
      pet: 'pet-dog',
      earned: -5,
    });
    expect(h.owned).toEqual(['stove', 'hat-crown']);
    expect(h.look.hat).toBe('hat-crown');
    expect(h.look.glasses).toBeNull();
    expect(h.look.top).toBe('top-tee-blue');
    expect(h.look.skin).toBe('skin-2');
    expect(h.rooms.bedroom!.wall).toBe('wall-peach');
    expect(h.rooms.bedroom!.slots).toEqual(['bed', null, null, null, 'window', null]);
    expect(h.rooms.kitchen!.slots[1]).toBe('stove');
    expect(h.wish).toBeNull();
    expect(h.pet).toBeNull();
    expect(h.earned).toBe(0);
    expect(Object.keys(h.rooms)).toEqual(['bedroom', 'kitchen']);
  });

  it('never takes a room away: keeps the expansion it needs', () => {
    const h = normalizeHome({ rooms: { living: {} } });
    expect(h.rooms.living).toBeTruthy();
    expect(h.expansions).toContain('wide');
  });

  it('round-trips a real home', () => {
    const h = withItems(['exp-wide', 'exp-upstairs', 'room-kitchen', 'room-art', 'stove', 'easel', 'pet-cat', 'pw-bow', 'wall-stars']);
    expect(normalizeHome(JSON.parse(JSON.stringify(h)))).toEqual(h);
  });
});

describe('editing', () => {
  it('only wears owned items in the right slot', () => {
    const h = defaultHome();
    expect(wearItem(h, 'hat', 'hat-crown')).toBe(h);
    expect(wearItem(h, 'top', 'hat-bow')).toBe(h);
    expect(wearItem(h, 'top', null)).toBe(h);
    expect(wearItem(h, 'hair', 'hair-afro').look.hair).toBe('hair-afro');
  });

  it('moves an item instead of duplicating it', () => {
    let h = withItems(['exp-wide', 'room-living', 'couch']);
    const from = findPlaced(h, 'teddy')!;
    h = placeItem(h, 'living', 1, 'teddy');
    expect(h.rooms[from.room]!.slots[from.slot]).toBeNull();
    expect(h.rooms.living!.slots[1]).toBe('teddy');
    expect(placeItem(h, 'living', 4, 'couch')).toBe(h); // floor item on a wall slot
  });
});

describe('avatar behaviour', () => {
  const kitchenHome = () => withItems(['room-kitchen', 'stove', 'room-bathroom', 'bathtub']);

  it('goes to the kitchen when hungry', () => {
    const h = kitchenHome();
    const spots = spotsOf(h, computeLayout(h));
    for (let seed = 1; seed < 30; seed++) {
      const d = chooseActivity(full({ hunger: 5 }), spots, [], rng(seed));
      expect(d.spot?.room).toBe('kitchen');
    }
  });

  it('sleeps when tired and bathes when dirty', () => {
    const h = kitchenHome();
    const spots = spotsOf(h, computeLayout(h));
    expect(chooseActivity(full({ energy: 3 }), spots, [], rng(3)).spot?.item.id).toBe('bed');
    expect(chooseActivity(full({ hygiene: 3 }), spots, [], rng(3)).spot?.item.id).toBe('bathtub');
  });

  it('never targets missing items and hints at them instead', () => {
    const h = defaultHome();
    const spots = spotsOf(h, computeLayout(h));
    const keys = new Set(spots.map((s) => s.key));
    const r = rng(9);
    for (let i = 0; i < 200; i++) {
      const needs = full({ hunger: r() * 100, energy: r() * 100, fun: r() * 100, creativity: r() * 100 });
      const d = chooseActivity(needs, spots, [], r);
      if (d.spot) expect(keys.has(d.spot.key)).toBe(true);
    }
    const hungry = chooseActivity(full({ hunger: 2 }), spots, [], rng(1));
    expect(hungry.spot?.item.activity).not.toBe('cook');
    expect(hungry.hint).toBe('🍳');
    expect(chooseActivity(full({ hunger: 2 }), spotsOf(kitchenHome(), computeLayout(kitchenHome())), [], rng(1)).hint).toBeNull();
  });

  it('avoids doing the same thing twice in a row', () => {
    const h = withItems(['yoyo']);
    const spots = spotsOf(h, computeLayout(h));
    const teddy = spots.find((s) => s.item.id === 'teddy')!;
    const d = chooseActivity(full({ fun: 20 }), spots, [teddy.key], rng(4));
    expect(d.spot?.item.id).toBe('yoyo');
  });

  it('uses the stairs between floors', () => {
    const h = withItems(['exp-upstairs', 'room-art', 'easel']);
    const layout = computeLayout(h);
    const [low, high] = stairEnds(layout)!;
    const easel = spotsOf(h, layout).find((s) => s.item.id === 'easel')!;
    expect(easel.floor).toBe(1);
    const up = planPath(layout, { x: 600, floor: 0 }, { x: easel.x, floor: 1 });
    expect(up.map((p) => [p.x, p.floor])).toEqual([
      [low, 0],
      [high, 1],
      [easel.x, 1],
    ]);
    expect(up[2].y).toBe(floorY(layout, 1));
    const down = planPath(layout, { x: easel.x, floor: 1 }, { x: 600, floor: 0 });
    expect(down.map((p) => [p.x, p.floor])).toEqual([
      [high, 1],
      [low, 0],
      [600, 0],
    ]);
    expect(planPath(layout, { x: 300, floor: 0 }, { x: 500, floor: 0 })).toHaveLength(1);
  });

  it('runs a long simulation that only ever uses real items and stays in the house', () => {
    const h = withItems(['exp-wide', 'exp-upstairs', 'exp-backyard', 'room-kitchen', 'room-art', 'room-garden', 'stove', 'easel', 'sunflower', 'pet-dog', 'pet-bowl']);
    const layout = computeLayout(h);
    const spots = spotsOf(h, layout);
    const world: World = { layout, spots, pet: { slow: false } };
    const r = rng(5);
    const s = createSim(world, r);
    const used = new Set<string>();
    const floorsVisited = new Set<number>();
    for (let i = 0; i < 20000; i++) {
      stepSim(s, 0.1, world, r);
      const a = s.avatar;
      if (a.spotKey) expect(spots.some((sp) => sp.key === a.spotKey)).toBe(true);
      if (a.mode === 'act' && a.spotKey) used.add(spots.find((sp) => sp.key === a.spotKey)!.item.id);
      floorsVisited.add(a.me.floor);
      expect(a.me.x).toBeGreaterThan(0);
      expect(a.me.x).toBeLessThan(layout.width);
      expect(s.pet!.me.x).toBeGreaterThan(0);
      expect(s.pet!.me.x).toBeLessThan(layout.width);
    }
    expect(used.has('stove')).toBe(true);
    expect(used.has('bed')).toBe(true);
    expect(used.has('easel')).toBe(true);
    expect(floorsVisited).toEqual(new Set([0, 1]));
  });

  it('stops using an item that was put away', () => {
    let h = withItems(['room-kitchen', 'stove']);
    const layout = computeLayout(h);
    const world: World = { layout, spots: spotsOf(h, layout), pet: null };
    const s = createSim(world, rng(2));
    const stove = world.spots.find((sp) => sp.item.id === 'stove') as Spot;
    s.avatar.spotKey = stove.key;
    s.avatar.mode = 'act';
    s.avatar.activity = 'cook';
    h = placeItem(h, stove.room, stove.slot, null);
    const world2: World = { layout, spots: spotsOf(h, layout), pet: null };
    syncWorld(s, world2);
    expect(s.avatar.spotKey).toBeNull();
    expect(s.avatar.mode).toBe('idle');
  });

  it('every activity item has an activity definition', () => {
    for (const it of ITEMS) if (it.kind === 'furniture' && it.activity) expect(ACTIVITIES[it.activity]).toBeTruthy();
    expect((getItem('bed') as FurnitureItem).activity).toBe('sleep');
  });
});
