import { useEffect, useRef, useState } from 'preact/hooks';
import { getProgress, recordAnswer } from '../engine/adaptive';
import type { RoundMode } from '../engine/session';
import {
  addUsage,
  clearMirror,
  loadData,
  newProfile,
  overLimit,
  recoverData,
  requestPersistence,
  saveData,
  todayKey,
} from '../engine/storage';
import type { Profile, Question, SaveData, SubjectId } from '../engine/types';
import { GAMES_BY_ID } from '../games';
import { roundAward, type Award } from '../rewards/economy';
import { normalizeHome } from '../rewards/home';
import { HomeScreen, type HomeTab } from '../rewards/HomeScreen';
import { Hub, SubjectScreen } from './Hub';
import { ParentArea, ParentGate } from './Parent';
import { Play, type RoundResult } from './Play';
import { ProfileEditor, ProfilePicker } from './Profiles';
import { Break, Summary } from './Summary';

/** Legacy emoji picture kept on the profile (the grown-ups area still shows it). */
const LEGACY_AVATARS = ['🦄', '🐯', '🐼', '🦊', '🐸', '🐵', '🦁', '🐰'];

type Screen =
  | { name: 'profiles' }
  | { name: 'editProfile'; id?: string; back: 'profiles' | 'parent' }
  | { name: 'hub' }
  | { name: 'subject'; subject: SubjectId }
  | { name: 'play'; mode: RoundMode; round: number }
  | { name: 'summary'; result: RoundResult; award: Award }
  | { name: 'house'; tab: HomeTab }
  | { name: 'break' }
  | { name: 'gate' }
  | { name: 'parent' };

