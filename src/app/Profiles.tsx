import { useState } from 'preact/hooks';
import type { Grade, Profile } from '../engine/types';
import { AvatarView } from '../rewards/Avatar';
import { DEFAULT_LOOK, defaultHome } from '../rewards/home';
import type { AvatarLook } from '../rewards/types';
import { LookEditor } from '../rewards/Wardrobe';

export const GRADE_NAMES = ['K', '1st', '2nd', '3rd'];

export interface ProfileValues {
  name: string;
  grade: Grade;
  look: AvatarLook;
}

export function ProfilePicker({
  profiles,
  onPick,
  onAdd,
  onParent,
}: {
  profiles: Profile[];
  onPick: (id: string) => void;
  onAdd: () => void;
  onParent: () => void;
}) {
  return (
    <div class="screen center">
      <h1 class="title">Who is playing?</h1>
      <div class="profile-grid">
        {profiles.map((p) => (
          <button class="profile-tile" onClick={() => onPick(p.id)}>
            <span class="rw-tile-av">
              <AvatarView look={p.home.look} size={110} pose="idle" />
            </span>
            <span class="pname">{p.name}</span>
          </button>
        ))}
        {profiles.length < 6 ? (
          <button class="profile-tile add" onClick={onAdd} aria-label="Add a player">
            <span class="avatar">➕</span>
            <span class="pname">New player</span>
          </button>
        ) : null}
      </div>
      <button class="link-btn" onClick={onParent}>
        🔒 Grown-ups
      </button>
    </div>
  );
}

/** New player (or edit): name, grade and how their avatar looks (from the free starter set plus anything they own). */
export function ProfileEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Profile;
  onSave: (v: ProfileValues) => void;
  onCancel: () => void;
}) {
  const home = initial?.home ?? defaultHome();
  const [name, setName] = useState(initial?.name ?? '');
  const [grade, setGrade] = useState<Grade>(initial?.grade ?? 0);
  const [look, setLook] = useState<AvatarLook>(initial?.home.look ?? { ...DEFAULT_LOOK });
  const valid = name.trim().length > 0;
  return (
    <div class="screen form">
      <h1 class="title">{initial ? 'Edit player' : 'New player'}</h1>
      <label class="field">
        <span>Name (a nickname is fine)</span>
        <input value={name} maxLength={20} onInput={(e) => setName((e.target as HTMLInputElement).value)} autoComplete="off" />
      </label>
      <div class="field">
        <span>Grade</span>
        <div class="seg">
          {GRADE_NAMES.map((g, i) => (
            <button class={grade === i ? 'on' : ''} aria-pressed={grade === i} onClick={() => setGrade(i as Grade)}>
              {g}
            </button>
          ))}
        </div>
      </div>
      <div class="field">
        <span>Make your avatar</span>
        <LookEditor
          home={home}
          look={look}
          onChange={setLook}
          previewSize={150}
          slots={['skin', 'hair', 'hairColor', 'eyes', 'mouth', 'top', 'bottom', 'shoes', ...(initial ? (['hat', 'glasses', 'neck', 'back'] as const) : [])]}
        />
      </div>
      <div class="actions">
        <button class="big-btn" onClick={onCancel}>
          Cancel
        </button>
        <button class="big-btn primary" disabled={!valid} onClick={() => onSave({ name: name.trim(), grade, look })}>
          Save
        </button>
      </div>
    </div>
  );
}
