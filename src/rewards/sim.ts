import type { ActivityId, FurnitureItem, PetActivity } from './catalog';
import { floorY, stairEnds, type Layout, type Spot } from './layout';

export type Need = 'energy' | 'hunger' | 'hygiene' | 'fun' | 'creativity' | 'curiosity';
export const NEEDS: Need[] = ['energy', 'hunger', 'hygiene', 'fun', 'creativity', 'curiosity'];
export type Needs = Record<Need, number>;

export type Pose = 'idle' | 'walk' | 'sit' | 'sleep' | 'act' | 'dance' | 'bath';

/** Points lost per second. */
export const DECAY: Needs = { energy: 0.35, hunger: 0.5, hygiene: 0.3, fun: 0.6, creativity: 0.4, curiosity: 0.4 };

interface ActivityDef {
  /** Points gained per second. */
  gain: Partial<Needs>;
  dur: [number, number];
  pose: Pose;
  bubbles: string[];
  hold?: string;
  then?: ActivityId;
}

export const ACTIVITIES: Record<ActivityId, ActivityDef> = {
  sleep: { gain: { energy: 6 }, dur: [14, 20], pose: 'sleep', bubbles: ['💤'] },
  cook: { gain: { hunger: 2, creativity: 1.5 }, dur: [5, 7], pose: 'act', bubbles: ['🍳'], then: 'snack' },
  snack: { gain: { hunger: 9 }, dur: [5, 7], pose: 'sit', bubbles: ['😋'] },
  bathe: { gain: { hygiene: 10 }, dur: [8, 10], pose: 'bath', bubbles: ['🫧'] },
  wash: { gain: { hygiene: 6 }, dur: [4, 6], pose: 'act', bubbles: ['🫧', '✨'] },
  play: { gain: { fun: 8 }, dur: [7, 10], pose: 'act', bubbles: ['😄', '⭐'] },
  game: { gain: { fun: 9 }, dur: [8, 11], pose: 'sit', bubbles: ['🎮', '🏆'], hold: '🎮' },
  watch: { gain: { fun: 5, energy: 2 }, dur: [9, 12], pose: 'sit', bubbles: ['📺', '😂'] },
  rest: { gain: { energy: 3.5, fun: 1 }, dur: [6, 9], pose: 'sit', bubbles: ['😌'] },
  read: { gain: { curiosity: 8, energy: 0.5 }, dur: [8, 11], pose: 'sit', bubbles: ['📖', '💡'], hold: '📖' },
  explore: { gain: { curiosity: 7, fun: 1 }, dur: [6, 9], pose: 'act', bubbles: ['🔍', '🌟'] },
  paint: { gain: { creativity: 9 }, dur: [8, 11], pose: 'act', bubbles: ['🎨', '🌈'], hold: '🖌️' },
  craft: { gain: { creativity: 8 }, dur: [7, 10], pose: 'act', bubbles: ['✂️', '✨'] },
  music: { gain: { creativity: 5, fun: 4 }, dur: [8, 11], pose: 'act', bubbles: ['🎵', '🎶'] },
  dance: { gain: { fun: 6, creativity: 2 }, dur: [6, 9], pose: 'dance', bubbles: ['🎶', '✨'] },
  garden: { gain: { curiosity: 3, creativity: 2, fun: 3 }, dur: [6, 9], pose: 'act', bubbles: ['💧', '🌻'] },
};

/** Item-specific bubbles (e.g. what gets eaten). */
const ITEM_BUBBLES: Record<string, Partial<Record<ActivityId, string[]>>> = {
  stove: { snack: ['🍝', '🥞', '🍲'] },
  pizza: { cook: ['🔥'], snack: ['🍕'] },
  fruit: { snack: ['🍎', '🍓', '🫐'] },
  table: { snack: ['🥪', '🥗', '🥐'] },
  teapot: { snack: ['🍪', '🥛'] },
  cakes: { snack: ['🧁', '🍰'] },
  popcorn: { snack: ['🍿'] },
  piano: { music: ['🎹', '🎵'] },
  guitar: { music: ['🎸', '🎶'] },
  drums: { music: ['🥁', '🎵'] },
  telescope: { explore: ['🪐', '🌠'] },
  globe: { explore: ['🗺️', '🌍'] },
  chess: { explore: ['♟️', '🤔'] },
  pingpong: { play: ['🏓'] },
  bowling: { play: ['🎳'] },
  slide: { play: ['😆', '🛝'] },
  duck: { play: ['🦆'] },
  tree: { rest: ['🍃', '😌'] },
  camera: { craft: ['📷', '✨'] },
};

