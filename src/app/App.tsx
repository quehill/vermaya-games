import { useEffect, useRef, useState } from 'preact/hooks';
import { recordAnswer } from '../engine/adaptive';
import type { RoundMode } from '../engine/session';
import { addUsage, loadData, newProfile, overLimit, requestPersistence, saveData } from '../engine/storage';
import type { Profile, Question, SaveData, SubjectId } from '../engine/types';
import { GAMES_BY_ID } from '../games';
import { Hub, SubjectScreen } from './Hub';
import { ParentArea, ParentGate } from './Parent';
import { Play, type RoundResult } from './Play';
import { ProfileEditor, ProfilePicker } from './Profiles';
import { Break, Summary } from './Summary';

type Screen =
  | { name: 'profiles' }
  | { name: 'editProfile'; id?: string; back: 'profiles' | 'parent' }
  | { name: 'hub' }
  | { name: 'subject'; subject: SubjectId }
  | { name: 'play'; mode: RoundMode; round: number }
  | { name: 'summary'; result: RoundResult }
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
    setData((d) => ({ ...d, profiles: d.profiles.map((p) => (p.id === id ? fn(structuredClone(p)) : p)) }));
  }

  function startRound(mode: RoundMode) {
    if (profile && overLimit(profile)) {
      setScreen({ name: 'break' });
      return;
    }
    setScreen({ name: 'play', mode, round: Date.now() });
  }

  function onRecord(gameId: string, q: Question, correct: boolean, fromReview: boolean) {
    if (!activeId) return;
    updateProfile(activeId, (p) => recordAnswer(p, GAMES_BY_ID[gameId], q, correct, Date.now(), fromReview));
  }

  function onFinish(result: RoundResult) {
    if (activeId) {
      const earned = result.outcomes.filter((o) => o !== 'shown').length;
      updateProfile(activeId, (p) => ({
        ...p,
        stars: p.stars + earned,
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
    setScreen({ name: 'summary', result });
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
              updateProfile(existing.id, (p) => ({ ...p, ...v }));
            } else {
              setData((d) => ({ ...d, profiles: [...d.profiles, newProfile(v.name, v.avatar, v.grade)] }));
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
          onDeleteProfile={(id) => setData((d) => ({ ...d, profiles: d.profiles.filter((p) => p.id !== id) }))}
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
          onExit={() => setScreen({ name: 'hub' })}
        />
      );
    case 'summary':
      return (
        <Summary
          result={screen.result}
          limitReached={overLimit(profile)}
          onAgain={() => startRound(screen.result.mode)}
          onHome={() => setScreen({ name: 'hub' })}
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
