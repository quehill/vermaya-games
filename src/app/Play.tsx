import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { choiceLayout, isCorrectBuild, isCorrectChoice, isCorrectSequence, isCorrectSort, isCorrectSwap, visibleLength } from '../engine/question';
import { createRng } from '../engine/rng';
import { makeQuestion, newHistory, planRound, remember, type RoundMode } from '../engine/session';
import { canSpeak, speak as speakRaw, stopSpeaking } from '../engine/speech';
import { ENCOURAGE_WRONG, PRAISE_CORRECT, PRAISE_FIXED, pick } from '../engine/praise';
import type { BuildQuestion, Choice, ChoiceQuestion, CoinName, Profile, Question, SortQuestion, SwapQuestion } from '../engine/types';
import { GAMES_BY_ID, availableGames } from '../games';
import { Blocks, Coin, VisualView, describeVisual } from '../ui/Visual';
import { Pic } from '../ui/Pic';
import { sayArt } from '../ui/art';

/** Speaks text, reading :art: picture tokens as their names. */
const speak = (...texts: (string | undefined)[]) => speakRaw(...texts.map((t) => t && sayArt(t)));

export type Outcome = 'first' | 'fixed' | 'shown';

export interface RoundResult {
  mode: RoundMode;
  outcomes: Outcome[];
}

type Phase = 'flash' | 'answer' | 'correct' | 'wrong' | 'retry' | 'shown';

interface Props {
  profile: Profile;
  mode: RoundMode;
  onRecord: (gameId: string, q: Question, correct: boolean, fromReview: boolean) => void;
  onUsage: (seconds: number) => void;
  onFinish: (result: RoundResult) => void;
  onExit: (result: RoundResult) => void;
}

