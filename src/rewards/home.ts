import { ITEMS_BY_ID, ROOMS, ROOM_ORDER, fitsRoom, getItem, itemOfKind, roomItemFor } from './catalog';
import { HOME_VERSION, OPTIONAL_SLOTS, type AvatarLook, type ExpansionId, type HomeState, type RoomId, type RoomState, type WearSlot } from './types';

export const DEFAULT_LOOK: AvatarLook = {
  skin: 'skin-2',
  eyes: 'eyes-round',
  mouth: 'mouth-smile',
  hair: 'hair-short',
  hairColor: 'hc-brown',
  top: 'top-tee-blue',
  bottom: 'bot-jeans',
  shoes: 'shoe-red',
  hat: null,
  glasses: null,
  neck: null,
  back: null,
};

export const WEAR_SLOTS = Object.keys(DEFAULT_LOOK) as WearSlot[];
const EXPANSION_IDS: ExpansionId[] = ['wide', 'upstairs', 'backyard'];

export function emptyRoom(r: RoomId): RoomState {
  return { wall: ROOMS[r].wall, floor: ROOMS[r].floorStyle, slots: ROOMS[r].slots.map(() => null) };
}

/** The free starter home: a bedroom with a bed, a teddy and a window. */
export function defaultHome(): HomeState {
  const bedroom = emptyRoom('bedroom');
  bedroom.slots[0] = 'bed';
  bedroom.slots[2] = 'teddy';
  bedroom.slots[4] = 'window';
  return {
    version: HOME_VERSION,
    look: { ...DEFAULT_LOOK },
    owned: [],
    rooms: { bedroom },
    expansions: [],
    pet: null,
    petWear: null,
    wish: null,
    lastRoundDay: '',
    earned: 0,
  };
}

/** Free items are always owned; everything else once bought. */
export function isOwned(home: HomeState, id: string): boolean {
  const it = getItem(id);
  if (!it) return false;
  if (it.kind === 'room') return !!home.rooms[it.room];
  if (it.kind === 'expansion') return home.expansions.includes(it.exp);
  return it.price === 0 || home.owned.includes(id);
}

export function hasExpansion(home: HomeState, e: ExpansionId): boolean {
  return home.expansions.includes(e);
}

/** Room prerequisites (expansions) that are still missing. */
export function missingFor(home: HomeState, r: RoomId): ExpansionId[] {
  return (roomItemFor(r)?.requires ?? []).filter((e) => !home.expansions.includes(e));
}

/** Where a piece of furniture is placed, if anywhere. */
export function findPlaced(home: HomeState, id: string): { room: RoomId; slot: number } | null {
  for (const r of ROOM_ORDER) {
    const i = home.rooms[r]?.slots.indexOf(id) ?? -1;
    if (i >= 0) return { room: r, slot: i };
  }
  return null;
}

// ---------- Normalizing (never throws) ----------

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null);

/** Fills in defaults so older/partial/imported reward data is always safe to use. */
export function normalizeHome(raw: unknown): HomeState {
  try {
    return normalizeUnsafe(raw);
  } catch {
    return defaultHome();
  }
}

