import type { ExpansionId, RoomId, WearSlot } from './types';

/** What the avatar (or pet) can do with an item. */
export type ActivityId =
  | 'sleep'
  | 'cook'
  | 'snack'
  | 'bathe'
  | 'wash'
  | 'play'
  | 'game'
  | 'watch'
  | 'rest'
  | 'read'
  | 'explore'
  | 'paint'
  | 'craft'
  | 'music'
  | 'dance'
  | 'garden';

export type PetActivity = 'petEat' | 'petNap' | 'petPlay';

interface Base {
  id: string;
  name: string;
  price: number;
}

export interface WearItem extends Base {
  kind: 'wear';
  slot: WearSlot;
  style: string;
  color: string;
  color2?: string;
}

export interface FurnitureItem extends Base {
  kind: 'furniture';
  emoji: string;
  place: 'floor' | 'wall';
  /** Rooms it fits in ('any' = every room). */
  rooms: RoomId[] | 'any';
  activity?: ActivityId;
  pet?: PetActivity;
  /** Picture size relative to a normal item. */
  size?: number;
  /** Shop group. */
  group: 'furniture' | 'decor' | 'pet';
  /** Flat rugs are drawn on the floor instead of as a picture. */
  rug?: string;
}

interface SurfaceBase extends Base {
  /** CSS background. */
  css: string;
  swatch: string;
}

export interface WallpaperItem extends SurfaceBase {
  kind: 'wallpaper';
}

export interface FloorItem extends SurfaceBase {
  kind: 'floor';
}

export type SurfaceItem = WallpaperItem | FloorItem;

export interface RoomItem extends Base {
  kind: 'room';
  room: RoomId;
  emoji: string;
  requires: ExpansionId[];
}

export interface ExpansionItem extends Base {
  kind: 'expansion';
  exp: ExpansionId;
  emoji: string;
  blurb: string;
}

export interface PetItem extends Base {
  kind: 'pet';
  emoji: string;
  flies?: boolean;
  slow?: boolean;
}

export interface PetWearItem extends Base {
  kind: 'petwear';
  emoji: string;
}

export type Item = WearItem | FurnitureItem | SurfaceItem | RoomItem | ExpansionItem | PetItem | PetWearItem;

// ---------- Avatar wardrobe ----------

const w = (slot: WearSlot, id: string, name: string, price: number, style: string, color = '', color2?: string): WearItem => ({
  kind: 'wear',
  id,
  name,
  price,
  slot,
  style,
  color,
  color2,
});

export const SKINS = ['#ffe0c7', '#f6caa0', '#e0a777', '#c68653', '#8d5a36', '#5c3a24'];

