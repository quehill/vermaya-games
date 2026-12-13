import type { HomeState } from '../rewards/types';

export type Grade = 0 | 1 | 2 | 3;
export type SubjectId = 'reading' | 'listening' | 'math' | 'spelling' | 'logic' | 'science';

export type Visual =
  | { type: 'big'; text: string; caption?: string }
  /** 1–6 as a die face; 7–10 as two dice side by side (5 + the rest, unless `split` is given). */
  | { type: 'dots'; count: number; split?: [number, number] }
  | { type: 'tenframes'; count: number }
  | { type: 'addframe'; a: number; b: number; op: '+' | '-' }
  | { type: 'array'; rows: number; cols: number }
  | NumberLineVisual
  | { type: 'row'; items: string[] }
  | { type: 'word'; parts: string[]; emoji?: string }
  | { type: 'flash'; word: string }
  | { type: 'equation'; text: string }
  | { type: 'objects'; emoji: string; count: number; tappable?: boolean }
  | { type: 'groups'; groups: { emoji: string; count: number }[] }
  | { type: 'blocks'; hundreds: number; tens: number; ones: number }
  | { type: 'bond'; whole: number | '?'; parts: [number | '?', number | '?'] }
  | { type: 'shape'; shape: ShapeName; shaded?: Shaded }
  | { type: 'clock'; hour: number; minute: number }
  /** `plain` draws realistic coins with no printed value or name, so they are recognised by look. */
  | { type: 'coins'; coins: CoinName[]; show?: 'value' | 'name' | 'plain' }
  | { type: 'tokens'; count: number; emoji?: string }
  | { type: 'story'; lines: string[]; emoji?: string }
  | SceneVisual;

export interface NumberLineVisual {
  type: 'numberline';
  min: number;
  max: number;
  /** Distance between ticks. */
  step: number;
  /** Smaller ticks between the main ones (e.g. 5 when step is 10). */
  minorStep?: number;
  /** Numbers written under the line (an empty list makes a blank number line). */
  labels: number[];
  /** Empty boxes under the line where a number is hidden. */
  blanks?: number[];
  /** Red arrow. */
  mark?: number;
  /** Extra red arrows. */
  marks?: number[];
  /** Dots on the line (e.g. where jumps start and land). */
  points?: number[];
  /** Hops drawn as arcs above the line, labelled like "+2" or "−10". */
  jumps?: { from: number; to: number; label?: string }[];
  /** Fewer, bigger labels for use inside a picture choice. */
  compact?: boolean;
}

/** How a shape is cut into parts. Every cut can be drawn with equal or (when `unequal`) not-equal parts. */
export type Cut =
  /** circle */
  | 'wedges'
  /** rectangle, square: side-by-side strips; circle: parallel cuts */
  | 'strips'
  /** rectangle, square: rows and columns (4 = 2×2, 6 = 3×2, 8 = 4×2, 9 = 3×3) */
  | 'grid'
  /** square: corner to corner (2 or 4 triangles) */
  | 'diagonals'
  /** triangle: 2 halves (apex to base), 3 parts (from the middle), 4 small triangles */
  | 'tri'
  /** hexagon: 2 trapezoids, 3 rhombi or 6 triangles */
  | 'hex';

export interface Shaded {
  parts: number;
  filled: number;
  /** Defaults to wedges for circles and strips otherwise. */
  cut?: Cut;
  /** Parts are not all the same size. */
  unequal?: boolean;
}

export interface SceneItem {
  /** Emoji or :art: token. */
  e: string;
  /** Centre, as a percent of the scene's width and height. */
  x: number;
  y: number;
  /** Size as a percent of the scene width (default 22). */
  size?: number;
  /** Higher draws in front (default 1). */
  z?: number;
  /** Mirror left-right. */
  flip?: boolean;
  /** Hide the lower part (0–1), e.g. 0.5 when something sits inside a box. */
  clipBottom?: number;
}

/** A small picture made of positioned items, for position words (on, under, behind…). */
export interface SceneVisual {
  type: 'scene';
  items: SceneItem[];
  /** Draw a floor line near the bottom. */
  ground?: boolean;
  /** Words for screen readers, e.g. "cat under the chair". */
  alt?: string;
}

export type ShapeName =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'rectangle'
  | 'oval'
  | 'pentagon'
  | 'hexagon'
  | 'rhombus'
  | 'trapezoid'
  | 'octagon';

export type CoinName = 'penny' | 'nickel' | 'dime' | 'quarter';

