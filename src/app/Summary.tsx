import { SUMMARY_PRAISE, pick } from '../engine/praise';
import type { Profile } from '../engine/types';
import type { Award } from '../rewards/economy';
import { WishBar } from '../rewards/Shop';
import type { RoundResult } from './Play';

export function Summary({
  result,
  award,
  profile,
  limitReached,
  onAgain,
  onHome,
  onHouse,
}: {
  result: RoundResult;
  award: Award;
  profile: Profile;
  limitReached: boolean;
  onAgain: () => void;
  onHome: () => void;
  onHouse: () => void;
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
      {award.total > 0 ? (
        <div class="rw-award" aria-label={`You earned ${award.total} stars`}>
          {award.lines.map((l) => (
            <div class="rw-award-line">
              <span>
                {l.emoji} {l.text}
              </span>
              <span>+{l.stars}</span>
            </div>
          ))}
          <div class="rw-award-line rw-award-total">
            <span>You earned</span>
            <span>⭐ {award.total}</span>
          </div>
        </div>
      ) : null}
      <WishBar home={profile.home} stars={profile.stars} onClick={limitReached ? undefined : onHouse} />
      <p class="note">Show a grown-up what you learned!</p>
      {limitReached ? (
        <Break onHome={onHome} />
      ) : (
        <div class="actions wrap" style={{ justifyContent: 'center' }}>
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