const WEAR: WearItem[] = [
  ...SKINS.map((c, i) => w('skin', `skin-${i + 1}`, `Skin tone ${i + 1}`, 0, 'skin', c)),
  w('eyes', 'eyes-dot', 'Dot eyes', 0, 'dot'),
  w('eyes', 'eyes-round', 'Big eyes', 0, 'round'),
  w('eyes', 'eyes-happy', 'Happy eyes', 0, 'happy'),
  w('eyes', 'eyes-lashes', 'Lashes', 0, 'lashes'),
  w('mouth', 'mouth-smile', 'Smile', 0, 'smile'),
  w('mouth', 'mouth-grin', 'Big grin', 0, 'grin'),
  w('mouth', 'mouth-open', 'Happy', 0, 'open'),
  w('mouth', 'mouth-tongue', 'Silly', 0, 'tongue'),
  w('hair', 'hair-short', 'Short', 0, 'short'),
  w('hair', 'hair-long', 'Long', 0, 'long'),
  w('hair', 'hair-ponytail', 'Ponytail', 0, 'ponytail'),
  w('hair', 'hair-curly', 'Curly', 0, 'curly'),
  w('hair', 'hair-afro', 'Afro', 0, 'afro'),
  w('hair', 'hair-buns', 'Space buns', 0, 'buns'),
  w('hair', 'hair-braids', 'Braids', 0, 'braids'),
  w('hair', 'hair-bob', 'Bob', 0, 'bob'),
  w('hair', 'hair-none', 'No hair', 0, 'none'),
  w('hair', 'hair-spiky', 'Spiky', 30, 'spiky'),
  w('hair', 'hair-pigtails', 'Pigtails', 30, 'pigtails'),
  w('hair', 'hair-mohawk', 'Mohawk', 40, 'mohawk'),
  w('hairColor', 'hc-black', 'Black', 0, 'c', '#2b2222'),
  w('hairColor', 'hc-dark', 'Dark brown', 0, 'c', '#4a2f22'),
  w('hairColor', 'hc-brown', 'Brown', 0, 'c', '#8a5a34'),
  w('hairColor', 'hc-blonde', 'Blonde', 0, 'c', '#e8c36a'),
  w('hairColor', 'hc-red', 'Red', 0, 'c', '#c8562e'),
  w('hairColor', 'hc-gray', 'Silver', 0, 'c', '#b8b8c4'),
  w('hairColor', 'hc-pink', 'Pink', 15, 'c', '#ff8ac2'),
  w('hairColor', 'hc-blue', 'Blue', 15, 'c', '#4f9dff'),
  w('hairColor', 'hc-purple', 'Purple', 15, 'c', '#9b6bff'),
  w('hairColor', 'hc-green', 'Green', 15, 'c', '#3fc47e'),
  w('hairColor', 'hc-rainbow', 'Rainbow', 25, 'rainbow', '#ff6b6b'),
  w('top', 'top-tee-red', 'Red tee', 0, 'tee', '#ef5a5a'),
  w('top', 'top-tee-blue', 'Blue tee', 0, 'tee', '#4f7cff'),
  w('top', 'top-tee-yellow', 'Yellow tee', 0, 'tee', '#ffc93c'),
  w('top', 'top-long-green', 'Green shirt', 0, 'long', '#3fbf8a'),
  w('top', 'top-stripes', 'Stripy shirt', 30, 'stripes', '#ffffff', '#4f7cff'),
  w('top', 'top-heart', 'Heart tee', 30, 'heart', '#ffb3d1', '#ff4f8b'),
  w('top', 'top-hoodie', 'Cozy hoodie', 40, 'hoodie', '#9b6bff'),
  w('top', 'top-jersey', 'Sports jersey', 40, 'jersey', '#ff8a3c', '#ffffff'),
  w('top', 'top-dress', 'Party dress', 45, 'dress', '#ff7eb6', '#ffd6e8'),
  w('top', 'top-star', 'Star sweater', 45, 'star', '#2f3e8f', '#ffd447'),
  w('top', 'top-rainbow', 'Rainbow top', 55, 'rainbow', '#ff6b6b'),
  w('top', 'top-super', 'Hero suit', 60, 'super', '#e53950', '#ffd447'),
  w('bottom', 'bot-jeans', 'Jeans', 0, 'pants', '#3d5a9e'),
  w('bottom', 'bot-shorts', 'Shorts', 0, 'shorts', '#45a86b'),
  w('bottom', 'bot-skirt', 'Skirt', 0, 'skirt', '#8a63d2'),
  w('bottom', 'bot-cargo', 'Explorer shorts', 30, 'shorts', '#b49460'),
  w('bottom', 'bot-leggings', 'Dotty leggings', 30, 'leggings', '#ff8ac2', '#ffffff'),
  w('bottom', 'bot-polka', 'Polka skirt', 35, 'polka', '#4fc1e8', '#ffffff'),
  w('bottom', 'bot-tutu', 'Tutu', 45, 'tutu', '#ffb3d9'),
  w('bottom', 'bot-overalls', 'Overalls', 50, 'overalls', '#4f7cff'),
  w('shoes', 'shoe-red', 'Red sneakers', 0, 'sneaker', '#ef5a5a'),
  w('shoes', 'shoe-blue', 'Blue sneakers', 0, 'sneaker', '#4f7cff'),
  w('shoes', 'shoe-sandal', 'Sandals', 30, 'sandal', '#c98a4b'),
  w('shoes', 'shoe-boots', 'Rain boots', 35, 'boot', '#ffc93c'),
  w('shoes', 'shoe-rainbow', 'Rainbow sneakers', 50, 'sneaker', '#9b6bff', '#ffd447'),
  w('shoes', 'shoe-light', 'Light-up shoes', 60, 'light', '#2b2d42', '#5ef0ff'),
  w('hat', 'hat-bow', 'Hair bow', 10, 'bow', '#ff4f8b'),
  w('hat', 'hat-flower', 'Flower clip', 10, 'flower', '#ffd447'),
  w('hat', 'hat-cap', 'Ball cap', 15, 'cap', '#ef5a5a'),
  w('hat', 'hat-beanie', 'Beanie', 15, 'beanie', '#3fbf8a'),
  w('hat', 'hat-party', 'Party hat', 15, 'party', '#9b6bff', '#ffd447'),
  w('hat', 'hat-cat', 'Cat ears', 20, 'cat', '#2b2d42', '#ff9ec7'),
  w('hat', 'hat-bunny', 'Bunny ears', 20, 'bunny', '#ffffff', '#ff9ec7'),
  w('hat', 'hat-tiara', 'Tiara', 25, 'tiara', '#c8d4ff', '#ff4f8b'),
  w('hat', 'hat-crown', 'Crown', 25, 'crown', '#ffc928', '#ef5a5a'),
  w('glasses', 'gl-round', 'Round glasses', 15, 'round', '#2b2d42'),
  w('glasses', 'gl-sun', 'Sunglasses', 20, 'sun', '#2b2d42'),
  w('glasses', 'gl-heart', 'Heart glasses', 20, 'heart', '#ff4f8b'),
  w('glasses', 'gl-star', 'Star glasses', 25, 'star', '#ffc928'),
  w('neck', 'neck-bowtie', 'Bow tie', 10, 'bowtie', '#ef5a5a'),
  w('neck', 'neck-scarf', 'Scarf', 15, 'scarf', '#ff8a3c', '#ffd447'),
  w('neck', 'neck-necklace', 'Necklace', 20, 'necklace', '#ffffff', '#ff8ac2'),
  w('back', 'back-backpack', 'Backpack', 25, 'backpack', '#ff8a3c'),
  w('back', 'back-cape', 'Cape', 40, 'cape', '#e53950'),
  w('back', 'back-wings', 'Fairy wings', 60, 'wings', '#bde8ff', '#ffc7ec'),
];

