import type { Game, SubjectId } from '../engine/types';
import { canSpeak } from '../engine/speech';
import { letterMatch, wordBuilder } from './reading';
import { readAndMatch } from './stories';
import { wordParts } from './wordParts';
import { listenFind, rhymeTime, soundDetective } from './listening';
import { mathFacts, numberLine, quickCount } from './math';
import { compareNumbers, tensAndOnes } from './numbers';
import { shapesGame } from './shapes';
import { clockGame, coinsGame } from './measure';
import { missingLetter, sightWordSnap } from './spelling';
import { oddOneOut, patternTrain } from './logic';
import { lifeCycles, natureExplorer } from './science';
import { ourWorld } from './world';

export const GAMES: Game[] = [
  letterMatch,
  wordBuilder,
  readAndMatch,
  wordParts,
  rhymeTime,
  soundDetective,
  listenFind,
  quickCount,
  compareNumbers,
  numberLine,
  mathFacts,
  tensAndOnes,
  shapesGame,
  clockGame,
  coinsGame,
  sightWordSnap,
  missingLetter,
  patternTrain,
  oddOneOut,
  natureExplorer,
  lifeCycles,
  ourWorld,
];

export const GAMES_BY_ID: Record<string, Game> = Object.fromEntries(GAMES.map((g) => [g.id, g]));

/** Games playable on this device (listening games need speech synthesis). */
export function availableGames(): Game[] {
  return GAMES.filter((g) => !g.needsAudio || canSpeak());
}

export const SUBJECTS: { id: SubjectId; name: string; icon: string; color: string }[] = [
  { id: 'reading', name: 'Reading', icon: '📖', color: '#ff8a5b' },
  { id: 'listening', name: 'Listening', icon: '👂', color: '#e0567a' },
  { id: 'math', name: 'Math', icon: '🔢', color: '#4f7cff' },
  { id: 'spelling', name: 'Spelling', icon: '✏️', color: '#b56bff' },
  { id: 'logic', name: 'Logic', icon: '🧩', color: '#21b07a' },
  { id: 'science', name: 'Science', icon: '🌱', color: '#f2b705' },
];
