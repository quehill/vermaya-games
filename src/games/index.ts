import type { Game, SubjectId } from '../engine/types';
import { letterMatch, wordBuilder } from './reading';
import { mathFacts, numberLine, quickCount } from './math';
import { missingLetter, sightWordSnap } from './spelling';
import { oddOneOut, patternTrain } from './logic';
import { lifeCycles, natureExplorer } from './science';

export const GAMES: Game[] = [
  letterMatch,
  wordBuilder,
  quickCount,
  numberLine,
  mathFacts,
  sightWordSnap,
  missingLetter,
  patternTrain,
  oddOneOut,
  natureExplorer,
  lifeCycles,
];

export const GAMES_BY_ID: Record<string, Game> = Object.fromEntries(GAMES.map((g) => [g.id, g]));

export const SUBJECTS: { id: SubjectId; name: string; icon: string; color: string }[] = [
  { id: 'reading', name: 'Reading', icon: '📖', color: '#ff8a5b' },
  { id: 'math', name: 'Math', icon: '🔢', color: '#4f7cff' },
  { id: 'spelling', name: 'Spelling', icon: '✏️', color: '#b56bff' },
  { id: 'logic', name: 'Logic', icon: '🧩', color: '#21b07a' },
  { id: 'science', name: 'Science', icon: '🌱', color: '#f2b705' },
];
