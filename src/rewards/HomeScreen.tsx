import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Profile } from '../engine/types';
import { Emoji } from '../ui/Pic';
import { ITEMS, ROOMS, fitsRoom, getItem } from './catalog';
import { buy, setWish } from './economy';
import { findPlaced, freeSlotFor, isOwned, placeItem, setPet, setPetWear, setSurface } from './home';
import { HouseView, type HouseHandle } from './HouseView';
import { ItemPicture, Shop, WishBar, catOf, type ShopCat } from './Shop';
import type { AvatarLook, HomeState, RoomId } from './types';
import { Wardrobe } from './Wardrobe';


export type HomeTab = 'house' | 'wardrobe' | 'shop';

export interface Wallet {
  home: HomeState;
  stars: number;
}

type Sheet = { type: 'slot'; room: RoomId; slot: number } | { type: 'style'; room: RoomId } | null;

export function HomeScreen({
  profile,
  tab,
  onTab,
  onUpdate,
  onBack,
}: {
  profile: Profile;
  tab: HomeTab;
  onTab: (t: HomeTab) => void;
  /** Applies a change to the latest home/stars (return null for no change). */
  onUpdate: (fn: (w: Wallet) => Wallet | null) => void;
  onBack: () => void;
}) {
  const home = profile.home;
  const [cat, setCat] = useState<ShopCat>('clothes');
  const [decorate, setDecorate] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toast, setToast] = useState<string | null>(null);
  const houseRef = useRef<HouseHandle | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const editHome = (fn: (h: HomeState) => HomeState) => onUpdate((w) => ({ ...w, home: fn(w.home) }));

  function doBuy(id: string) {
    const it = getItem(id);
    const result = buy(home, profile.stars, id);
    if (!it || !result) return;
    onUpdate((w) => buy(w.home, w.stars, id));
    let msg = `🎉 ${it.name} is yours!`;
    if (it.kind === 'wear') msg += ' You are wearing it.';
    else if (it.kind === 'furniture') {
      const spot = freeSlotFor(home, id);
      msg += spot ? ` It is in your ${ROOMS[spot.room].name}.` : ' It is in storage: tap 🛠️ Decorate in your house to put it in a room.';
    } else if (it.kind === 'room') msg = `🎉 Your ${it.name} is built! Add some furniture.`;
    else if (it.kind === 'expansion') msg = `🎉 Your house got bigger!`;
    else if (it.kind === 'pet') msg = `🎉 ${it.name} moved in!`;
    else if (it.kind === 'wallpaper' || it.kind === 'floor') msg += ' Tap 🛠️ Decorate, then 🎨 in a room.';
    setToast(msg);
  }

  const goShop = (c: ShopCat) => {
    setCat(c);
    onTab('shop');
  };

  return (
    <div class="rw-screen">
      <header class="top rw-top">
        <button class="icon-btn" onClick={onBack} aria-label="Back">
          ⬅
        </button>
        <div class="rw-tabs main" role="tablist" aria-label="My house">
          {(
            [
              ['house', '🏠', 'House'],
              ['wardrobe', '👗', 'Wardrobe'],
              ['shop', '🛍️', 'Shop'],
            ] as const
          ).map(([id, e, name]) => (
            <button role="tab" aria-selected={tab === id} class={tab === id ? 'on' : ''} onClick={() => onTab(id)}>
              <Emoji e={e} />
              <span>{name}</span>
            </button>
          ))}
        </div>
        <span class="stars" aria-label={`${profile.stars} stars`}>
          ⭐ {profile.stars}
        </span>
      </header>
      <WishBar
        home={home}
        stars={profile.stars}
        onClick={() => {
          const it = getItem(home.wish);
          if (it) goShop(catOf(it));
        }}
      />

      {tab === 'house' ? (
        <div class="rw-house-wrap">
          <div class="rw-house">
            <HouseView
              home={home}
              decorate={decorate}
              handle={houseRef}
              onSlot={(room, slot) => setSheet({ type: 'slot', room, slot })}
              onRoomStyle={(room) => setSheet({ type: 'style', room })}
              onLocked={() => goShop('rooms')}
            />
            {decorate ? <p class="rw-hint">Tap a spot to add or change things. Tap 🎨 for walls and floor.</p> : null}
          </div>
          <div class="rw-house-tools">
            <button class={`rw-tool wide ${decorate ? 'on' : ''}`} onClick={() => setDecorate(!decorate)} aria-pressed={decorate}>
              {decorate ? '✅ Done' : '🛠️ Decorate'}
            </button>
            <span class="rw-spacer" />
            <button class="rw-tool" onClick={() => houseRef.current?.zoom(1.25)} aria-label="Zoom in">
              ➕
            </button>
            <button class="rw-tool" onClick={() => houseRef.current?.zoom(0.8)} aria-label="Zoom out">
              ➖
            </button>
            <button class="rw-tool" onClick={() => houseRef.current?.center()} aria-label="Find my avatar">
              🎯
            </button>
          </div>
        </div>
      ) : tab === 'wardrobe' ? (
        <Wardrobe home={home} onWear={(look: AvatarLook) => editHome((h) => ({ ...h, look }))} onShop={() => goShop('clothes')} />
      ) : (
        <Shop
          home={home}
          stars={profile.stars}
          cat={cat}
          onCat={setCat}
          onBuy={doBuy}
          onWish={(id) => editHome((h) => setWish(h, id))}
          onPet={(id) => editHome((h) => setPet(h, id))}
          onPetWear={(id) => editHome((h) => setPetWear(h, id))}
        />
      )}

      {sheet?.type === 'slot' ? (
        <SlotSheet
          home={home}
          room={sheet.room}
          slot={sheet.slot}
          onPick={(id) => {
            editHome((h) => placeItem(h, sheet.room, sheet.slot, id));
            setSheet(null);
          }}
          onShop={() => {
            setSheet(null);
            goShop('furniture');
          }}
          onClose={() => setSheet(null)}
        />
      ) : null}
      {sheet?.type === 'style' ? (
        <StyleSheet
          home={home}
          room={sheet.room}
          onPick={(id) => editHome((h) => setSurface(h, sheet.room, id))}
          onShop={() => {
            setSheet(null);
            goShop('decor');
          }}
          onClose={() => setSheet(null)}
        />
      ) : null}
      {toast ? (
        <div class="rw-toast" role="status">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

function SheetFrame({ title, onClose, children }: { title: string; onClose: () => void; children: ComponentChildren }) {
  return (
    <div class="rw-modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div class="rw-sheet">
        <div class="rw-sheet-head">
          <strong>{title}</strong>
          <button class="icon-btn" onClick={onClose} aria-label="Close">
            ✖️
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SlotSheet({
  home,
  room,
  slot,
  onPick,
  onShop,
  onClose,
}: {
  home: HomeState;
  room: RoomId;
  slot: number;
  onPick: (id: string | null) => void;
  onShop: () => void;
  onClose: () => void;
}) {
  const def = ROOMS[room].slots[slot];
  const current = home.rooms[room]?.slots[slot] ?? null;
  const options = ITEMS.filter(
    (i) => i.kind === 'furniture' && i.id !== current && i.place === def.place && fitsRoom(i, room) && isOwned(home, i.id),
  );
  const cur = getItem(current);
  return (
    <SheetFrame title={`${ROOMS[room].name}: ${def.place === 'wall' ? 'wall spot' : 'floor spot'}`} onClose={onClose}>
      {cur ? (
        <button class="big-btn rw-putaway" onClick={() => onPick(null)}>
          📦 Put away {cur.name}
        </button>
      ) : null}
      {options.length ? (
        <div class="rw-grid small">
          {options.map((it) => {
            const at = findPlaced(home, it.id);
            return (
              <button class="rw-card pick" onClick={() => onPick(it.id)} aria-label={`Put ${it.name} here`}>
                <div class="rw-card-pic">
                  <ItemPicture item={it} home={home} />
                </div>
                <strong>{it.name}</strong>
                <small class="muted">{at ? `Move from ${ROOMS[at.room].name}` : '📦 In storage'}</small>
              </button>
            );
          })}
        </div>
      ) : (
        <p class="note">Nothing else fits this spot yet.</p>
      )}
      <button class="big-btn rw-more" onClick={onShop}>
        🛍️ Shop for {ROOMS[room].name.toLowerCase()} things
      </button>
    </SheetFrame>
  );
}

function StyleSheet({
  home,
  room,
  onPick,
  onShop,
  onClose,
}: {
  home: HomeState;
  room: RoomId;
  onPick: (id: string) => void;
  onShop: () => void;
  onClose: () => void;
}) {
  const rs = home.rooms[room];
  if (!rs) return null;
  const row = (kind: 'wallpaper' | 'floor', current: string) => (
    <div class="rw-swatches">
      {ITEMS.filter((i) => i.kind === kind && isOwned(home, i.id)).map((i) => (
        <button class={`rw-swatch-btn ${i.id === current ? 'on' : ''}`} aria-pressed={i.id === current} aria-label={i.name} onClick={() => onPick(i.id)}>
          <ItemPicture item={i} home={home} />
          <small>{i.name}</small>
        </button>
      ))}
    </div>
  );
  return (
    <SheetFrame title={`${ROOMS[room].name}: walls & floor`} onClose={onClose}>
      <strong>Walls</strong>
      {row('wallpaper', rs.wall)}
      <strong>Floor</strong>
      {row('floor', rs.floor)}
      <button class="big-btn rw-more" onClick={onShop}>
        🛍️ More in the shop
      </button>
    </SheetFrame>
  );
}
