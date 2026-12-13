import { useState } from 'preact/hooks';
import { Emoji } from '../ui/Pic';
import { ITEMS, ROOMS, ROOM_ORDER, expansionItem, type Item } from './catalog';
import { canBuy, wishProgress } from './economy';
import { isOwned } from './home';
import type { HomeState, RoomId } from './types';
import { WearPreview } from './Wardrobe';

export type ShopCat = 'clothes' | 'accessories' | 'furniture' | 'decor' | 'rooms' | 'pets';

export const SHOP_CATS: { id: ShopCat; name: string; emoji: string }[] = [
  { id: 'clothes', name: 'Clothes', emoji: '👕' },
  { id: 'accessories', name: 'Accessories', emoji: '🎀' },
  { id: 'furniture', name: 'Furniture', emoji: '🛋️' },
  { id: 'decor', name: 'Decor', emoji: '🖼️' },
  { id: 'rooms', name: 'Rooms', emoji: '🏠' },
  { id: 'pets', name: 'Pets', emoji: '🐾' },
];

const ROOM_SHOP_ORDER = ['room-kitchen', 'room-bathroom', 'exp-wide', 'room-living', 'room-game', 'exp-backyard', 'room-garden', 'exp-upstairs', 'room-art', 'room-music', 'room-library', 'room-petcorner'];

function itemsFor(cat: ShopCat, room: RoomId | 'all'): Item[] {
  switch (cat) {
    case 'clothes':
      return ITEMS.filter((i) => i.kind === 'wear' && ['hair', 'hairColor', 'top', 'bottom', 'shoes'].includes(i.slot) && i.price > 0);
    case 'accessories':
      return ITEMS.filter((i) => i.kind === 'wear' && ['hat', 'glasses', 'neck', 'back'].includes(i.slot));
    case 'furniture':
      return ITEMS.filter((i) => i.kind === 'furniture' && i.group === 'furniture' && i.price > 0 && (room === 'all' || (i.rooms !== 'any' && i.rooms.includes(room))));
    case 'decor':
      return ITEMS.filter((i) => ((i.kind === 'furniture' && i.group === 'decor') || i.kind === 'wallpaper' || i.kind === 'floor') && i.price > 0);
    case 'rooms':
      return ROOM_SHOP_ORDER.map((id) => ITEMS.find((i) => i.id === id)!);
    case 'pets':
      return ITEMS.filter((i) => i.kind === 'pet' || i.kind === 'petwear' || (i.kind === 'furniture' && i.group === 'pet'));
  }
}

export function catOf(item: Item): ShopCat {
  switch (item.kind) {
    case 'wear':
      return ['hat', 'glasses', 'neck', 'back'].includes(item.slot) ? 'accessories' : 'clothes';
    case 'furniture':
      return item.group === 'pet' ? 'pets' : item.group;
    case 'wallpaper':
    case 'floor':
      return 'decor';
    case 'room':
    case 'expansion':
      return 'rooms';
    default:
      return 'pets';
  }
}

export function ItemPicture({ item, home }: { item: Item; home: HomeState }) {
  switch (item.kind) {
    case 'wear':
      return <WearPreview item={item} look={home.look} />;
    case 'wallpaper':
    case 'floor':
      return <span class="rw-swatch" style={{ background: item.css }} />;
    case 'furniture':
      if (item.rug) return <span class="rw-swatch rug" style={{ background: item.rug }} />;
      return <Emoji e={item.emoji} class="rw-pic" />;
    default:
      return <Emoji e={item.emoji} class="rw-pic" />;
  }
}

function forWhat(item: Item): string {
  if (item.kind === 'furniture' && item.rooms !== 'any') return `For: ${item.rooms.map((r) => ROOMS[r].name).join(', ')}`;
  if (item.kind === 'furniture' && item.pet) return 'For your pet';
  if (item.kind === 'expansion') return item.blurb;
  if (item.kind === 'wallpaper') return 'Wallpaper';
  if (item.kind === 'floor') return 'Floor';
  return '';
}

