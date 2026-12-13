import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { AvatarView } from './Avatar';
import { wearFor, type WearItem } from './catalog';
import { isOwned } from './home';
import { OPTIONAL_SLOTS, type AvatarLook, type HomeState, type WearSlot } from './types';

export const SLOT_LABELS: Record<WearSlot, string> = {
  skin: 'Skin',
  eyes: 'Eyes',
  mouth: 'Mouth',
  hair: 'Hair',
  hairColor: 'Hair color',
  top: 'Top',
  bottom: 'Bottom',
  shoes: 'Shoes',
  hat: 'Hat',
  glasses: 'Glasses',
  neck: 'Neck',
  back: 'Back',
};

export const ALL_SLOTS: WearSlot[] = ['skin', 'hair', 'hairColor', 'eyes', 'mouth', 'top', 'bottom', 'shoes', 'hat', 'glasses', 'neck', 'back'];
const HEAD_SLOTS: WearSlot[] = ['hair', 'eyes', 'mouth', 'hat', 'glasses'];

/** Picks a look from owned items, slot by slot, with a live preview. */
export function LookEditor({
  home,
  look,
  onChange,
  slots = ALL_SLOTS,
  previewSize = 170,
  footer,
}: {
  home: HomeState;
  look: AvatarLook;
  onChange: (look: AvatarLook) => void;
  slots?: WearSlot[];
  previewSize?: number;
  footer?: ComponentChildren;
}) {
  const [slot, setSlot] = useState<WearSlot>(slots[0]);
  const items = wearFor(slot).filter((i) => isOwned(home, i.id));
  const optional = (OPTIONAL_SLOTS as readonly string[]).includes(slot);
  const set = (id: string | null) => onChange({ ...look, [slot]: id });
  return (
    <div class="rw-look">
      <div class="rw-look-preview">
        <AvatarView look={look} size={previewSize} pose="idle" label="Your avatar" />
      </div>
      <div class="rw-chips" role="tablist" aria-label="Part to change">
        {slots.map((s) => (
          <button role="tab" class={s === slot ? 'on' : ''} aria-selected={s === slot} onClick={() => setSlot(s)}>
            {SLOT_LABELS[s]}
          </button>
        ))}
      </div>
      <div class="rw-pick-grid" role="listbox" aria-label={SLOT_LABELS[slot]}>
        {optional ? (
          <button class={`rw-pick ${look[slot] === null ? 'on' : ''}`} aria-selected={look[slot] === null} onClick={() => set(null)} role="option">
            <span class="rw-none">✖️</span>
            <small>None</small>
          </button>
        ) : null}
        {items.map((it) => (
          <button class={`rw-pick ${look[slot] === it.id ? 'on' : ''}`} aria-selected={look[slot] === it.id} onClick={() => set(it.id)} role="option" aria-label={it.name}>
            <WearPreview item={it} look={look} />
            <small>{it.name}</small>
          </button>
        ))}
      </div>
      {footer}
    </div>
  );
}

/** Small picture of a wearable: a colour swatch, or the avatar wearing it. */
export function WearPreview({ item, look, size = 74 }: { item: WearItem; look: AvatarLook; size?: number }) {
  if (item.slot === 'skin' || item.slot === 'hairColor') {
    const bg =
      item.style === 'rainbow' ? 'linear-gradient(90deg,#ff6b6b,#ffa94d,#ffd43b,#69db7c,#4dabf7,#9775fa)' : item.color;
    return <span class="rw-swatch round" style={{ background: bg }} />;
  }
  const head = HEAD_SLOTS.includes(item.slot);
  return (
    <span class={`rw-wear-prev ${head ? 'head' : ''}`}>
      <AvatarView look={{ ...look, [item.slot]: item.id }} size={head ? size * 1.9 : size} />
    </span>
  );
}

export function Wardrobe({ home, onWear, onShop }: { home: HomeState; onWear: (look: AvatarLook) => void; onShop: () => void }) {
  return (
    <div class="rw-panel">
      <LookEditor
        home={home}
        look={home.look}
        onChange={onWear}
        footer={
          <button class="big-btn rw-more" onClick={onShop}>
            🛍️ More in the shop
          </button>
        }
      />
    </div>
  );
}
