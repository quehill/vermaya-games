import { getProgress, isRecommended } from '../engine/adaptive';
import type { Profile, SubjectId } from '../engine/types';
import { GAMES, SUBJECTS } from '../games';

export function Hub({
  profile,
  onMix,
  onSubject,
  onSwitch,
}: {
  profile: Profile;
  onMix: () => void;
  onSubject: (s: SubjectId) => void;
  onSwitch: () => void;
}) {
  return (
    <div class="screen">
      <header class="top">
        <button class="who" onClick={onSwitch} aria-label="Switch player">
          <span class="avatar sm">{profile.avatar}</span>
          <span>{profile.name}</span>
        </button>
        <span class="stars" aria-label={`${profile.stars} stars`}>
          ⭐ {profile.stars}
        </span>
      </header>
      <button class="mix-btn" onClick={onMix}>
        <span class="mix-icon">✨</span>
        <span>
          <strong>Daily Mix</strong>
          <small>A little of everything</small>
        </span>
      </button>
      <div class="subject-grid">
        {SUBJECTS.map((s) => (
          <button class="subject" style={{ background: s.color }} onClick={() => onSubject(s.id)}>
            <span class="subject-icon">{s.icon}</span>
            <span>{s.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SubjectScreen({
  profile,
  subject,
  onPlay,
  onBack,
}: {
  profile: Profile;
  subject: SubjectId;
  onPlay: (gameId: string) => void;
  onBack: () => void;
}) {
  const info = SUBJECTS.find((s) => s.id === subject)!;
  const games = GAMES.filter((g) => g.subject === subject).sort(
    (a, b) => Number(isRecommended(b, profile.grade)) - Number(isRecommended(a, profile.grade)),
  );
  return (
    <div class="screen">
      <header class="top">
        <button class="icon-btn" onClick={onBack} aria-label="Back">
          ⬅
        </button>
        <h1 class="title sm">
          {info.icon} {info.name}
        </h1>
        <span />
      </header>
      <div class="game-list">
        {games.map((g) => {
          const p = getProgress(profile, g);
          return (
            <button class="game-card" style={{ borderColor: info.color }} onClick={() => onPlay(g.id)}>
              <span class="game-icon">{g.icon}</span>
              <span class="game-info">
                <strong>{g.title}</strong>
                <small>{g.levels[p.level].name}</small>
                <span class="level-dots" aria-label={`Level ${p.level + 1} of ${g.levels.length}`}>
                  {g.levels.map((_, i) => (
                    <span class={i <= p.level ? 'on' : ''} />
                  ))}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
