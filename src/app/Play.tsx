import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { isCorrectChoice, isCorrectSequence } from '../engine/question';
import { createRng } from '../engine/rng';
import { makeQuestion, planRound, type RoundMode } from '../engine/session';
import { canSpeak, speak } from '../engine/speech';
import { ENCOURAGE_WRONG, PRAISE_CORRECT, PRAISE_FIXED, pick } from '../engine/praise';
import type { Profile, Question } from '../engine/types';
import { GAMES, GAMES_BY_ID } from '../games';
import { VisualView } from '../ui/Visual';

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
  onExit: () => void;
}

export function Play({ profile, mode, onRecord, onUsage, onFinish, onExit }: Props) {
  const rng = useMemo(() => createRng(), []);
  const slots = useMemo(() => planRound(profile, GAMES, mode, rng, Date.now()), []);
  const usedKeys = useRef(new Set<string>());
  const outcomes = useRef<Outcome[]>([]);
  const shownAt = useRef(Date.now());

  const [idx, setIdx] = useState(0);
  const [question, setQuestion] = useState<Question>(() => first());
  const [phase, setPhase] = useState<Phase>(() => initialPhase(question));
  const [selected, setSelected] = useState<string[]>([]);
  const [praise, setPraise] = useState('');

  function first(): Question {
    const slot = slots[0];
    const q = makeQuestion(slot, profile, GAMES_BY_ID[slot.gameId], rng, usedKeys.current);
    usedKeys.current.add(q.key);
    return q;
  }

  function initialPhase(q: Question): Phase {
    return q.prompt.visual?.type === 'flash' ? 'flash' : 'answer';
  }

  const slot = slots[idx];
  const game = GAMES_BY_ID[slot.gameId];
  const soundOn = profile.settings.phonicsAudio && game.phonics && !!question.prompt.speak && canSpeak();

  function next() {
    onUsage(Math.min(120, (Date.now() - shownAt.current) / 1000));
    if (idx + 1 >= slots.length) {
      onFinish({ mode, outcomes: outcomes.current });
      return;
    }
    const s = slots[idx + 1];
    const q = makeQuestion(s, profile, GAMES_BY_ID[s.gameId], rng, usedKeys.current);
    usedKeys.current.add(q.key);
    setIdx(idx + 1);
    setQuestion(q);
    setPhase(initialPhase(q));
    setSelected([]);
    shownAt.current = Date.now();
  }

  function answer(correct: boolean) {
    if (phase === 'answer') {
      onRecord(slot.gameId, question, correct, !!slot.review);
      if (correct) {
        outcomes.current.push('first');
        setPraise(pick(PRAISE_CORRECT));
        setPhase('correct');
      } else {
        setPraise(pick(ENCOURAGE_WRONG));
        setPhase('wrong');
      }
    } else if (phase === 'retry') {
      if (correct) {
        outcomes.current.push('fixed');
        setPraise(pick(PRAISE_FIXED));
        setPhase('correct');
      } else {
        outcomes.current.push('shown');
        setPraise('Here is the answer. You will see this one again soon!');
        setPhase('shown');
      }
    }
  }

  useEffect(() => {
    if (phase !== 'correct') return;
    const t = setTimeout(next, 1400);
    return () => clearTimeout(t);
  }, [phase, idx]);

  const canAnswer = phase === 'answer' || phase === 'retry';
  const showExplain = phase === 'wrong' || phase === 'shown';
  const visual = question.prompt.visual;

  return (
    <div class="screen play">
      <header class="play-top">
        <button class="icon-btn" aria-label="Stop playing" onClick={onExit}>
          ✖
        </button>
        <div class="progress" aria-label={`Question ${idx + 1} of ${slots.length}`}>
          {slots.map((_, i) => (
            <span class={`pdot ${i < idx ? 'done' : i === idx ? 'now' : ''}`} />
          ))}
        </div>
        <span class="game-chip" title={game.title}>
          {game.icon}
        </span>
      </header>

      <main class="question">
        <div class="prompt-text">
          {phase === 'answer' && visual?.type === 'flash' ? 'Which word did you see?' : question.prompt.text}
          {soundOn ? (
            <button class="icon-btn sound" aria-label="Hear it" onClick={() => speak(question.prompt.speak!)}>
              🔊
            </button>
          ) : null}
        </div>

        {visual && (visual.type !== 'flash' || phase === 'flash') ? <VisualView visual={visual} /> : null}

        {phase === 'flash' ? (
          <button class="big-btn primary" onClick={() => setPhase('answer')}>
            I read it! 👀
          </button>
        ) : question.kind === 'choice' ? (
          <div class={`choices n${question.choices.length}`}>
            {question.choices.map((c) => {
              const isAnswer = c.id === question.answer;
              const reveal = (phase === 'correct' || phase === 'shown') && isAnswer;
              return (
                <button
                  class={`choice ${[...c.label].length > 3 ? 'wordy' : ''} ${reveal ? 'right' : ''}`}
                  disabled={!canAnswer}
                  onClick={() => answer(isCorrectChoice(question, c.id))}
                >
                  <span class="choice-label">{c.label}</span>
                  {c.small ? <span class="choice-small">{c.small}</span> : null}
                </button>
              );
            })}
          </div>
        ) : (
          <Sequence
            question={question}
            selected={phase === 'shown' || phase === 'correct' ? answerIds(question) : selected}
            disabled={!canAnswer}
            onChange={setSelected}
            onCheck={() => answer(isCorrectSequence(question, selected))}
          />
        )}
      </main>

      {phase === 'correct' ? (
        <div class="feedback good" role="status" onClick={next}>
          <div class="fb-icon">🌟</div>
          <div class="fb-text">{praise}</div>
        </div>
      ) : null}

      {showExplain ? (
        <div class="feedback explain" role="status">
          <div class="fb-text">{praise}</div>
          {question.explain.visual ? <VisualView visual={question.explain.visual} /> : null}
          <div class="fb-detail">{question.explain.text}</div>
          {phase === 'wrong' ? (
            <button
              class="big-btn primary"
              onClick={() => {
                setSelected([]);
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

function answerIds(q: Question): string[] {
  if (q.kind !== 'sequence') return [];
  const remaining = q.tiles.slice();
  return q.answer.map((label) => {
    const i = remaining.findIndex((t) => t.label === label);
    return remaining.splice(i, 1)[0].id;
  });
}

function Sequence({
  question,
  selected,
  disabled,
  onChange,
  onCheck,
}: {
  question: Extract<Question, { kind: 'sequence' }>;
  selected: string[];
  disabled: boolean;
  onChange: (ids: string[]) => void;
  onCheck: () => void;
}) {
  const byId = Object.fromEntries(question.tiles.map((t) => [t.id, t]));
  const full = selected.length === question.answer.length;
  return (
    <div class="sequence">
      <div class="slots">
        {question.answer.map((_, i) => {
          const t = selected[i] ? byId[selected[i]] : undefined;
          return (
            <button
              class={`slot ${t ? 'filled' : ''}`}
              disabled={disabled || !t}
              aria-label={t ? `Remove ${t.label}` : 'Empty'}
              onClick={() => onChange(selected.filter((_, j) => j !== i))}
            >
              {t ? t.label : ''}
              {t?.small ? <span class="choice-small">{t.small}</span> : null}
            </button>
          );
        })}
      </div>
      <div class="tiles">
        {question.tiles.map((t) => (
          <button
            class="tile"
            disabled={disabled || selected.includes(t.id) || full}
            onClick={() => onChange([...selected, t.id])}
          >
            <span class="choice-label">{t.label}</span>
            {t.small ? <span class="choice-small">{t.small}</span> : null}
          </button>
        ))}
      </div>
      {full && !disabled ? (
        <button class="big-btn primary" onClick={onCheck}>
          Check ✓
        </button>
      ) : null}
    </div>
  );
}