// ---------- Rooms ----------

export interface SlotDef {
  place: 'floor' | 'wall';
  /** Position across the room, 0..1. */
  x: number;
}

export interface RoomDef {
  id: RoomId;
  name: string;
  emoji: string;
  /** 0 = ground floor, 1 = upstairs. */
  floor: 0 | 1;
  /** Column on its floor (the garden sits outside, after the last ground column). */
  col: number;
  outdoor?: boolean;
  slots: SlotDef[];
  wall: string;
  floorStyle: string;
}

const INDOOR: SlotDef[] = [
  { place: 'floor', x: 0.14 },
  { place: 'floor', x: 0.38 },
  { place: 'floor', x: 0.62 },
  { place: 'floor', x: 0.86 },
  { place: 'wall', x: 0.27 },
  { place: 'wall', x: 0.73 },
];
const OUTDOOR: SlotDef[] = [0.1, 0.3, 0.5, 0.7, 0.9].map((x) => ({ place: 'floor' as const, x }));

export const ROOMS: Record<RoomId, RoomDef> = {
  bedroom: { id: 'bedroom', name: 'Bedroom', emoji: '🛏️', floor: 0, col: 0, slots: INDOOR, wall: 'wall-peach', floorStyle: 'floor-wood' },
  kitchen: { id: 'kitchen', name: 'Kitchen', emoji: '🍳', floor: 0, col: 1, slots: INDOOR, wall: 'wall-mint', floorStyle: 'floor-tile' },
  bathroom: { id: 'bathroom', name: 'Bathroom', emoji: '🛁', floor: 0, col: 2, slots: INDOOR, wall: 'wall-sky', floorStyle: 'floor-tile' },
  living: { id: 'living', name: 'Living room', emoji: '🛋️', floor: 0, col: 3, slots: INDOOR, wall: 'wall-cream', floorStyle: 'floor-wood' },
  game: { id: 'game', name: 'Game room', emoji: '🎮', floor: 0, col: 4, slots: INDOOR, wall: 'wall-lilac', floorStyle: 'floor-wood' },
  art: { id: 'art', name: 'Art studio', emoji: '🎨', floor: 1, col: 0, slots: INDOOR, wall: 'wall-cream', floorStyle: 'floor-wood' },
  music: { id: 'music', name: 'Music room', emoji: '🎹', floor: 1, col: 1, slots: INDOOR, wall: 'wall-lilac', floorStyle: 'floor-wood' },
  library: { id: 'library', name: 'Library', emoji: '📚', floor: 1, col: 2, slots: INDOOR, wall: 'wall-peach', floorStyle: 'floor-wood' },
  petcorner: { id: 'petcorner', name: 'Pet corner', emoji: '🐾', floor: 1, col: 3, slots: INDOOR, wall: 'wall-mint', floorStyle: 'floor-wood' },
  garden: { id: 'garden', name: 'Garden', emoji: '🌻', floor: 0, col: 99, outdoor: true, slots: OUTDOOR, wall: 'wall-sky', floorStyle: 'floor-grass' },
};

