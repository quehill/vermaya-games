import type {
  BuildQuestion,
  Choice,
  ChoiceLayout,
  ChoiceQuestion,
  Explain,
  Prompt,
  Question,
  Rng,
  SortQuestion,
  SwapQuestion,
} from './types';

export type ChoiceInfo = string | { small?: string; visual?: Choice['visual']; say?: string };

/** Builds a multiple-choice question with shuffled, uniquely-identified choices. */
export function choiceQuestion(
  rng: Rng,
  key: string,
  prompt: Prompt,
  correct: string,
  distractors: string[],
  explain: Explain,
  info: Record<string, ChoiceInfo> = {},
): ChoiceQuestion {
  const labels = rng.shuffle(unique([correct, ...distractors.filter((d) => d !== correct)]));
  const choices: Choice[] = labels.map((label, i) => toChoice(`c${i}`, label, info[label]));
  const answer = choices.find((c) => c.label === correct)!.id;
  return { kind: 'choice', key, format: formatOf(key), prompt, choices, answer, explain };
}

function toChoice(id: string, label: string, info?: ChoiceInfo): Choice {
  const c: Choice = { id, label };
  if (typeof info === 'string') c.small = info;
  else if (info) {
    if (info.small) c.small = info.small;
    if (info.visual) c.visual = info.visual;
    if (info.say) c.say = info.say;
  }
  return c;
}

/** The format is the first two segments of a key, e.g. "mf:story" from "mf:story:3+4". */
export function formatOf(key: string): string {
  return key.split(':').slice(0, 2).join(':');
}

/**
 * Sorting question. `items` are [label, binLabel] pairs; bins are listed in display order.
 * When `oneEach` is set every bin holds exactly one item (matching pairs).
 */
export function sortQuestion(
  rng: Rng,
  key: string,
  prompt: Prompt,
  bins: { label: string; info?: ChoiceInfo }[],
  items: { label: string; bin: string; info?: ChoiceInfo }[],
  explain: Explain,
): SortQuestion {
  const binChoices = bins.map((b, i) => toChoice(`b${i}`, b.label, b.info));
  const itemChoices = rng.shuffle(items).map((it, i) => ({ choice: toChoice(`i${i}`, it.label, it.info), bin: it.bin }));
  const answer: Record<string, string> = {};
  for (const { choice, bin } of itemChoices) answer[choice.id] = binChoices.find((b) => b.label === bin)!.id;
  return {
    kind: 'sort',
    key,
    format: formatOf(key),
    prompt,
    bins: binChoices,
    items: itemChoices.map((x) => x.choice),
    answer,
    explain,
  };
}

export function buildQuestion(
  key: string,
  prompt: Prompt,
  show: BuildQuestion['show'],
  units: BuildQuestion['units'],
  answer: number,
  explain: Explain,
  max?: number,
): BuildQuestion {
  const q: BuildQuestion = { kind: 'build', key, format: formatOf(key), prompt, show, units, answer, explain };
  if (max !== undefined) q.max = max;
  return q;
}

/** Picks one of several question formats, weighted. */
export function pickFormat<T>(rng: Rng, options: [weight: number, make: () => T][]): T {
  const total = options.reduce((s, [w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [w, make] of options) {
    r -= w;
    if (r < 0) return make();
  }
  return options[options.length - 1][1]();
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
  switch (q.kind) {
    case 'choice':
      // A row of choices is the pattern itself, so its order is part of the question.
      return q.layout === 'row' ? q : { ...q, choices: rng.shuffle(q.choices) };
    case 'sequence':
      return { ...q, tiles: rng.shuffle(q.tiles) };
    case 'sort':
      return { ...q, items: rng.shuffle(q.items) };
    case 'swap':
      return { ...q, bank: rng.shuffle(q.bank) };
    case 'build':
      return q;
  }
}

/** Number of characters a label takes on screen (an emoji or :art: token counts as one). */
export function visibleLength(text: string): number {
  return [...text.replace(/:[a-z][a-z-]*:/g, '#')].filter((c) => c !== '\ufe0f').length;
}

/** Layout for a choice question: as set, or one column when the labels are long sentences. */
export function choiceLayout(q: ChoiceQuestion): ChoiceLayout {
  if (q.layout) return q.layout;
  return q.choices.some((c) => !c.visual && visibleLength(c.label) > 14) ? 'list' : 'grid';
}

/**
 * Word-change question: start from `from`, make `to` using a bank of the needed letters plus `extras`.
 * Words are given as tile lists (letters or graphemes) of the same length.
 */
export function swapQuestion(rng: Rng, key: string, prompt: Prompt, from: string[], to: string[], extras: string[], explain: Explain): SwapQuestion {
  const needed = to.filter((t, i) => t !== from[i]);
  const bank = rng.shuffle(unique([...needed, ...extras.filter((e) => !needed.includes(e))]));
  return { kind: 'swap', key, format: formatOf(key), prompt, parts: from, bank, answer: to, explain };
}

export function isCorrectSwap(q: Question, parts: string[]): boolean {
  return q.kind === 'swap' && parts.length === q.answer.length && parts.every((p, i) => p === q.answer[i]);
}

export function isCorrectChoice(q: Question, choiceId: string): boolean {
  return q.kind === 'choice' && q.answer === choiceId;
}

export function isCorrectSequence(q: Question, tileIds: string[]): boolean {
  if (q.kind !== 'sequence') return false;
  const labels = tileIds.map((id) => q.tiles.find((t) => t.id === id)?.label);
  return labels.length === q.answer.length && labels.every((l, i) => l === q.answer[i]);
}

/** Compares by bin label so two bins with the same label are interchangeable. */
export function isCorrectSort(q: Question, placed: Record<string, string>): boolean {
  if (q.kind !== 'sort') return false;
  const label = (id: string | undefined) => q.bins.find((b) => b.id === id)?.label;
  return q.items.every((it) => placed[it.id] !== undefined && label(placed[it.id]) === label(q.answer[it.id]));
}

export function isCorrectBuild(q: Question, total: number): boolean {
  return q.kind === 'build' && q.answer === total;
}