/** Shown in a thought bubble now and then when a need has nothing in the house yet. */
export const NEED_HINTS: Record<Need, string> = {
  energy: '🛏️',
  hunger: '🍳',
  hygiene: '🛁',
  fun: '🧸',
  creativity: '🎨',
  curiosity: '📚',
};

export interface Pt {
  x: number;
  floor: number;
}

export interface Actor {
  x: number;
  y: number;
  floor: number;
  facing: 1 | -1;
  path: (Pt & { y: number })[];
}

export interface AvatarSim {
  t: number;
  needs: Needs;
  me: Actor;
  mode: 'idle' | 'walk' | 'act';
  /** Spot being walked to or used, null when wandering. */
  spotKey: string | null;
  activity: ActivityId | null;
  until: number;
  bubble: string | null;
  bubbleUntil: number;
  hold: string | null;
  pose: Pose;
  recent: string[];
  lastHint: number;
}

export interface PetSim {
  me: Actor;
  mode: 'follow' | 'walk' | 'nap' | 'eat' | 'play' | 'sit';
  spotKey: string | null;
  until: number;
  bubble: string | null;
}

export interface SimState {
  avatar: AvatarSim;
  pet: PetSim | null;
}

export interface World {
  layout: Layout;
  spots: Spot[];
  /** Pet kind: speed and flying. */
  pet: { slow?: boolean; flies?: boolean } | null;
}

export type Rand = () => number;

const between = (rnd: Rand, [a, b]: [number, number]) => a + (b - a) * rnd();
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const pickOf = <T>(rnd: Rand, arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length) % arr.length];

// ---------- Decisions (pure) ----------

export interface Decision {
  spot: Spot | null;
  /** Emoji hint for a need the house can't meet yet. */
  hint: string | null;
}

export function urgency(needs: Needs, n: Need): number {
  return 1 - clamp(needs[n], 0, 100) / 100;
}

/** How much doing this item's activity would help right now. */
export function scoreSpot(needs: Needs, item: FurnitureItem): number {
  if (!item.activity) return 0;
  const def = ACTIVITIES[item.activity];
  let s = 0;
  for (const n of NEEDS) {
    const g = def.gain[n] ?? 0;
    if (def.then) s += (ACTIVITIES[def.then].gain[n] ?? 0) / 10 * urgency(needs, n) ** 1.5;
    s += (g / 10) * urgency(needs, n) ** 1.5;
  }
  return s;
}

/**
 * Utility AI: picks the item whose activity best meets the current needs, with a little randomness
 * and a penalty for repeating. Returns spot null to wander. Only ever picks from the given spots.
 */
export function chooseActivity(needs: Needs, spots: readonly Spot[], recent: readonly string[], rnd: Rand): Decision {
  let best: Spot | null = null;
  let bestScore = 0.12 + 0.12 * rnd();
  for (const s of spots) {
    if (!s.item.activity) continue;
    let sc = scoreSpot(needs, s.item) * (0.85 + 0.3 * rnd());
    if (recent[recent.length - 1] === s.key) sc *= 0.2;
    else if (recent.includes(s.key)) sc *= 0.6;
    if (sc > bestScore) {
      bestScore = sc;
      best = s;
    }
  }
  // Most urgent need that nothing in the house helps with.
  let hint: string | null = null;
  let worst = 0.55;
  for (const n of NEEDS) {
    const u = urgency(needs, n);
    if (u > worst && !spots.some((s) => s.item.activity && (ACTIVITIES[s.item.activity].gain[n] ?? 0) > 0)) {
      worst = u;
      hint = NEED_HINTS[n];
    }
  }
  return { spot: best, hint };
}

/** Waypoints from one place to another, walking along floors and using the stairs between them. */
export function planPath(layout: Layout, from: Pt, to: Pt): (Pt & { y: number })[] {
  const out: (Pt & { y: number })[] = [];
  const ends = stairEnds(layout);
  let f = from.floor;
  const target = clamp(to.floor, 0, layout.floors - 1);
  while (f !== target && ends) {
    const dir = target > f ? 1 : -1;
    const [low, high] = ends;
    out.push({ x: dir > 0 ? low : high, floor: f, y: floorY(layout, f) });
    f += dir;
    out.push({ x: dir > 0 ? high : low, floor: f, y: floorY(layout, f) });
  }
  const [a, b] = layout.walk[f] ?? layout.walk[0];
  out.push({ x: clamp(to.x, a, b), floor: f, y: floorY(layout, f) });
  return out;
}

// ---------- Simulation ----------

export function startNeeds(rnd: Rand): Needs {
  const n = {} as Needs;
  for (const k of NEEDS) n[k] = 45 + rnd() * 50;
  return n;
}