export const ROOM_ORDER: RoomId[] = ['bedroom', 'kitchen', 'bathroom', 'living', 'game', 'art', 'music', 'library', 'petcorner', 'garden'];

const room = (r: RoomId, price: number, requires: ExpansionId[] = []): RoomItem => ({
  kind: 'room',
  id: `room-${r}`,
  name: ROOMS[r].name,
  emoji: ROOMS[r].emoji,
  room: r,
  price,
  requires,
});

const ROOM_ITEMS: RoomItem[] = [
  room('kitchen', 250),
  room('bathroom', 250),
  room('living', 300, ['wide']),
  room('game', 350, ['wide']),
  room('art', 300, ['upstairs']),
  room('music', 300, ['upstairs']),
  room('library', 300, ['upstairs']),
  room('petcorner', 250, ['upstairs', 'wide']),
  room('garden', 400, ['backyard']),
];

const EXPANSIONS: ExpansionItem[] = [
  { kind: 'expansion', id: 'exp-wide', exp: 'wide', name: 'Bigger ground floor', emoji: '🧱', price: 600, blurb: 'Space for a living room and a game room' },
  { kind: 'expansion', id: 'exp-backyard', exp: 'backyard', name: 'Backyard', emoji: '🌳', price: 700, blurb: 'Space outside for a garden' },
  { kind: 'expansion', id: 'exp-upstairs', exp: 'upstairs', name: 'Second floor + stairs', emoji: '🪜', price: 850, blurb: 'Space for art, music, books and a pet corner' },
];

// ---------- Furniture & decor ----------

const f = (
  id: string,
  emoji: string,
  name: string,
  price: number,
  rooms: RoomId[] | 'any',
  activity?: ActivityId,
  place: 'floor' | 'wall' = 'floor',
  size?: number,
): FurnitureItem => ({ kind: 'furniture', id, emoji, name, price, rooms, activity, place, size, group: rooms === 'any' ? 'decor' : 'furniture' });

