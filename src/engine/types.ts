export type Grade = 0 | 1 | 2 | 3;
export type SubjectId = 'reading' | 'math' | 'spelling' | 'logic' | 'science';

export type Visual =
  | { type: 'big'; text: string; caption?: string }
  | { type: 'dots'; count: number }
  | { type: 'tenframes'; count: number }
  | { type: 'addframe'; a: number; b: number; op: '+' | '-' }
  | { type: 'array'; rows: number; cols: number }
  | { type: 'numberline'; min: number; max: number; step: number; labels: number[]; mark: number }
  | { type: 'row'; items: string[] }
  | { type: 'word'; parts: string[]; emoji?: string }
  | { type: 'flash'; word: string }
  | { type: 'equation'; text: string };

export interface Prompt {
  text: string;
  visual?: Visual;
  /** Text spoken by the optional phonics sound button. */
  speak?: string;
}

export interface Choice {
  id: string;
  label: string;
  small?: string;
}

export interface Explain {
  text: string;
  visual?: Visual;
}

export interface ChoiceQuestion {
  kind: 'choice';
  key: string;
  prompt: Prompt;
  choices: Choice[];
  answer: string;
  explain: Explain;
}

export interface SequenceQuestion {
  kind: 'sequence';
  key: string;
  prompt: Prompt;
  tiles: Choice[];
  /** Labels in correct order. */
  answer: string[];
  explain: Explain;
}

export type Question = ChoiceQuestion | SequenceQuestion;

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
  generate(level: number, rng: Rng): Question;
}

export interface GameProgress {
  level: number;
  recent: boolean[];
  sinceChange: number;
  answered: number;
  correct: number;
  lastPlayed: number;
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
}

export interface SaveData {
  version: 1;
  profiles: Profile[];
  lastProfileId?: string;
}
