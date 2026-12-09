import type { Choice, ChoiceQuestion, Explain, Prompt, Question, Rng } from './types';

/** Builds a multiple-choice question with shuffled, uniquely-identified choices. */
export function choiceQuestion(
  rng: Rng,
  key: string,
  prompt: Prompt,
  correct: string,
  distractors: string[],
  explain: Explain,
  smallLabels: Record<string, string> = {},
): ChoiceQuestion {
  const labels = rng.shuffle(unique([correct, ...distractors.filter((d) => d !== correct)]));
  const choices: Choice[] = labels.map((label, i) => ({ id: `c${i}`, label, small: smallLabels[label] }));
  const answer = choices.find((c) => c.label === correct)!.id;
  return { kind: 'choice', key, prompt, choices, answer, explain };
}

export function unique<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

/** Picks `n` distinct numeric distractors near `answer`, within [min, max]. */
export function nearNumbers(
  rng: Rng,
  answer: number,
  n: number,
  spread: number[] = [1, 2, 3],
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
): string[] {
  const ok = (x: number) => x >= min && x <= max && x !== answer;
  const out = new Set<number>();
  for (const c of rng.shuffle(spread.flatMap((d) => [answer + d, answer - d]))) {
    if (out.size >= n) break;
    if (ok(c)) out.add(c);
  }
  const step = spread[0];
  for (let k = 1; out.size < n && k < 1000; k++) {
    for (const c of [answer + step * k, answer - step * k]) if (out.size < n && ok(c)) out.add(c);
  }
  return [...out].map(String);
}

/** Reshuffles choices/tiles so a reviewed question doesn't look identical. */
export function reshuffle(q: Question, rng: Rng): Question {
  return q.kind === 'choice' ? { ...q, choices: rng.shuffle(q.choices) } : { ...q, tiles: rng.shuffle(q.tiles) };
}

export function isCorrectChoice(q: Question, choiceId: string): boolean {
  return q.kind === 'choice' && q.answer === choiceId;
}

export function isCorrectSequence(q: Question, tileIds: string[]): boolean {
  if (q.kind !== 'sequence') return false;
  const labels = tileIds.map((id) => q.tiles.find((t) => t.id === id)?.label);
  return labels.length === q.answer.length && labels.every((l, i) => l === q.answer[i]);
}