const FURNITURE: FurnitureItem[] = [
  // Bedroom (bed, teddy and window are the free starter set)
  f('bed', '🛏️', 'Cozy bed', 0, ['bedroom'], 'sleep', 'floor', 1.5),
  f('teddy', '🧸', 'Teddy bear', 0, ['bedroom', 'game', 'living'], 'play'),
  f('window', '🪟', 'Window', 0, 'any', undefined, 'wall'),
  f('yoyo', '🪀', 'Yo-yo', 40, ['bedroom', 'game'], 'play'),
  f('chair', '🪑', 'Chair', 40, 'any', 'rest'),
  f('blocks', '🧩', 'Puzzle', 50, ['bedroom', 'game', 'library'], 'play'),
  f('kite', '🪁', 'Kite', 50, ['bedroom', 'game', 'garden'], 'play', 'wall'),
  // Kitchen
  f('stove', '🍳', 'Stove', 80, ['kitchen'], 'cook', 'floor', 1.2),
  f('fruit', '🍎', 'Fruit bowl', 40, ['kitchen', 'living'], 'snack'),
  f('table', '🍽️', 'Dining table', 60, ['kitchen'], 'snack', 'floor', 1.2),
  f('teapot', '🫖', 'Tea set', 50, ['kitchen', 'living'], 'snack'),
  f('cakes', '🧁', 'Cupcake stand', 100, ['kitchen'], 'snack'),
  f('pizza', '🍕', 'Pizza oven', 140, ['kitchen'], 'cook', 'floor', 1.2),
  // Bathroom
  f('bathtub', '🛁', 'Bathtub', 80, ['bathroom'], 'bathe', 'floor', 1.5),
  f('shower', '🚿', 'Shower', 70, ['bathroom'], 'bathe', 'wall'),
  f('toilet', '🚽', 'Toilet', 40, ['bathroom']),
  f('soap', '🧼', 'Soap', 40, ['bathroom', 'kitchen'], 'wash'),
  f('toothbrush', '🪥', 'Toothbrush', 40, ['bathroom'], 'wash', 'wall'),
  f('duck', '🦆', 'Rubber duck', 50, ['bathroom'], 'play'),
  // Living room
  f('couch', '🛋️', 'Couch', 70, ['living', 'library'], 'rest', 'floor', 1.5),
  f('tv', '📺', 'TV', 80, ['living', 'game'], 'watch', 'wall', 1.3),
  f('radio', '📻', 'Radio', 50, ['living', 'kitchen', 'music'], 'dance'),
  f('popcorn', '🍿', 'Popcorn maker', 110, ['living', 'game'], 'snack'),
  // Game room
  f('console', '🎮', 'Game console', 80, ['game', 'living'], 'game'),
  f('arcade', '🕹️', 'Arcade machine', 140, ['game'], 'game', 'floor', 1.3),
  f('pingpong', '🏓', 'Ping-pong table', 120, ['game'], 'play', 'floor', 1.3),
  f('chess', '♟️', 'Chess set', 60, ['game', 'library'], 'explore'),
  f('darts', '🎯', 'Target game', 50, ['game'], 'play', 'wall'),
  f('bowling', '🎳', 'Mini bowling', 150, ['game'], 'play', 'floor', 1.2),
  f('disco', '🪩', 'Disco ball', 120, ['game', 'music', 'living'], 'dance', 'wall'),
  // Art studio
  f('easel', '🎨', 'Easel & paints', 70, ['art', 'bedroom'], 'paint', 'floor', 1.2),
  f('crayons', '🖍️', 'Crayons', 40, ['art', 'bedroom', 'game'], 'paint'),
  f('yarn', '🧶', 'Knitting basket', 50, ['art', 'living'], 'craft'),
  f('crafts', '✂️', 'Craft table', 45, ['art'], 'craft'),
  f('camera', '📷', 'Camera', 100, ['art', 'library'], 'craft'),
  // Music room
  f('piano', '🎹', 'Piano', 140, ['music', 'living'], 'music', 'floor', 1.4),
  f('guitar', '🎸', 'Guitar', 70, ['music', 'bedroom'], 'music'),
  f('drums', '🥁', 'Drum', 80, ['music'], 'music'),
  f('trumpet', '🎺', 'Trumpet', 60, ['music'], 'music'),
  f('violin', '🎻', 'Violin', 70, ['music'], 'music'),
  f('maracas', '🪇', 'Maracas', 40, ['music', 'game'], 'dance'),
  f('mic', '🎤', 'Microphone', 50, ['music', 'living'], 'dance'),
  // Library
  f('bookshelf', '📚', 'Bookshelf', 60, ['library', 'bedroom', 'living'], 'read', 'floor', 1.3),
  f('book', '📖', 'Reading nook', 40, ['library', 'bedroom'], 'read'),
  f('globe', '🌍', 'Globe', 60, ['library'], 'explore'),
  f('telescope', '🔭', 'Telescope', 130, ['library', 'garden'], 'explore', 'floor', 1.2),
  f('map', '🗺️', 'World map', 50, ['library', 'bedroom'], 'explore', 'wall'),
  f('abacus', '🧮', 'Abacus', 40, ['library', 'game'], 'explore'),
  f('dino', '🦕', 'Dino model', 110, ['library', 'bedroom'], 'explore'),
  // Garden
  f('sunflower', '🌻', 'Sunflowers', 40, ['garden'], 'garden'),
  f('tulips', '🌷', 'Tulips', 40, ['garden'], 'garden'),
  f('carrots', '🥕', 'Veggie patch', 60, ['garden'], 'garden'),
  f('berries', '🍓', 'Strawberry patch', 60, ['garden'], 'garden'),
  f('tree', '🌳', 'Shady tree', 80, ['garden'], 'rest', 'floor', 2),
  f('slide', '🛝', 'Slide', 130, ['garden'], 'play', 'floor', 1.5),
  f('fountain', '⛲', 'Fountain', 150, ['garden'], 'garden', 'floor', 1.5),
  f('mushroom', '🍄', 'Mushrooms', 40, ['garden']),
  // Decor for any room
  f('plant', '🪴', 'Potted plant', 40, 'any', 'garden'),
  f('cactus', '🌵', 'Cactus', 40, 'any'),
  f('lamp', '💡', 'Lamp', 40, 'any', undefined, 'wall'),
  f('candle', '🕯️', 'Candle', 40, 'any', undefined, 'wall'),
  f('picture', '🖼️', 'Picture', 45, 'any', undefined, 'wall'),
  f('clock', '🕰️', 'Clock', 50, 'any', undefined, 'wall'),
  f('mirror', '🪞', 'Mirror', 60, 'any', 'wash', 'wall'),
  f('rainbow', '🌈', 'Rainbow poster', 50, 'any', undefined, 'wall'),
  f('trophy', '🏆', 'Trophy', 70, 'any', undefined, 'wall'),
  f('pinata', '🪅', 'Piñata', 60, 'any', undefined, 'wall'),
  f('streamer', '🎏', 'Fish streamer', 50, 'any', undefined, 'wall'),
  { ...f('rug-red', '🟥', 'Red rug', 30, 'any'), rug: '#ef7a7a' },
  { ...f('rug-blue', '🟦', 'Blue rug', 30, 'any'), rug: '#6f9bff' },
  { ...f('rug-rainbow', '🌈', 'Rainbow rug', 50, 'any'), rug: 'linear-gradient(90deg,#ff6b6b,#ffc93c,#3fc47e,#4f9dff,#9b6bff)' },
];

