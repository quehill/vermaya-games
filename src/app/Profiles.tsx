import { useState } from 'preact/hooks';
import type { Grade, Profile } from '../engine/types';

export const AVATARS = ['🦄', '🐯', '🐼', '🦊', '🐸', '🐵', '🦁', '🐰', '🐙', '🦖', '🐬', '🦋', '🐨', '🐧', '🚀', '🌈'];
export const GRADE_NAMES = ['K', '1st', '2nd', '3rd'];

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
            <span class="avatar">{p.avatar}</span>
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

export function ProfileEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Profile;
  onSave: (v: { name: string; avatar: string; grade: Grade }) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [avatar, setAvatar] = useState(initial?.avatar ?? AVATARS[0]);
  const [grade, setGrade] = useState<Grade>(initial?.grade ?? 0);
  const valid = name.trim().length > 0;
  return (
    <div class="screen form">
      <h1 class="title">{initial ? 'Edit player' : 'New player'}</h1>
      <label class="field">
        <span>Name (a nickname is fine)</span>
        <input value={name} maxLength={20} onInput={(e) => setName((e.target as HTMLInputElement).value)} autoComplete="off" />
      </label>
      <div class="field">
        <span>Picture</span>
        <div class="avatar-grid">
          {AVATARS.map((a) => (
            <button class={`avatar-pick ${a === avatar ? 'on' : ''}`} onClick={() => setAvatar(a)} aria-pressed={a === avatar}>
              {a}
            </button>
          ))}
        </div>
      </div>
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
      <div class="actions">
        <button class="big-btn" onClick={onCancel}>
          Cancel
        </button>
        <button class="big-btn primary" disabled={!valid} onClick={() => onSave({ name: name.trim(), avatar, grade })}>
          Save
        </button>
      </div>
    </div>
  );
}