export function Play({ profile, mode, onRecord, onUsage, onFinish, onExit }: Props) {
  const rng = useMemo(() => createRng(), []);
  const slots = useMemo(() => planRound(profile, availableGames(), mode, rng, Date.now()), []);
  const history = useRef(newHistory(!canSpeak()));
  const outcomes = useRef<Outcome[]>([]);
  const shownAt = useRef(Date.now());

  const [idx, setIdx] = useState(0);
  const [question, setQuestion] = useState<Question>(() => make(0));
  const [phase, setPhase] = useState<Phase>(() => initialPhase(question));
  const [attempt, setAttempt] = useState(0);
  const [praise, setPraise] = useState('');

  function make(i: number): Question {
    const slot = slots[i];
    const q = makeQuestion(slot, profile, GAMES_BY_ID[slot.gameId], rng, history.current);
    remember(history.current, slot.gameId, q);
    return q;
  }

  function initialPhase(q: Question): Phase {
    return q.prompt.visual?.type === 'flash' ? 'flash' : 'answer';
  }

  const slot = slots[idx];
  const game = GAMES_BY_ID[slot.gameId];
  const { readAloud, phonicsAudio } = profile.settings;
  const audio = canSpeak();
  const hint = phonicsAudio && game.phonics ? question.prompt.speak : undefined;
  const promptText = phase === 'answer' && question.prompt.visual?.type === 'flash' ? 'Which word did you see?' : question.prompt.text;
  const showSound = audio && (readAloud || !!question.prompt.listen || !!hint);

  function sayPrompt() {
    speak(readAloud ? (promptText === question.prompt.text ? question.prompt.say ?? promptText : promptText) : undefined, question.prompt.listen, hint);
  }

  // Read the question aloud when it appears (and again when a flash card turns into the question).
  useEffect(() => {
    if (phase === 'answer' || phase === 'flash') {
      if (audio && (readAloud || question.prompt.listen)) sayPrompt();
    }
  }, [idx, phase === 'flash']);

  useEffect(() => stopSpeaking, []);

  function next() {
    onUsage(Math.min(120, (Date.now() - shownAt.current) / 1000));
    if (idx + 1 >= slots.length) {
      onFinish({ mode, outcomes: outcomes.current });
      return;
    }
    const q = make(idx + 1);
    setIdx(idx + 1);
    setQuestion(q);
    setPhase(initialPhase(q));
    setAttempt(0);
    shownAt.current = Date.now();
  }

  function answer(correct: boolean) {
    let text = '';
    if (phase === 'answer') {
      onRecord(slot.gameId, question, correct, !!slot.review);
      if (correct) {
        outcomes.current.push('first');
        text = pick(PRAISE_CORRECT);
        setPhase('correct');
      } else {
        text = pick(ENCOURAGE_WRONG);
        setPhase('wrong');
      }
    } else if (phase === 'retry') {
      if (correct) {
        outcomes.current.push('fixed');
        text = pick(PRAISE_FIXED);
        setPhase('correct');
      } else {
        outcomes.current.push('shown');
        text = 'Here is the answer. You will see this one again soon!';
        setPhase('shown');
      }
    }
    setPraise(text);
    if (audio && readAloud) speak(text, correct ? undefined : question.explain.say ?? question.explain.text);
  }

  useEffect(() => {
    if (phase !== 'correct') return;
    const t = setTimeout(next, 1400);
    return () => clearTimeout(t);
  }, [phase, idx]);

  const canAnswer = phase === 'answer' || phase === 'retry';
  const reveal = phase === 'correct' || phase === 'shown';
  const showExplain = phase === 'wrong' || phase === 'shown';
  const visual = question.prompt.visual;
  const inputKey = `${idx}-${attempt}`;

  return (
    <div class="screen play">
      <header class="play-top">
        <button class="icon-btn" aria-label="Stop playing" onClick={() => onExit({ mode, outcomes: outcomes.current })}>
          ✖
        </button>
        <div class="progress" aria-label={`Question ${idx + 1} of ${slots.length}`}>
          {slots.map((_, i) => (
            <span class={`pdot ${i < idx ? 'done' : i === idx ? 'now' : ''}`} />
          ))}
        </div>
        <span class="game-chip" title={game.title}>
          <Pic text={game.icon} />
        </span>
      </header>

      <main class="question">
        <div class="prompt-text">
          <span><Pic text={promptText} /></span>
          {showSound ? (
            <button class={`icon-btn sound ${question.prompt.listen ? 'listen' : ''}`} aria-label="Hear it" onClick={sayPrompt}>
              🔊
            </button>
          ) : null}
        </div>

        {visual && (visual.type !== 'flash' || phase === 'flash') ? <VisualView key={`v${idx}`} visual={visual} /> : null}

        {phase === 'flash' ? (
          <button class="big-btn primary" onClick={() => setPhase('answer')}>
            I read it! 👀
          </button>
        ) : question.kind === 'choice' ? (
          <Choices question={question} disabled={!canAnswer} reveal={reveal} onPick={(id) => answer(isCorrectChoice(question, id))} />
        ) : question.kind === 'sequence' ? (
          <Sequence key={inputKey} question={question} reveal={reveal} disabled={!canAnswer} onCheck={(ids) => answer(isCorrectSequence(question, ids))} />
        ) : question.kind === 'sort' ? (
          <Sort key={inputKey} question={question} reveal={reveal} disabled={!canAnswer} onCheck={(placed) => answer(isCorrectSort(question, placed))} />
        ) : question.kind === 'swap' ? (
          <Swap key={inputKey} question={question} reveal={reveal} disabled={!canAnswer} onCheck={(parts) => answer(isCorrectSwap(question, parts))} />
        ) : (
          <Build key={inputKey} question={question} reveal={reveal} disabled={!canAnswer} onCheck={(total) => answer(isCorrectBuild(question, total))} />
        )}
      </main>

      {phase === 'correct' ? (
        <div class="feedback good" role="status" onClick={next}>
          <div class="fb-icon">🌟</div>
          <div class="fb-text"><Pic text={praise} /></div>
        </div>
      ) : null}

      {showExplain ? (
        <div class="feedback explain" role="status">
          <div class="fb-text"><Pic text={praise} /></div>
          {question.explain.visual ? <VisualView visual={question.explain.visual} /> : null}
          <div class="fb-detail">
            <Pic text={question.explain.text} />
            {audio ? (
              <button class="icon-btn sound small" aria-label="Hear the explanation" onClick={() => speak(question.explain.say ?? question.explain.text)}>
                🔊
              </button>
            ) : null}
          </div>
          {phase === 'wrong' ? (
            <button
              class="big-btn primary"
              onClick={() => {
                stopSpeaking();
                setAttempt((a) => a + 1);
                setPhase('retry');
              }}
            >
              Try again 💪
            </button>
          ) : (
            <button class="big-btn primary" onClick={next}>
              Next ➜
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

function ChoiceLabel({ c }: { c: Choice }) {
  return (
    <>
      {c.visual ? <VisualView visual={c.visual} /> : <span class="choice-label"><Pic text={c.label} /></span>}
      {c.small ? <span class="choice-small"><Pic text={c.small} /></span> : null}
    </>
  );
}

function SayButton({ text }: { text?: string }) {
  if (!text || !canSpeak()) return null;
  return (
    <button class="say-btn" aria-label={`Hear ${text}`} onClick={() => speak(text)}>
      🔈
    </button>
  );
}

const PICTORIAL = /\p{Extended_Pictographic}|:[a-z][a-z-]*:/u;

/** Screen-reader name for a choice whose face is a picture rather than words. */
function choiceAria(c: Choice): string | undefined {
  if (c.visual) return c.say ?? c.small ?? describeVisual(c.visual);
  if (PICTORIAL.test(c.label)) return c.say ?? c.small ?? sayArt(c.label);
  return undefined;
}

function Choices({ question: q, disabled, reveal, onPick }: { question: ChoiceQuestion; disabled: boolean; reveal: boolean; onPick: (id: string) => void }) {
  const layout = choiceLayout(q);
  if (layout === 'row') {
    return (
      <div class="choices row" role="group">
        {q.choices.map((c, i) => (
          <button
            class={`choice-inline ${reveal && c.id === q.answer ? 'right' : ''}`}
            disabled={disabled}
            aria-label={`${i + 1}: ${choiceAria(c) ?? c.label}`}
            onClick={() => onPick(c.id)}
          >
            <Pic text={c.visual?.type === 'row' ? c.visual.items.join('') : c.label} />
          </button>
        ))}
      </div>
    );
  }
  return (
    <div class={`choices ${layout} n${q.choices.length} ${q.choices.some((c) => c.visual) ? 'pictures' : ''}`}>
      {q.choices.map((c) => (
        <ChoiceButton choice={c} disabled={disabled} right={reveal && c.id === q.answer} onPick={() => onPick(c.id)} />
      ))}
    </div>
  );
}

function ChoiceButton({ choice: c, disabled, right, onPick }: { choice: Choice; disabled: boolean; right: boolean; onPick: () => void }) {
  return (
    <div class="choice-wrap">
      <button class={`choice ${visibleLength(c.label) > 3 && !c.visual ? 'wordy' : ''} ${right ? 'right' : ''}`} disabled={disabled} aria-label={choiceAria(c)} onClick={onPick}>
        <ChoiceLabel c={c} />
      </button>
      <SayButton text={c.say} />
    </div>
  );
}

/** Tap a bank letter then a spot in the word (or a spot then a letter) to swap it in. */
function Swap({ question, reveal, disabled, onCheck }: { question: SwapQuestion; reveal: boolean; disabled: boolean; onCheck: (parts: string[]) => void }) {
  const [parts, setParts] = useState(question.parts);
  const [bankSel, setBankSel] = useState<number | undefined>();
  const [slotSel, setSlotSel] = useState<number | undefined>();
  const shown = reveal ? question.answer : parts;
  const changed = parts.some((p, i) => p !== question.parts[i]);

  function place(slot: number, letter: string) {
    const next = [...parts];
    next[slot] = letter;
    setParts(next);
    setBankSel(undefined);
    setSlotSel(undefined);
  }

  return (
    <div class="swap">
      <div class="swap-word">
        {shown.map((p, i) => (
          <button
            class={`swap-slot ${i === slotSel ? 'picked' : ''} ${p !== question.parts[i] ? 'changed' : ''} ${reveal ? 'right' : ''}`}
            disabled={disabled}
            aria-label={`Letter ${i + 1}: ${p}`}
            onClick={() => (bankSel !== undefined ? place(i, question.bank[bankSel]) : setSlotSel(i === slotSel ? undefined : i))}
          >
            {p}
          </button>
        ))}
      </div>
      {!disabled ? (
        <div class="swap-hint">{bankSel !== undefined ? 'Now tap the letter to change.' : slotSel !== undefined ? 'Now tap the new letter.' : 'Tap a new letter, then tap where it goes.'}</div>
      ) : null}
      <div class="tiles swap-bank">
        {question.bank.map((l, k) => (
          <button
            class={`tile ${k === bankSel ? 'picked' : ''}`}
            disabled={disabled}
            aria-label={`New letter ${l}`}
            onClick={() => (slotSel !== undefined ? place(slotSel, l) : setBankSel(k === bankSel ? undefined : k))}
          >
            <span class="choice-label">{l}</span>
          </button>
        ))}
      </div>
      {!disabled && changed ? (
        <div class="actions">
          <button
            class="big-btn"
            aria-label="Start over"
            onClick={() => {
              setParts(question.parts);
              setBankSel(undefined);
              setSlotSel(undefined);
            }}
          >
            ↩
          </button>
          <button class="big-btn primary" onClick={() => onCheck(parts)}>
            Check ✓
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Sequence({
  question,
  reveal,
  disabled,
  onCheck,
}: {
  question: Extract<Question, { kind: 'sequence' }>;
  reveal: boolean;
  disabled: boolean;
  onCheck: (ids: string[]) => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const selected = reveal ? answerIds(question) : picked;
  const byId = Object.fromEntries(question.tiles.map((t) => [t.id, t]));
  const full = selected.length === question.answer.length;
  return (
    <div class="sequence">
      <div class="slots">
        {question.answer.map((_, i) => {
          const t = selected[i] ? byId[selected[i]] : undefined;
          return (
            <button
              class={`slot ${t ? 'filled' : ''} ${t && wordy(t) ? 'wordy' : ''}`}
              disabled={disabled || !t}
              aria-label={t ? `Remove ${choiceAria(t) ?? t.label}` : 'Empty'}
              onClick={() => setPicked(picked.filter((_, j) => j !== i))}
            >
              {t ? <ChoiceLabel c={t} /> : ''}
            </button>
          );
        })}
      </div>
      <div class="tiles">
        {question.tiles.map((t) => (
          <div class="choice-wrap">
            <button class={`tile ${wordy(t) ? 'wordy' : ''}`} aria-label={choiceAria(t)} disabled={disabled || selected.includes(t.id) || full} onClick={() => setPicked([...picked, t.id])}>
              <ChoiceLabel c={t} />
            </button>
            <SayButton text={t.say} />
          </div>
        ))}
      </div>
      {full && !disabled ? (
        <button class="big-btn primary" onClick={() => onCheck(selected)}>
          Check ✓
        </button>
      ) : null}
    </div>
  );
}

/** Tiles holding a word rather than a letter or picture get a smaller font and grow to fit. */
const wordy = (t: Choice) => !t.visual && visibleLength(t.label) > 3;

function answerIds(q: Extract<Question, { kind: 'sequence' }>): string[] {
  const remaining = q.tiles.slice();
  return q.answer.map((label) => {
    const i = remaining.findIndex((t) => t.label === label);
    return remaining.splice(i, 1)[0].id;
  });
}

/** Tap an item (the next one is picked for you), then tap the bin it belongs in. ↩ takes back the last one. */
function Sort({ question, reveal, disabled, onCheck }: { question: SortQuestion; reveal: boolean; disabled: boolean; onCheck: (placed: Record<string, string>) => void }) {
  const [order, setOrder] = useState<[string, string][]>([]);
  const placed: Record<string, string> = reveal ? question.answer : Object.fromEntries(order);
  const unplaced = question.items.filter((it) => !placed[it.id]);
  const [sel, setSel] = useState<string | undefined>(question.items[0]?.id);
  const current = sel && !placed[sel] ? sel : unplaced[0]?.id;
  const done = unplaced.length === 0;

  function drop(binId: string) {
    if (disabled || !current) return;
    const next = [...order, [current, binId] as [string, string]];
    setOrder(next);
    const nextPlaced = Object.fromEntries(next);
    setSel(question.items.find((it) => !nextPlaced[it.id])?.id);
  }

  return (
    <div class="sort">
      <div class={`bins n${question.bins.length}`}>
        {question.bins.map((b) => (
          <div class="choice-wrap">
            <button class="bin" disabled={disabled || !current} onClick={() => drop(b.id)} aria-label={`Put in ${b.small ?? choiceAria(b) ?? b.label}`}>
              <span class="bin-head">
                <ChoiceLabel c={b} />
              </span>
              <span class="bin-items">
                {question.items
                  .filter((it) => placed[it.id] === b.id)
                  .map((it) => (
                    <span class="bin-item">{it.visual ? <VisualView visual={it.visual} /> : <Pic text={it.label} />}</span>
                  ))}
              </span>
            </button>
            <SayButton text={b.say} />
          </div>
        ))}
      </div>
      {!done ? (
        <div class="tiles tray">
          {unplaced.map((it) => (
            <div class="choice-wrap">
              <button class={`tile ${it.id === current ? 'picked' : ''}`} aria-label={choiceAria(it)} disabled={disabled} onClick={() => setSel(it.id)}>
                <ChoiceLabel c={it} />
              </button>
              <SayButton text={it.say} />
            </div>
          ))}
        </div>
      ) : null}
      {!disabled ? (
        <div class="actions">
          {order.length ? (
            <button
              class="big-btn"
              aria-label="Undo"
              onClick={() => {
                setSel(order[order.length - 1][0]);
                setOrder(order.slice(0, -1));
              }}
            >
              ↩
            </button>
          ) : null}
          {done ? (
            <button class="big-btn primary" onClick={() => onCheck(placed)}>
              Check ✓
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Greedy split of a total into the given unit values (largest first). */
export function splitInto(total: number, values: number[]): number[] {
  const out: number[] = [];
  let left = total;
  for (const v of [...values].sort((a, b) => b - a)) {
    while (left >= v) {
      out.push(v);
      left -= v;
    }
  }
  return out;
}

function Build({ question, reveal, disabled, onCheck }: { question: BuildQuestion; reveal: boolean; disabled: boolean; onCheck: (total: number) => void }) {
  const [added, setAdded] = useState<number[]>([]);
  const parts = reveal ? splitInto(question.answer, question.units.map((u) => u.value)) : added;
  const total = parts.reduce((s, v) => s + v, 0);
  const count = (v: number) => parts.filter((p) => p === v).length;
  const coinFor = (v: number) => question.units.find((u) => u.value === v)?.label as CoinName;

  return (
    <div class="build">
      <div class="build-area">
        {question.show === 'blocks' ? (
          <Blocks hundreds={count(100)} tens={count(10)} ones={count(1)} />
        ) : question.show === 'coins' ? (
          <div class="coins">
            {parts.length ? parts.map((v) => <Coin coin={coinFor(v)} />) : <span class="muted">Tap a coin</span>}
          </div>
        ) : question.show === 'frame' ? (
          <VisualView visual={{ type: 'tenframes', count: total }} />
        ) : (
          <VisualView visual={{ type: 'tokens', count: total }} />
        )}
      </div>
      <div class="build-buttons">
        {question.units.map((u) => (
          <button
            class="tile unit"
            disabled={disabled || (question.max !== undefined && total + u.value > question.max)}
            onClick={() => setAdded([...added, u.value])}
          >
            {question.show === 'coins' ? <Coin coin={u.label as CoinName} /> : <span class="choice-label"><Pic text={u.label} /></span>}
          </button>
        ))}
        <button class="tile unit undo" disabled={disabled || !added.length} aria-label="Undo" onClick={() => setAdded(added.slice(0, -1))}>
          ↩
        </button>
      </div>
      {!disabled && added.length ? (
        <button class="big-btn primary" onClick={() => onCheck(total)}>
          Check ✓
        </button>
      ) : null}
    </div>
  );
}