export interface Prompt {
  /** Instruction shown on screen. */
  text: string;
  /** Spoken instruction, when the screen text has symbols or should be said differently. */
  say?: string;
  visual?: Visual;
  /** Target word for the optional phonics sound button (a hint, so parents can turn it off). */
  speak?: string;
  /** Audio the question depends on (listening tasks). Always played and replayable. */
  listen?: string;
}

export interface Choice {
  id: string;
  label: string;
  small?: string;
  /** Picture drawn instead of the label (label still identifies the choice). */
  visual?: Visual;
  /** Word read aloud by the choice's own speaker button. */
  say?: string;
}

export interface Explain {
  text: string;
  /** Spoken explanation, e.g. naming sounds with example words instead of letters. */
  say?: string;
  visual?: Visual;
}

interface BaseQuestion {
  key: string;
  /** Question template; rounds avoid the same format twice in a row for a game. */
  format?: string;
  prompt: Prompt;
  explain: Explain;
}

export type ChoiceLayout =
  /** Two columns (default). */
  | 'grid'
  /** One column, left-aligned: for sentence answers and wide pictures. Chosen automatically for long labels. */
  | 'list'
  /** One inline row of small buttons, e.g. the items of a pattern. */
  | 'row';

export interface ChoiceQuestion extends BaseQuestion {
  kind: 'choice';
  choices: Choice[];
  answer: string;
  layout?: ChoiceLayout;
}

export interface SequenceQuestion extends BaseQuestion {
  kind: 'sequence';
  tiles: Choice[];
  /** Labels in correct order. */
  answer: string[];
}

/** Put each item into a bin (sorting, or matching pairs when every bin holds one). */
export interface SortQuestion extends BaseQuestion {
  kind: 'sort';
  bins: Choice[];
  items: Choice[];
  /** item id -> bin id */
  answer: Record<string, string>;
}

/** Build a total by tapping unit buttons (tens & ones, coins, ten-frame counters). */
export interface BuildQuestion extends BaseQuestion {
  kind: 'build';
  units: { value: number; label: string }[];
  show: 'blocks' | 'coins' | 'frame' | 'tokens';
  answer: number;
  /** Optional upper bound for the running total. */
  max?: number;
}

/**
 * Change a word by swapping letters: tap a letter in the bank, then the spot it goes in (or the other way round).
 * Used for word chains (cat → cot): the child hears the new word and makes it.
 */
export interface SwapQuestion extends BaseQuestion {
  kind: 'swap';
  /** The starting word, one tile per letter (or grapheme). */
  parts: string[];
  /** Letters that can be put into the word. */
  bank: string[];
  /** The word to make, one tile per spot. */
  answer: string[];
}

export type Question = ChoiceQuestion | SequenceQuestion | SortQuestion | BuildQuestion | SwapQuestion;

export interface Level {
  grade: Grade;
  name: string;
}

export interface Rng {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(arr: readonly T[]): T;
  shuffle<T>(arr: readonly T[]): T[];
  sample<T>(arr: readonly T[], n: number): T[];
}

export interface Game {
  id: string;
  subject: SubjectId;
  title: string;
  icon: string;
  levels: Level[];
  /** Phonics games may show the optional sound button. */
  phonics?: boolean;
  /** Listening games need speech; they are hidden on devices without it. */
  needsAudio?: boolean;
  generate(level: number, rng: Rng): Question;
}

export interface GameProgress {
  level: number;
  recent: boolean[];
  sinceChange: number;
  answered: number;
  correct: number;
  lastPlayed: number;
  /** Recently seen question keys, so new rounds favour unseen questions. */
  seen?: string[];
}

export interface ReviewItem {
  gameId: string;
  key: string;
  box: number;
  due: number;
  question: Question;
}

export interface ProfileSettings {
  phonicsAudio: boolean;
  /** Read every instruction aloud (for children still learning to read). */
  readAloud: boolean;
  /** Minutes per day; 0 = no limit. */
  dailyLimitMin: number;
}

export interface SessionRecord {
  at: number;
  mode: string;
  answered: number;
  firstTry: number;
}

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  grade: Grade;
  createdAt: number;
  stars: number;
  games: Record<string, GameProgress>;
  reviews: Record<string, ReviewItem>;
  settings: ProfileSettings;
  usage: { day: string; seconds: number };
  sessions: SessionRecord[];
  /** Avatar, house, pet and owned reward items (see src/rewards). */
  home: HomeState;
  /** Last time this profile changed (ms), used when merging backups from another device. */
  updatedAt: number;
}

export interface SaveData {
  version: 1;
  profiles: Profile[];
  lastProfileId?: string;
  /** When this data was last written (ms). */
  savedAt?: number;
  /** When a grown-up last exported a backup (ms). */
  lastBackupAt?: number;
}