// Pet accessories (furniture the pet uses, placed in any room).
const PET_STUFF: FurnitureItem[] = [
  { ...f('pet-bowl', '🥣', 'Pet bowl', 25, 'any'), pet: 'petEat', group: 'pet', size: 0.8 },
  { ...f('pet-bed', '🧺', 'Pet bed', 40, 'any'), pet: 'petNap', group: 'pet' },
  { ...f('pet-ball', '🎾', 'Ball', 20, 'any'), pet: 'petPlay', group: 'pet', size: 0.7 },
  { ...f('pet-bone', '🦴', 'Chew toy', 20, 'any'), pet: 'petPlay', group: 'pet', size: 0.7 },
];

const SURFACES: SurfaceItem[] = [
  { kind: 'wallpaper', id: 'wall-cream', name: 'Cream', price: 0, swatch: '#fff3dc', css: '#fff3dc' },
  { kind: 'wallpaper', id: 'wall-peach', name: 'Peach', price: 0, swatch: '#ffe1d0', css: '#ffe1d0' },
  { kind: 'wallpaper', id: 'wall-mint', name: 'Mint', price: 0, swatch: '#d9f5e6', css: '#d9f5e6' },
  { kind: 'wallpaper', id: 'wall-sky', name: 'Sky', price: 0, swatch: '#d8ecff', css: '#d8ecff' },
  { kind: 'wallpaper', id: 'wall-lilac', name: 'Lilac', price: 0, swatch: '#ebe0ff', css: '#ebe0ff' },
  {
    kind: 'wallpaper',
    id: 'wall-stripes',
    name: 'Candy stripes',
    price: 40,
    swatch: '#ffd6e6',
    css: 'repeating-linear-gradient(90deg,#ffe8f1 0 18px,#ffd1e3 18px 36px)',
  },
  {
    kind: 'wallpaper',
    id: 'wall-dots',
    name: 'Polka dots',
    price: 40,
    swatch: '#fff0b8',
    css: 'radial-gradient(circle,#ffd25e 5px,transparent 6px) 0 0/30px 30px,#fff6d6',
  },
  {
    kind: 'wallpaper',
    id: 'wall-stars',
    name: 'Starry night',
    price: 60,
    swatch: '#3a3f7a',
    css: 'radial-gradient(circle,#fff6b0 2px,transparent 3px) 0 0/34px 34px,radial-gradient(circle,#ffffff 1.5px,transparent 2.5px) 17px 17px/34px 34px,#3a3f7a',
  },
  {
    kind: 'wallpaper',
    id: 'wall-leaves',
    name: 'Jungle',
    price: 60,
    swatch: '#bfe8b0',
    css: 'radial-gradient(ellipse 10px 5px,#7cc96b 90%,transparent) 0 0/40px 32px,radial-gradient(ellipse 10px 5px,#5fb35a 90%,transparent) 20px 16px/40px 32px,#dff5d6',
  },
  {
    kind: 'wallpaper',
    id: 'wall-rainbow',
    name: 'Rainbow',
    price: 60,
    swatch: '#ffc93c',
    css: 'linear-gradient(180deg,#ffd9d9,#ffefc7,#dcf7d9,#d9ebff,#eadcff)',
  },
  { kind: 'floor', id: 'floor-wood', name: 'Wood', price: 0, swatch: '#c98f5a', css: 'repeating-linear-gradient(90deg,#d29a63 0 46px,#c48a55 46px 48px)' },
  { kind: 'floor', id: 'floor-tile', name: 'Tiles', price: 0, swatch: '#e9eef5', css: 'repeating-linear-gradient(90deg,#eef2f7 0 22px,#cfd8e3 22px 24px)' },
  { kind: 'floor', id: 'floor-grass', name: 'Grass', price: 0, swatch: '#6cc15a', css: 'linear-gradient(#7ad067,#5bb14b)' },
  {
    kind: 'floor',
    id: 'floor-checker',
    name: 'Checkers',
    price: 40,
    swatch: '#2b2d42',
    css: 'repeating-linear-gradient(90deg,#2b2d42 0 20px,#f5f5f5 20px 40px)',
  },
  { kind: 'floor', id: 'floor-carpet', name: 'Blue carpet', price: 40, swatch: '#6f9bff', css: '#6f9bff' },
  { kind: 'floor', id: 'floor-pink', name: 'Pink carpet', price: 40, swatch: '#ff9ec7', css: '#ff9ec7' },
  { kind: 'floor', id: 'floor-marble', name: 'Marble', price: 60, swatch: '#f4f1ee', css: 'linear-gradient(100deg,#f7f4f1,#e3ddd8 40%,#f7f4f1 60%,#ddd6d0)' },
];