function newActor(layout: Layout, x: number, floor: number): Actor {
  return { x, y: floorY(layout, floor), floor, facing: 1, path: [] };
}

export function createSim(world: World, rnd: Rand): SimState {
  const bedroom = world.layout.cells.find((c) => c.room === 'bedroom') ?? world.layout.cells[0];
  const x = bedroom ? bedroom.x + bedroom.w * 0.5 : world.layout.walk[0][0];
  const avatar: AvatarSim = {
    t: 0,
    needs: startNeeds(rnd),
    me: newActor(world.layout, x, 0),
    mode: 'idle',
    spotKey: null,
    activity: null,
    until: 1,
    bubble: '👋',
    bubbleUntil: 2,
    hold: null,
    pose: 'idle',
    recent: [],
    lastHint: -999,
  };
  return { avatar, pet: world.pet ? { me: newActor(world.layout, x - 50, 0), mode: 'follow', spotKey: null, until: 0, bubble: null } : null };
}

const WALK_SPEED = 75;

/** Moves an actor along its path. Returns true when the path is finished. */
function move(a: Actor, dt: number, speed: number): boolean {
  let left = speed * dt;
  while (a.path.length && left > 0) {
    const p = a.path[0];
    const dx = p.x - a.x;
    const dy = p.y - a.y;
    const d = Math.hypot(dx, dy);
    if (Math.abs(dx) > 0.5) a.facing = dx > 0 ? 1 : -1;
    if (d <= left) {
      a.x = p.x;
      a.y = p.y;
      a.floor = p.floor;
      a.path.shift();
      left -= d;
    } else {
      a.x += (dx / d) * left;
      a.y += (dy / d) * left;
      left = 0;
    }
  }
  return a.path.length === 0;
}

/** Keeps actors valid when the house changes (furniture removed, rooms added). */
export function syncWorld(s: SimState, world: World): void {
  const av = s.avatar;
  if (av.spotKey && !world.spots.some((sp) => sp.key === av.spotKey)) {
    av.spotKey = null;
    av.activity = null;
    av.me.path = [];
    av.mode = 'idle';
    av.until = av.t + 0.5;
  }
  if (s.pet && s.pet.spotKey && !world.spots.some((sp) => sp.key === s.pet!.spotKey)) {
    s.pet.spotKey = null;
    s.pet.mode = 'follow';
    s.pet.me.path = [];
  }
  if (!world.pet) s.pet = null;
  else if (!s.pet) s.pet = { me: newActor(world.layout, av.me.x - 50, av.me.floor), mode: 'follow', spotKey: null, until: 0, bubble: null };
  for (const a of [av.me, s.pet?.me]) {
    if (!a || a.path.length) continue;
    a.floor = clamp(a.floor, 0, world.layout.floors - 1);
    a.y = floorY(world.layout, a.floor);
    const [lo, hi] = world.layout.walk[a.floor];
    a.x = clamp(a.x, lo, hi);
  }
}

/** Advances the simulation by dt seconds (mutates and returns the state). */
export function stepSim(s: SimState, dt: number, world: World, rnd: Rand): SimState {
  dt = clamp(dt, 0, 0.5);
  const av = s.avatar;
  av.t += dt;
  const sleeping = av.mode === 'act' && av.activity === 'sleep';
  for (const n of NEEDS) av.needs[n] = clamp(av.needs[n] - DECAY[n] * dt * (sleeping ? 0.3 : 1), 0, 100);
  if (av.bubble && av.t > av.bubbleUntil) av.bubble = null;

  if (av.mode === 'walk') {
    av.pose = 'walk';
    if (move(av.me, dt, WALK_SPEED)) {
      const spot = world.spots.find((sp) => sp.key === av.spotKey);
      if (spot && spot.item.activity) startActivity(av, spot, spot.item.activity, rnd);
      else idle(av, rnd);
    }
  } else if (av.mode === 'act') {
    const def = av.activity ? ACTIVITIES[av.activity] : null;
    if (def) for (const n of NEEDS) av.needs[n] = clamp(av.needs[n] + (def.gain[n] ?? 0) * dt, 0, 100);
    if (av.t >= av.until) {
      const spot = world.spots.find((sp) => sp.key === av.spotKey);
      if (spot && def?.then) startActivity(av, spot, def.then, rnd);
      else {
        if (av.spotKey) av.recent = [...av.recent, av.spotKey].slice(-4);
        idle(av, rnd);
      }
    }
  } else if (av.t >= av.until) {
    decide(av, world, rnd);
  }

  if (s.pet) stepPet(s.pet, av, dt, world, rnd);
  return s;
}