function normalizeUnsafe(raw: unknown): HomeState {
  const home = defaultHome();
  if (!isObj(raw)) return home;

  // Owned items: known, paid, de-duplicated. Rooms/expansions are tracked separately.
  const owned = new Set<string>();
  const expansions = new Set<ExpansionId>();
  const rooms = new Set<RoomId>(['bedroom']);
  if (Array.isArray(raw.owned)) {
    for (const v of raw.owned) {
      const it = getItem(str(v));
      if (!it || it.price === 0) continue;
      if (it.kind === 'expansion') expansions.add(it.exp);
      else if (it.kind === 'room') rooms.add(it.room);
      else owned.add(it.id);
    }
  }
  if (Array.isArray(raw.expansions)) {
    for (const v of raw.expansions) if (EXPANSION_IDS.includes(v as ExpansionId)) expansions.add(v as ExpansionId);
  }
  const rawRooms = isObj(raw.rooms) ? raw.rooms : {};
  for (const r of ROOM_ORDER) if (rawRooms[r] !== undefined && rawRooms[r] !== null) rooms.add(r);
  // Never take things away: an unlocked room keeps the expansion it needs.
  for (const r of rooms) for (const e of roomItemFor(r)?.requires ?? []) expansions.add(e);

  home.owned = [...owned];
  home.expansions = EXPANSION_IDS.filter((e) => expansions.has(e));

  // Look: each slot must hold an owned wearable for that slot.
  const look = isObj(raw.look) ? raw.look : {};
  for (const slot of WEAR_SLOTS) {
    const id = str(look[slot]);
    const it = itemOfKind(id, 'wear');
    if (it && it.slot === slot && isOwned(home, it.id)) (home.look as Record<WearSlot, string | null>)[slot] = it.id;
    else if ((OPTIONAL_SLOTS as readonly string[]).includes(slot)) (home.look as Record<WearSlot, string | null>)[slot] = null;
  }

  // Rooms: surfaces must be owned; each furniture piece owned, fitting, and placed only once.
  const placed = new Set<string>();
  const outRooms: HomeState['rooms'] = {};
  for (const r of ROOM_ORDER) {
    if (!rooms.has(r)) continue;
    const src = rawRooms[r];
    const room = r === 'bedroom' && !isObj(src) ? home.rooms.bedroom! : emptyRoom(r);
    if (isObj(src)) {
      const wall = itemOfKind(str(src.wall), 'wallpaper');
      if (wall && isOwned(home, wall.id)) room.wall = wall.id;
      const floor = itemOfKind(str(src.floor), 'floor');
      if (floor && isOwned(home, floor.id)) room.floor = floor.id;
      const slots = Array.isArray(src.slots) ? src.slots : [];
      room.slots = ROOMS[r].slots.map((def, i) => {
        const it = itemOfKind(str(slots[i]), 'furniture');
        if (!it || placed.has(it.id) || !isOwned(home, it.id) || it.place !== def.place || !fitsRoom(it, r)) return null;
        placed.add(it.id);
        return it.id;
      });
    }
    for (const id of room.slots) if (id) placed.add(id);
    outRooms[r] = room;
  }
  home.rooms = outRooms;

  const pet = itemOfKind(str(raw.pet), 'pet');
  home.pet = pet && isOwned(home, pet.id) ? pet.id : (home.owned.find((id) => ITEMS_BY_ID[id].kind === 'pet') ?? null);
  const pw = itemOfKind(str(raw.petWear), 'petwear');
  home.petWear = pw && isOwned(home, pw.id) ? pw.id : null;
  const wish = getItem(str(raw.wish));
  home.wish = wish && wish.price > 0 && !isOwned(home, wish.id) ? wish.id : null;
  home.lastRoundDay = str(raw.lastRoundDay)?.slice(0, 20) ?? '';
  home.earned = typeof raw.earned === 'number' && Number.isFinite(raw.earned) && raw.earned > 0 ? Math.floor(raw.earned) : 0;
  return home;
}

// ---------- Editing (all return a new HomeState) ----------

export function wearItem(home: HomeState, slot: WearSlot, id: string | null): HomeState {
  if (id === null) {
    if (!(OPTIONAL_SLOTS as readonly string[]).includes(slot)) return home;
  } else {
    const it = itemOfKind(id, 'wear');
    if (!it || it.slot !== slot || !isOwned(home, id)) return home;
  }
  return { ...home, look: { ...home.look, [slot]: id } };
}

/** Puts an owned item into a room slot (moving it if it was elsewhere), or empties the slot. */
export function placeItem(home: HomeState, r: RoomId, slot: number, id: string | null): HomeState {
  const room = home.rooms[r];
  const def = ROOMS[r].slots[slot];
  if (!room || !def) return home;
  if (id !== null) {
    const it = itemOfKind(id, 'furniture');
    if (!it || !isOwned(home, id) || it.place !== def.place || !fitsRoom(it, r)) return home;
  }
  const rooms: HomeState['rooms'] = {};
  for (const k of ROOM_ORDER) {
    const rs = home.rooms[k];
    if (!rs) continue;
    rooms[k] = { ...rs, slots: rs.slots.map((s) => (id !== null && s === id ? null : s)) };
  }
  rooms[r]!.slots[slot] = id;
  return { ...home, rooms };
}

export function setSurface(home: HomeState, r: RoomId, id: string): HomeState {
  const room = home.rooms[r];
  const it = getItem(id);
  if (!room || !it || (it.kind !== 'wallpaper' && it.kind !== 'floor') || !isOwned(home, id)) return home;
  return { ...home, rooms: { ...home.rooms, [r]: { ...room, [it.kind === 'wallpaper' ? 'wall' : 'floor']: id } } };
}

export function setPet(home: HomeState, id: string | null): HomeState {
  if (id !== null && (!itemOfKind(id, 'pet') || !isOwned(home, id))) return home;
  return { ...home, pet: id };
}

export function setPetWear(home: HomeState, id: string | null): HomeState {
  if (id !== null && (!itemOfKind(id, 'petwear') || !isOwned(home, id))) return home;
  return { ...home, petWear: id };
}

/** First empty slot where an item fits, preferring its own rooms. */
export function freeSlotFor(home: HomeState, id: string): { room: RoomId; slot: number } | null {
  const it = itemOfKind(id, 'furniture');
  if (!it) return null;
  const order = it.rooms === 'any' ? ROOM_ORDER : [...it.rooms, ...ROOM_ORDER];
  for (const r of order) {
    const room = home.rooms[r];
    if (!room || !fitsRoom(it, r)) continue;
    const i = ROOMS[r].slots.findIndex((d, k) => d.place === it.place && !room.slots[k]);
    if (i >= 0) return { room: r, slot: i };
  }
  return null;
}
