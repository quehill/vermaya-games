export interface Category {
  label: string;
  /** Picture standing for the whole group (never one of its items). Text labels are used when missing. */
  icon?: string;
  items: string[];
}

/**
 * Odd-one-out category sets, one list per level. Sets within a level never share items,
 * and no item could honestly belong to another set of the same level.
 */
export const ODD_ONE_OUT_LEVELS: Category[][] = [
  [
    { label: 'red', icon: '🟥', items: ['🍎', '🍓', '❤️', '🚒', '🌹', '🍒'] },
    { label: 'yellow', icon: '🟨', items: ['🍌', '⭐', '🌻', '🐤', '🧀', '🌽'] },
    { label: 'green', icon: '🟩', items: ['🐸', '🥦', '🍀', '🌲', '🥒', '🥬'] },
    { label: 'blue', icon: '🟦', items: ['💙', '🐳', '🔵', '💎', '🧢', '🫐'] },
    { label: 'orange', icon: '🟧', items: ['🍊', '🥕', '🎃', '🏀', '🦊', '🧡'] },
    { label: 'purple', icon: '🟪', items: ['🍇', '🍆', '💜', '🔮', '🟣'] },
  ],
  [
    { label: 'animals', icon: '🐾', items: ['🐶', '🐱', '🐮', '🐷', '🐴', '🐑', '🐰'] },
    { label: 'foods', icon: '🍽️', items: ['🍕', '🍪', '🥕', '🍞', '🍇', '🧀', '🍌'] },
    { label: 'things that go', icon: '🚦', items: ['🚗', '🚌', '🚲', '🚂', '✈️', '🚀', '🚁'] },
    { label: 'clothes', icon: '👚', items: ['👕', '👖', '🧦', '👗', '👟', '🧤', '🧢'] },
    { label: 'toys', icon: '🧸', items: ['⚽', '🪁', '🎲', '🧩', '🪀', '🏀'] },
    { label: 'music makers', icon: '🎼', items: ['🎸', '🥁', '🎺', '🎻', '🎹', '🎷'] },
  ],
  [
    { label: 'things that fly', icon: '☁️', items: ['🐦', '🦋', '✈️', '🚁', '🦅', '🎈', '🐝'] },
    { label: 'things in water', icon: '💧', items: ['🐟', '🐙', '🐳', '🦀', '🐬', '🚤', '⛵'] },
    { label: 'hot things', icon: '🔥', items: ['☀️', '🌶️', '🌋', '☕', '🍲'] },
    { label: 'cold things', icon: '❄️', items: ['⛄', '🧊', '🍦', '🥶', '🏔️'] },
    { label: 'things to draw with', icon: '🎨', items: ['✏️', '🖍️', '🖌️', '🖊️', '🖋️'] },
    { label: 'things that tell time', icon: '🕒', items: ['⏰', '🕰️', '⌚', '⏳', '⏱️'] },
  ],
  [
    { label: 'mammals', items: ['🐶', '🐮', '🐘', '🦁', '🐵', '🐭', '🐻', '🐰', '🦒', '🐬', '🦇'] },
    { label: 'birds', items: ['🐦', '🦅', '🦆', '🐧', '🦉', '🦜', '🐔', '🦢', '🦩'] },
    { label: 'insects', items: ['🐝', '🐜', '🦋', '🐞', '🦗', '🪲'] },
    { label: 'reptiles', items: ['🐍', '🐢', '🦎', '🐊'] },
    { label: 'fish', items: ['🐟', '🐠', '🦈', '🐡'] },
  ],
];

/** Extra facts for surprising group members, used in explanations. */
export const CATEGORY_NOTES: Record<string, string> = {
  '🐬': 'A dolphin is a mammal: it breathes air and feeds its babies milk.',
  '🦇': 'A bat is a mammal: it has fur and feeds its babies milk.',
  '🐧': 'A penguin is a bird: it has feathers and lays eggs, even though it cannot fly.',
};

export const PATTERN_SETS = [
  ['🔴', '🔵', '🟡', '🟢', '🟣'],
  ['🐶', '🐱', '🐸', '🐵', '🐰'],
  ['⭐', '❤️', '🔷', '🌙', '🍀'],
  ['🍎', '🍌', '🍇', '🍊', '🍓'],
  ['🟥', '🟨', '🟩', '🟦', '🟪'],
  ['🚗', '🚌', '🚲', '🚂', '🚀'],
  ['☀️', '☁️', '🌈', '❄️', '⚡'],
  ['🌸', '🌻', '🌷', '🍄', '🌵'],
];

/** Pictures used for growing patterns. */
export const GROW_EMOJI = ['⭐', '🍎', '🟦', '🐞', '🌸', '🔴'];