function idle(av: AvatarSim, rnd: Rand) {
  av.mode = 'idle';
  av.pose = 'idle';
  av.activity = null;
  av.spotKey = null;
  av.hold = null;
  av.until = av.t + 1.2 + rnd() * 2;
}

function startActivity(av: AvatarSim, spot: Spot, act: ActivityId, rnd: Rand) {
  const def = ACTIVITIES[act];
  av.mode = 'act';
  av.activity = act;
  av.spotKey = spot.key;
  av.pose = def.pose;
  av.hold = def.hold ?? null;
  av.until = av.t + between(rnd, def.dur);
  av.bubble = pickOf(rnd, ITEM_BUBBLES[spot.item.id]?.[act] ?? def.bubbles);
  av.bubbleUntil = av.until;
  av.me.facing = rnd() < 0.5 ? 1 : -1;
}

function decide(av: AvatarSim, world: World, rnd: Rand) {
  const d = chooseActivity(av.needs, world.spots, av.recent, rnd);
  if (d.hint && av.t - av.lastHint > 45 && rnd() < 0.5) {
    av.lastHint = av.t;
    av.bubble = `💭${d.hint}`;
    av.bubbleUntil = av.t + 3;
  }
  if (d.spot) {
    av.spotKey = d.spot.key;
    av.activity = null;
    av.me.path = planPath(world.layout, av.me, { x: d.spot.x, floor: d.spot.floor });
  } else {
    // Wander to a random spot in an unlocked room.
    av.spotKey = null;
    const cells = world.layout.cells.filter((c) => c.unlocked);
    const c = cells.length ? pickOf(rnd, cells) : null;
    const target = c ? { x: c.x + c.w * (0.15 + 0.7 * rnd()), floor: c.floor } : { x: av.me.x, floor: av.me.floor };
    av.me.path = planPath(world.layout, av.me, target);
  }
  av.mode = 'walk';
  av.pose = 'walk';
}

const PET_ACT: Record<PetActivity, { mode: PetSim['mode']; bubble: string[]; dur: [number, number] }> = {
  petEat: { mode: 'eat', bubble: ['😋', '🦴'], dur: [5, 7] },
  petNap: { mode: 'nap', bubble: ['💤'], dur: [8, 12] },
  petPlay: { mode: 'play', bubble: ['🎾', '❤️'], dur: [5, 8] },
};

function stepPet(p: PetSim, av: AvatarSim, dt: number, world: World, rnd: Rand) {
  const speed = world.pet?.slow ? 30 : 95;
  const t = av.t;
  if (p.mode === 'walk') {
    if (move(p.me, dt, speed)) {
      const spot = world.spots.find((s) => s.key === p.spotKey);
      if (spot?.item.pet) {
        const a = PET_ACT[spot.item.pet];
        p.mode = a.mode;
        p.until = t + between(rnd, a.dur);
        p.bubble = pickOf(rnd, a.bubble);
      } else p.mode = 'follow';
    }
    return;
  }
  if (p.mode !== 'follow' && t < p.until) return;
  if (p.mode !== 'follow') {
    p.mode = 'follow';
    p.spotKey = null;
    p.bubble = null;
  }
  if (p.me.path.length) {
    move(p.me, dt, speed);
    return;
  }
  // Now and then do something of its own.
  if (rnd() < dt * 0.06) {
    const own = world.spots.filter((s) => s.item.pet);
    if (own.length) {
      const s = pickOf(rnd, own);
      p.spotKey = s.key;
      p.mode = 'walk';
      p.me.path = planPath(world.layout, p.me, { x: s.x + 18, floor: s.floor });
      return;
    }
    if (rnd() < 0.5) {
      p.mode = 'sit';
      p.until = t + 4 + rnd() * 4;
      p.bubble = av.mode === 'act' && av.activity === 'sleep' ? '💤' : pickOf(rnd, ['❤️', '🎵', '💭']);
      return;
    }
  }
  if (av.mode === 'act' && av.activity === 'sleep' && p.me.floor === av.me.floor && Math.abs(p.me.x - av.me.x) < 80) {
    p.mode = 'nap';
    p.until = t + 6;
    p.bubble = '💤';
    return;
  }
  // Follow, staying a little behind the avatar.
  const goal = av.me.path.length ? av.me.path[av.me.path.length - 1] : { x: av.me.x, floor: av.me.floor };
  const behind = goal.x - 46 * (av.me.facing || 1);
  if (goal.floor !== p.me.floor || Math.abs(p.me.x - behind) > 60) {
    p.me.path = planPath(world.layout, p.me, { x: behind, floor: goal.floor });
  }
}
