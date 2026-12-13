/** Reward state for a child: avatar look, owned items, house layout and pet. Lives in Profile.home. */

export const HOME_VERSION = 1;

export type WearSlot =
  | 'skin'
  | 'eyes'
  | 'mouth'
  | 'hair'
  | 'hairColor'
  | 'top'
  | 'bottom'
  | 'shoes'
  | 'hat'
  | 'glasses'
  | 'neck'
  | 'back';

/** Slots that can be empty (accessories). */
export const OPTIONAL_SLOTS = ['hat', 'glasses', 'neck', 'back'] as const;
export type OptionalSlot = (typeof OPTIONAL_SLOTS)[number];

/** Item id worn in each slot (null = nothing, only for accessory slots). */
export type AvatarLook = { [K in WearSlot]: K extends OptionalSlot ? string | null : string };

export type RoomId =
  | 'bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'living'
  | 'game'
  | 'art'
  | 'music'
  | 'library'
  | 'petcorner'
  | 'garden';

export type ExpansionId = 'wide' | 'upstairs' | 'backyard';

export interface RoomState {
  /** Wallpaper item id. */
  wall: string;
  /** Floor item id. */
  floor: string;
  /** Furniture item id per slot (see ROOMS[id].slots), null = empty. */
  slots: (string | null)[];
}

export interface HomeState {
  version: typeof HOME_VERSION;
  look: AvatarLook;
  /** Bought item ids (free items are always owned and not listed). */
  owned: string[];
  /** Unlocked rooms and what is in them. */
  rooms: Partial<Record<RoomId, RoomState>>;
  expansions: ExpansionId[];
  /** Pet item id living in the house. */
  pet: string | null;
  /** Pet accessory being worn. */
  petWear: string | null;
  /** Wishlist goal (item id). */
  wish: string | null;
  /** Day key of the last finished round (for the first-round-of-the-day bonus). */
  lastRoundDay: string;
  /** Lifetime stars earned (informational). */
  earned: number;
}