export function Shop({
  home,
  stars,
  cat,
  onCat,
  onBuy,
  onWish,
  onPet,
  onPetWear,
}: {
  home: HomeState;
  stars: number;
  cat: ShopCat;
  onCat: (c: ShopCat) => void;
  onBuy: (id: string) => void;
  onWish: (id: string | null) => void;
  onPet: (id: string) => void;
  onPetWear: (id: string | null) => void;
}) {
  const [room, setRoom] = useState<RoomId | 'all'>('all');
  const [confirm, setConfirm] = useState<Item | null>(null);
  const items = itemsFor(cat, room);
  return (
    <div class="rw-panel">
      <div class="rw-tabs" role="tablist" aria-label="Shop sections">
        {SHOP_CATS.map((c) => (
          <button role="tab" aria-selected={c.id === cat} class={c.id === cat ? 'on' : ''} onClick={() => onCat(c.id)}>
            <Emoji e={c.emoji} />
            <span>{c.name}</span>
          </button>
        ))}
      </div>
      {cat === 'furniture' ? (
        <div class="rw-chips" aria-label="Room">
          <button class={room === 'all' ? 'on' : ''} aria-pressed={room === 'all'} onClick={() => setRoom('all')}>
            All
          </button>
          {ROOM_ORDER.map((r) => (
            <button class={room === r ? 'on' : ''} aria-pressed={room === r} onClick={() => setRoom(r)}>
              <Emoji e={ROOMS[r].emoji} /> {ROOMS[r].name}
            </button>
          ))}
        </div>
      ) : null}
      <div class="rw-grid">
        {items.map((it) => (
          <ShopCard
            item={it}
            home={home}
            stars={stars}
            onBuy={() => setConfirm(it)}
            onWish={onWish}
            onPet={onPet}
            onPetWear={onPetWear}
          />
        ))}
      </div>
      {confirm ? (
        <div class="rw-modal" role="dialog" aria-modal="true" aria-label={`Buy ${confirm.name}?`}>
          <div class="rw-sheet center">
            <div class="rw-confirm-pic">
              <ItemPicture item={confirm} home={home} />
            </div>
            <p class="title sm">Get {confirm.name}?</p>
            <p class="note">
              It costs ⭐ {confirm.price}. You will have ⭐ {stars - confirm.price} left.
            </p>
            <div class="actions">
              <button class="big-btn" onClick={() => setConfirm(null)}>
                Not now
              </button>
              <button
                class="big-btn primary"
                onClick={() => {
                  onBuy(confirm.id);
                  setConfirm(null);
                }}
              >
                Yes!
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ShopCard({
  item,
  home,
  stars,
  onBuy,
  onWish,
  onPet,
  onPetWear,
}: {
  item: Item;
  home: HomeState;
  stars: number;
  onBuy: () => void;
  onWish: (id: string | null) => void;
  onPet: (id: string) => void;
  onPetWear: (id: string | null) => void;
}) {
  const check = canBuy(home, stars, item.id);
  const owned = isOwned(home, item.id);
  const wished = home.wish === item.id;
  const sub = forWhat(item);
  let action;
  if (owned) {
    if (item.kind === 'pet')
      action =
        home.pet === item.id ? (
          <span class="rw-owned">🏠 Lives here</span>
        ) : (
          <button class="rw-btn" onClick={() => onPet(item.id)}>
            Bring home
          </button>
        );
    else if (item.kind === 'petwear')
      action = (
        <button class="rw-btn" onClick={() => onPetWear(home.petWear === item.id ? null : item.id)} disabled={!home.pet}>
          {home.petWear === item.id ? 'Take off' : 'Put on pet'}
        </button>
      );
    else action = <span class="rw-owned">✓ Yours</span>;
  } else if (check.ok) {
    action = (
      <button class="rw-btn buy" onClick={onBuy}>
        Get it
      </button>
    );
  } else if (check.reason === 'locked') {
    action = <span class="rw-need">🔒 Needs {check.needs.map((e) => expansionItem(e).name).join(' + ')}</span>;
  } else if (check.reason === 'stars') {
    action = <span class="rw-need">{check.need} more ⭐</span>;
  }
  const canWish = !owned && item.price > 0 && !(check.ok === false && check.reason === 'locked');
  return (
    <div class={`rw-card ${owned ? 'owned' : ''} ${wished ? 'wished' : ''}`}>
      <div class="rw-card-pic">
        <ItemPicture item={item} home={home} />
      </div>
      <strong>{item.name}</strong>
      {sub ? <small class="muted">{sub}</small> : null}
      {!owned ? <span class="rw-price">⭐ {item.price}</span> : null}
      {action}
      {canWish ? (
        <button
          class={`rw-wish ${wished ? 'on' : ''}`}
          aria-pressed={wished}
          aria-label={wished ? `${item.name} is your goal. Tap to clear` : `Make ${item.name} your goal`}
          onClick={() => onWish(wished ? null : item.id)}
        >
          {wished ? '🎯 My goal' : '🎯 Goal'}
        </button>
      ) : null}
    </div>
  );
}

export function WishBar({ home, stars, onClick }: { home: HomeState; stars: number; onClick?: () => void }) {
  const w = wishProgress(home, stars);
  if (!w) return null;
  const it = ITEMS.find((i) => i.id === w.id)!;
  const inner = (
    <>
      <span class="rw-wish-pic">
        <ItemPicture item={it} home={home} />
      </span>
      <span class="rw-wish-text">
        <b>{w.need > 0 ? `${w.need} more ⭐ for ${w.name}` : `You can get ${w.name}!`}</b>
        <span class="rw-bar" role="progressbar" aria-valuemin={0} aria-valuemax={w.price} aria-valuenow={w.price - w.need}>
          <span style={{ width: `${Math.round(w.frac * 100)}%` }} />
        </span>
      </span>
    </>
  );
  return onClick ? (
    <button class="rw-wishbar" onClick={onClick}>
      {inner}
    </button>
  ) : (
    <span class="rw-wishbar">{inner}</span>
  );
}
