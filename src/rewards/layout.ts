import { ROOMS, ROOM_ORDER, getItem, type FurnitureItem } from './catalog';
import { missingFor } from './home';
import type { HomeState, RoomId } from './types';

/** House geometry in world units (CSS px at zoom 1). */
export const ROOM_W = 300;
export const FLOOR_H = 230;
export const STAIRS_W = 130;
export const GARDEN_W = 420;
export const ROOF_H = 110;
export const GROUND_H = 60;
export const SIDE = 70;
/** Height of the floor strip at the bottom of a room; feet stand in the middle of it. */
export const FLOOR_STRIP = 26;

export interface Cell {
  room: RoomId;
  floor: number;
  x: number;
  w: number;
  top: number;
  h: number;
  unlocked: boolean;
}

export interface Layout {
  width: number;
  height: number;
  floors: number;
  cells: Cell[];
  stairs: { x: number; w: number } | null;
  /** Walkable x range per floor. */
  walk: [number, number][];
  /** Where the house ends and the garden begins (ground floor). */
  houseRight: number;
  /** Ground-floor door to the backyard. */
  garden: Cell | null;
}

/** Feet line (y) of a floor. */
export function floorY(layout: Layout, floor: number): number {
  return ROOF_H + (layout.floors - floor) * FLOOR_H - FLOOR_STRIP / 2;
}

export function floorTop(layout: Layout, floor: number): number {
  return ROOF_H + (layout.floors - 1 - floor) * FLOOR_H;
}

export function computeLayout(home: HomeState): Layout {
  const wide = home.expansions.includes('wide');
  const up = home.expansions.includes('upstairs');
  const yard = home.expansions.includes('backyard');
  const floors = up ? 2 : 1;
  const x0 = SIDE + (up ? STAIRS_W : 0);
  const groundCols = wide ? 5 : 3;
  const partial = { floors } as Layout;
  const cells: Cell[] = [];
  for (const r of ROOM_ORDER) {
    const def = ROOMS[r];
    if (def.outdoor) continue;
    if (missingFor(home, r).length && !home.rooms[r]) continue;
    if (def.floor === 1 && !up) continue;
    if (def.floor === 0 && def.col >= groundCols) continue;
    cells.push({ room: r, floor: def.floor, x: x0 + def.col * ROOM_W, w: ROOM_W, top: floorTop(partial, def.floor), h: FLOOR_H, unlocked: !!home.rooms[r] });
  }
  const houseRight = x0 + groundCols * ROOM_W;
  let garden: Cell | null = null;
  if (yard) {
    garden = { room: 'garden', floor: 0, x: houseRight, w: GARDEN_W, top: floorTop(partial, 0), h: FLOOR_H, unlocked: !!home.rooms.garden };
    cells.push(garden);
  }
  const width = (garden ? garden.x + garden.w : houseRight) + SIDE;
  const walk: [number, number][] = [[(up ? SIDE : x0) + 24, (garden ? garden.x + garden.w : houseRight) - 24]];
  if (up) {
    const upRight = Math.max(...cells.filter((c) => c.floor === 1).map((c) => c.x + c.w), x0);
    walk.push([SIDE + 24, upRight - 24]);
  }
  return {
    width,
    height: ROOF_H + floors * FLOOR_H + GROUND_H,
    floors,
    cells,
    stairs: up ? { x: SIDE, w: STAIRS_W } : null,
    walk,
    houseRight,
    garden,
  };
}

export interface Spot {
  /** room:slot */
  key: string;
  item: FurnitureItem;
  room: RoomId;
  slot: number;
  floor: number;
  x: number;
}

/** Every placed item in an unlocked room, with its world position. */
export function spotsOf(home: HomeState, layout: Layout): Spot[] {
  const out: Spot[] = [];
  for (const c of layout.cells) {
    const rs = home.rooms[c.room];
    if (!c.unlocked || !rs) continue;
    ROOMS[c.room].slots.forEach((def, i) => {
      const it = getItem(rs.slots[i]);
      if (it?.kind === 'furniture') out.push({ key: `${c.room}:${i}`, item: it, room: c.room, slot: i, floor: c.floor, x: c.x + def.x * c.w });
    });
  }
  return out;
}

/** Stair ends: [x on the lower floor, x on the upper floor]. */
export function stairEnds(layout: Layout): [number, number] | null {
  return layout.stairs ? [layout.stairs.x + layout.stairs.w - 18, layout.stairs.x + 22] : null;
}