const PETS: PetItem[] = [
  { kind: 'pet', id: 'pet-dog', emoji: '🐕', name: 'Puppy', price: 200 },
  { kind: 'pet', id: 'pet-cat', emoji: '🐈', name: 'Kitty', price: 200 },
  { kind: 'pet', id: 'pet-bunny', emoji: '🐇', name: 'Bunny', price: 200 },
  { kind: 'pet', id: 'pet-hamster', emoji: '🐹', name: 'Hamster', price: 150 },
  { kind: 'pet', id: 'pet-parrot', emoji: '🦜', name: 'Parrot', price: 200, flies: true },
  { kind: 'pet', id: 'pet-turtle', emoji: '🐢', name: 'Turtle', price: 150, slow: true },
];

const PET_WEAR: PetWearItem[] = [
  { kind: 'petwear', id: 'pw-bow', emoji: '🎀', name: 'Pet bow', price: 20 },
  { kind: 'petwear', id: 'pw-scarf', emoji: '🧣', name: 'Pet scarf', price: 30 },
  { kind: 'petwear', id: 'pw-crown', emoji: '👑', name: 'Pet crown', price: 50 },
];

export const ITEMS: Item[] = [...WEAR, ...FURNITURE, ...PET_STUFF, ...SURFACES, ...ROOM_ITEMS, ...EXPANSIONS, ...PETS, ...PET_WEAR];
export const ITEMS_BY_ID: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

export const getItem = (id: string | null | undefined): Item | undefined =>
  id && Object.prototype.hasOwnProperty.call(ITEMS_BY_ID, id) ? ITEMS_BY_ID[id] : undefined;

export function itemOfKind<K extends Item['kind']>(id: string | null | undefined, kind: K): Extract<Item, { kind: K }> | undefined {
  const it = getItem(id);
  return it && it.kind === kind ? (it as Extract<Item, { kind: K }>) : undefined;
}

export const wearFor = (slot: WearSlot) => WEAR.filter((i) => i.slot === slot);
export const roomItemFor = (r: RoomId) => ROOM_ITEMS.find((i) => i.room === r);
export const expansionItem = (e: ExpansionId) => EXPANSIONS.find((i) => i.exp === e)!;

export function fitsRoom(item: FurnitureItem, r: RoomId): boolean {
  return item.rooms === 'any' ? !(ROOMS[r].outdoor && item.place === 'wall') : item.rooms.includes(r);
}