export function App() {
  const [data, setData] = useState<SaveData>(loadData);
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [screen, setScreen] = useState<Screen>({ name: 'profiles' });
  const screenRef = useRef(screen);
  screenRef.current = screen;

  useEffect(() => saveData(data), [data]);

  // If localStorage was cleared or is behind, restore the IndexedDB copy.
  useEffect(() => {
    recoverData(data).then((d) => d && setData(d));
  }, []);

  // Make the phone/browser back button go "up" a screen instead of leaving the app.
  useEffect(() => {
    const onPop = () => {
      const s = screenRef.current;
      if (s.name === 'profiles') return;
      history.pushState(null, '');
      setScreen(upFrom(s));
    };
    history.pushState(null, '');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const profile = data.profiles.find((p) => p.id === activeId);

  function upFrom(s: Screen): Screen {
    switch (s.name) {
      case 'subject':
      case 'play':
      case 'summary':
      case 'house':
      case 'break':
        return { name: 'hub' };
      case 'parent':
      case 'gate':
      case 'hub':
        return { name: 'profiles' };
      case 'editProfile':
        return backTo(s.back);
      default:
        return { name: 'profiles' };
    }
  }

  function updateProfile(id: string, fn: (p: Profile) => Profile) {
    setData((d) => ({
      ...d,
      profiles: d.profiles.map((p) => (p.id === id ? { ...fn(structuredClone(p)), updatedAt: Date.now() } : p)),
    }));
  }

  /** Bonuses found while answering in the current round (sets, so a repeated update can't double count). */
  const roundBonus = useRef({ levelUps: new Set<string>(), newGames: new Set<string>() });

  function startRound(mode: RoundMode) {
    if (profile && overLimit(profile)) {
      setScreen({ name: 'break' });
      return;
    }
    roundBonus.current = { levelUps: new Set(), newGames: new Set() };
    setScreen({ name: 'play', mode, round: Date.now() });
  }

  function onRecord(gameId: string, q: Question, correct: boolean, fromReview: boolean) {
    if (!activeId) return;
    const game = GAMES_BY_ID[gameId];
    updateProfile(activeId, (p) => {
      const before = getProgress(p, game);
      const out = recordAnswer(p, game, q, correct, Date.now(), fromReview);
      const after = out.games[gameId];
      if (!before.answered) roundBonus.current.newGames.add(gameId);
      // Level-ups count only from regular questions (reviews never move the level).
      if (!fromReview && after && after.level > before.level) roundBonus.current.levelUps.add(`${gameId}:${after.answered}`);
      return out;
    });
  }

  /** Banks a round's stars (also when the child stops early) and returns what was earned. */
  function bankRound(result: RoundResult, finished: boolean) {
    const day = todayKey();
    const award = roundAward({
      correct: result.outcomes.filter((o) => o !== 'shown').length,
      answered: result.outcomes.length,
      levelUps: roundBonus.current.levelUps.size,
      newGames: roundBonus.current.newGames.size,
      firstRoundToday: !!profile && profile.home.lastRoundDay !== day,
      finished,
    });
    roundBonus.current = { levelUps: new Set(), newGames: new Set() };
    if (activeId && result.outcomes.length) {
      updateProfile(activeId, (p) => ({
        ...p,
        stars: p.stars + award.total,
        home: {
          ...p.home,
          lastRoundDay: day,
          earned: p.home.earned + award.total,
        },
        sessions: [
          ...p.sessions,
          {
            at: Date.now(),
            mode: result.mode.type === 'mix' ? 'mix' : result.mode.gameId,
            answered: result.outcomes.length,
            firstTry: result.outcomes.filter((o) => o === 'first').length,
          },
        ].slice(-50),
      }));
    }
    return award;
  }

  function onFinish(result: RoundResult) {
    setScreen({ name: 'summary', result, award: bankRound(result, true) });
  }

  switch (screen.name) {
    case 'profiles':
      return (
        <ProfilePicker
          profiles={data.profiles}
          onPick={(id) => {
            setActiveId(id);
            setData((d) => ({ ...d, lastProfileId: id }));
            setScreen({ name: 'hub' });
          }}
          onAdd={() => setScreen({ name: 'editProfile', back: 'profiles' })}
          onParent={() => setScreen({ name: 'gate' })}
        />
      );

    case 'editProfile': {
      const existing = screen.id ? data.profiles.find((p) => p.id === screen.id) : undefined;
      return (
        <ProfileEditor
          initial={existing}
          onCancel={() => setScreen(backTo(screen.back))}
          onSave={(v) => {
            if (existing) {
              updateProfile(existing.id, (p) => ({ ...p, name: v.name, grade: v.grade, home: normalizeHome({ ...p.home, look: v.look }) }));
            } else {
              setData((d) => {
                const p = newProfile(v.name, LEGACY_AVATARS[d.profiles.length % LEGACY_AVATARS.length], v.grade);
                p.home = normalizeHome({ ...p.home, look: v.look });
                return { ...d, profiles: [...d.profiles, p] };
              });
              requestPersistence();
            }
            setScreen(backTo(screen.back));
          }}
        />
      );
    }

    case 'gate':
      return <ParentGate onPass={() => setScreen({ name: 'parent' })} onCancel={() => setScreen({ name: 'profiles' })} />;

    case 'parent':
      return (
        <ParentArea
          data={data}
          onUpdateProfile={updateProfile}
          onDeleteProfile={(id) =>
            setData((d) => {
              const profiles = d.profiles.filter((p) => p.id !== id);
              if (!profiles.length) clearMirror();
              return { ...d, profiles };
            })
          }
          onEditProfile={(id) => setScreen({ name: 'editProfile', id, back: 'parent' })}
          onAddProfile={() => setScreen({ name: 'editProfile', back: 'parent' })}
          onReplaceData={(d) => {
            setActiveId(undefined);
            setData(d);
          }}
          onClose={() => setScreen({ name: 'profiles' })}
        />
      );
  }

  if (!profile) return <Redirect to={() => setScreen({ name: 'profiles' })} />;

  switch (screen.name) {
    case 'hub':
      return (
        <Hub
          profile={profile}
          onMix={() => startRound({ type: 'mix' })}
          onSubject={(subject) => setScreen({ name: 'subject', subject })}
          onSwitch={() => setScreen({ name: 'profiles' })}
          onHouse={() => setScreen({ name: 'house', tab: 'house' })}
        />
      );
    case 'house':
      return (
        <HomeScreen
          profile={profile}
          tab={screen.tab}
          onTab={(tab) => setScreen({ name: 'house', tab })}
          onUpdate={(fn) =>
            updateProfile(profile.id, (p) => {
              const r = fn({ home: p.home, stars: p.stars });
              return r ? { ...p, home: r.home, stars: r.stars } : p;
            })
          }
          onBack={() => setScreen({ name: 'hub' })}
        />
      );
    case 'subject':
      return (
        <SubjectScreen
          profile={profile}
          subject={screen.subject}
          onPlay={(gameId) => startRound({ type: 'game', gameId })}
          onBack={() => setScreen({ name: 'hub' })}
        />
      );
    case 'play':
      return (
        <Play
          key={screen.round}
          profile={profile}
          mode={screen.mode}
          onRecord={onRecord}
          onUsage={(s) => updateProfile(profile.id, (p) => addUsage(p, s))}
          onFinish={onFinish}
          onExit={(result) => {
            bankRound(result, false);
            setScreen({ name: 'hub' });
          }}
        />
      );
    case 'summary':
      return (
        <Summary
          result={screen.result}
          award={screen.award}
          profile={profile}
          limitReached={overLimit(profile)}
          onAgain={() => startRound(screen.result.mode)}
          onHome={() => setScreen({ name: 'hub' })}
          onHouse={() => setScreen({ name: 'house', tab: 'shop' })}
        />
      );
    case 'break':
      return (
        <div class="screen center">
          <Break onHome={() => setScreen({ name: 'profiles' })} />
        </div>
      );
  }
  return null;
}

function backTo(back: 'profiles' | 'parent'): Screen {
  return back === 'parent' ? { name: 'parent' } : { name: 'profiles' };
}

function Redirect({ to }: { to: () => void }) {
  useEffect(to, []);
  return null;
}
