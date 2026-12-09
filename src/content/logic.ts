export interface Category {
  label: string;
  items: string[];
}

/** Odd-one-out category sets. Sets within a level never share items. */
export const ODD_ONE_OUT_LEVELS: Category[][] = [
  [
    { label: 'red', items: ['🍎', '🍓', '❤️', '🚒', '🌹'] },
    { label: 'yellow', items: ['🍌', '⭐', '🌻', '🐤', '🧀'] },
    { label: 'green', items: ['🐸', '🥦', '🍀', '🌲', '🥒'] },
    { label: 'blue', items: ['💙', '🐳', '🔵', '💎', '🧢'] },
  ],
  [
    { label: 'animals', items: ['🐶', '🐱', '🐮', '🐷', '🐴', '🐑'] },
    { label: 'foods', items: ['🍕', '🍪', '🥕', '🍞', '🍇', '🧀'] },
    { label: 'things that go', items: ['🚗', '🚌', '🚲', '🚂', '✈️', '🚀'] },
    { label: 'clothes', items: ['👕', '👖', '🧦', '👗', '👟', '🧤'] },
  ],
  [
    { label: 'things that fly', items: ['🐦', '🦋', '✈️', '🚁', '🦅', '🎈'] },
    { label: 'things in water', items: ['🐟', '🐙', '🐳', '🦀', '🐬', '🚤'] },
    { label: 'hot things', items: ['☀️', '🔥', '🌶️', '🌋', '☕'] },
    { label: 'cold things', items: ['❄️', '⛄', '🧊', '🍦', '🥶'] },
  ],
  [
    { label: 'mammals', items: ['🐶', '🐮', '🐘', '🦁', '🐵', '🐭', '🐻'] },
    { label: 'birds', items: ['🐦', '🦅', '🦆', '🐧', '🦉', '🦜', '🐔'] },
    { label: 'insects', items: ['🐝', '🐜', '🦋', '🐞', '🦗'] },
    { label: 'reptiles', items: ['🐍', '🐢', '🦎', '🐊'] },
    { label: 'fish', items: ['🐟', '🐠', '🦈', '🐡'] },
  ],
];

export const PATTERN_SETS = [
  ['🔴', '🔵', '🟡', '🟢', '🟣'],
  ['🐶', '🐱', '🐸', '🐵', '🐰'],
  ['⭐', '❤️', '🔷', '🌙', '🍀'],
  ['🍎', '🍌', '🍇', '🍊', '🍓'],
];
