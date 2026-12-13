import { Pic } from '../ui/Pic';
import { getProgress, isRecommended } from '../engine/adaptive';
import type { Profile, SubjectId } from '../engine/types';
import { AvatarHead, AvatarView } from '../rewards/Avatar';
import { WishBar } from '../rewards/Shop';
import { SUBJECTS, availableGames } from '../games';

export function Hub({
  profile,
  onMix,
  onSubject,
  onSwitch,
  onHouse,
}: {
  profile: Profile;
  onMix: () => void;
  onSubject: (s: SubjectId) => void;
  onSwitch: () => void;
  onHouse: () => void;
}) {
  return (
    <div class="screen">
      <header class="top">
        <button class="who" onClick={onSwitch} aria-label="Switch player">
          <AvatarHead look={profile.home.look} size={44} />
          <span>{profile.name}</span>
        </button>
        <button class="rw-stars-btn" onClick={onHouse} aria-label={`${profile.stars} stars. Open my house`}>
          ⭐ {profile.stars}
        </button>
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
            <span class="subject-icon"><Pic text={s.icon} /></span>
            <span>{s.name}</span>
          </button>
        ))}
      </div>
      <button class="rw-hub-house" onClick={onHouse}>
        <AvatarView look={profile.home.look} size={96} pose="idle" />
        <span class="rw-hub-text">
          <strong>My House 🏠</strong>
          <small>Spend the stars you earn learning.</small>
          <WishBar home={profile.home} stars={profile.stars} />
        </span>
      </button>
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
  const games = availableGames().filter((g) => g.subject === subject).sort(
    (a, b) => Number(isRecommended(b, profile.grade)) - Number(isRecommended(a, profile.grade)),
  );
  return (
    <div class="screen">
      <header class="top">
        <button class="icon-btn" onClick={onBack} aria-label="Back">
          ⬅
        </button>
        <h1 class="title sm">
          <Pic text={info.icon} /> {info.name}
        </h1>
        <span />
      </header>
      <div class="game-list">
        {games.map((g) => {
          const p = getProgress(profile, g);
          return (
            <button class="game-card" style={{ borderColor: info.color }} onClick={() => onPlay(g.id)}>
              <span class="game-icon"><Pic text={g.icon} /></span>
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
