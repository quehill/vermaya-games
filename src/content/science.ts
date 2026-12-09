export interface Habitat {
  id: string;
  name: string;
  emoji: string;
  animals: string[];
}

export const HABITATS: Habitat[] = [
  { id: 'ocean', name: 'Ocean', emoji: '🌊', animals: ['🐳', '🐙', '🦈', '🐠', '🐬', '🦀'] },
  { id: 'desert', name: 'Desert', emoji: '🏜️', animals: ['🐪', '🦂', '🦎', '🐫'] },
  { id: 'forest', name: 'Forest', emoji: '🌲', animals: ['🦉', '🦌', '🐿️', '🦔', '🦊', '🐻'] },
  { id: 'jungle', name: 'Jungle', emoji: '🌴', animals: ['🐒', '🦜', '🐅', '🦍', '🦥'] },
  { id: 'farm', name: 'Farm', emoji: '🚜', animals: ['🐄', '🐖', '🐑', '🐔', '🐴', '🐐'] },
  { id: 'polar', name: 'Icy Land', emoji: '🧊', animals: ['🐧', '🦭', '🐻‍❄️'] },
];

export const DIETS = [
  { id: 'plants', name: 'Plants', emoji: '🌿', animals: ['🐄', '🐑', '🐴', '🐘', '🦒', '🐰', '🦓', '🐐'] },
  { id: 'meat', name: 'Meat', emoji: '🍖', animals: ['🦁', '🐅', '🦈', '🦉', '🐺', '🐊', '🦅'] },
  { id: 'both', name: 'Both', emoji: '🌿🍖', animals: ['🐻', '🐖', '🐔', '🐒', '🦝', '🐭'] },
];

export const LIVING = {
  living: ['🌳', '🐶', '🐟', '🌻', '🍄', '🐝', '🧒', '🌵', '🐦'],
  nonliving: ['🪨', '⚽', '🚗', '☁️', '💧', '🔥', '🧱', '✏️', '🧸'],
};

export interface LifeCycle {
  name: string;
  stages: { emoji: string; name: string }[];
  /** Indexes of stages used for the simpler 3-step level. */
  short: number[];
}

export const LIFE_CYCLES: LifeCycle[] = [
  {
    name: 'chicken',
    stages: [
      { emoji: '🥚', name: 'egg' },
      { emoji: '🐣', name: 'hatching' },
      { emoji: '🐤', name: 'chick' },
      { emoji: '🐔', name: 'hen' },
    ],
    short: [0, 2, 3],
  },
  {
    name: 'sunflower',
    stages: [
      { emoji: '🌰', name: 'seed' },
      { emoji: '🌱', name: 'sprout' },
      { emoji: '🌿', name: 'plant' },
      { emoji: '🌻', name: 'flower' },
    ],
    short: [0, 1, 3],
  },
  {
    name: 'person',
    stages: [
      { emoji: '👶', name: 'baby' },
      { emoji: '🧒', name: 'child' },
      { emoji: '🧑', name: 'adult' },
      { emoji: '🧓', name: 'older adult' },
    ],
    short: [0, 1, 2],
  },
  {
    name: 'apple tree',
    stages: [
      { emoji: '🌱', name: 'sprout' },
      { emoji: '🌳', name: 'tree' },
      { emoji: '🌸', name: 'blossom' },
      { emoji: '🍎', name: 'apple' },
    ],
    short: [1, 2, 3],
  },
];
