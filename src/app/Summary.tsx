import { SUMMARY_PRAISE, pick } from '../engine/praise';
import type { RoundResult } from './Play';

export function Summary({
  result,
  limitReached,
  onAgain,
  onHome,
}: {
  result: RoundResult;
  limitReached: boolean;
  onAgain: () => void;
  onHome: () => void;
}) {
  const firstTry = result.outcomes.filter((o) => o === 'first').length;
  const fixed = result.outcomes.filter((o) => o === 'fixed').length;
  return (
    <div class="screen center">
      <div class="big-emoji">🎉</div>
      <h1 class="title">{pick(SUMMARY_PRAISE)}</h1>
      <div class="outcomes" aria-label="Your answers">
        {result.outcomes.map((o) => (
          <span>{o === 'first' ? '⭐' : o === 'fixed' ? '💪' : '🌱'}</span>
        ))}
      </div>
      <p class="note">
        ⭐ first try: {firstTry} &nbsp; 💪 fixed it: {fixed}
      </p>
      <p class="note">Show a grown-up what you learned!</p>
      {limitReached ? (
        <Break onHome={onHome} />
      ) : (
        <div class="actions">
          <button class="big-btn" onClick={onHome}>
            🏠 Home
          </button>
          <button class="big-btn primary" onClick={onAgain}>
            Play again ▶
          </button>
        </div>
      )}
    </div>
  );
}

export function Break({ onHome }: { onHome: () => void }) {
  return (
    <div class="break">
      <div class="big-emoji">🌈</div>
      <p class="title sm">Great learning today! Time for a break.</p>
      <button class="big-btn" onClick={onHome}>
        OK
      </button>
    </div>
  );
}
