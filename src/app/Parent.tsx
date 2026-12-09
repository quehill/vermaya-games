import { useMemo, useRef, useState } from 'preact/hooks';
import { dueReviews, getProgress, setLevel } from '../engine/adaptive';
import { canSpeak } from '../engine/speech';
import { downloadBackup, minutesToday, parseData } from '../engine/storage';
import type { Grade, Profile, SaveData } from '../engine/types';
import { GAMES, SUBJECTS } from '../games';
import { GRADE_NAMES } from './Profiles';

export function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const [a, b] = useMemo(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)], []);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <div class="screen center form">
      <h1 class="title sm">Grown-ups only</h1>
      <p>
        What is {a} × {b}?
      </p>
      <input
        class={`gate-input ${wrong ? 'bad' : ''}`}
        inputMode="numeric"
        pattern="[0-9]*"
        value={value}
        onInput={(e) => {
          setValue((e.target as HTMLInputElement).value);
          setWrong(false);
        }}
        onKeyDown={(e) => e.key === 'Enter' && check()}
        autoFocus
      />
      <div class="actions">
        <button class="big-btn" onClick={onCancel}>
          Back
        </button>
        <button class="big-btn primary" onClick={check}>
          Enter
        </button>
      </div>
    </div>
  );

  function check() {
    if (Number(value) === a * b) onPass();
    else setWrong(true);
  }
}

const LIMITS = [0, 10, 15, 20, 30, 45, 60];

export function ParentArea({
  data,
  onUpdateProfile,
  onDeleteProfile,
  onEditProfile,
  onAddProfile,
  onReplaceData,
  onClose,
}: {
  data: SaveData;
  onUpdateProfile: (id: string, fn: (p: Profile) => Profile) => void;
  onDeleteProfile: (id: string) => void;
  onEditProfile: (id: string) => void;
  onAddProfile: () => void;
  onReplaceData: (d: SaveData) => void;
  onClose: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const now = Date.now();

  async function importFile(file: File) {
    const parsed = parseData(await file.text());
    if (!parsed) {
      setMessage('That file is not a Vermaya Games backup.');
      return;
    }
    if (confirm(`Replace all players on this device with ${parsed.profiles.length} player(s) from the backup?`)) {
      onReplaceData(parsed);
      setMessage('Backup restored.');
    }
  }

  return (
    <div class="screen parent">
      <header class="top">
        <button class="icon-btn" onClick={onClose} aria-label="Close">
          ⬅
        </button>
        <h1 class="title sm">Grown-ups</h1>
        <span />
      </header>

      {data.profiles.map((p) => (
        <section class="card">
          <div class="card-head">
            <span class="avatar sm">{p.avatar}</span>
            <strong>{p.name}</strong>
            <span class="muted">
              {GRADE_NAMES[p.grade]} grade · ⭐ {p.stars} · {minutesToday(p, now)} min today
            </span>
          </div>

          <div class="settings">
            <label>
              Grade
              <select
                value={p.grade}
                onChange={(e) => onUpdateProfile(p.id, (x) => ({ ...x, grade: Number((e.target as HTMLSelectElement).value) as Grade }))}
              >
                {GRADE_NAMES.map((g, i) => (
                  <option value={i}>{g}</option>
                ))}
              </select>
            </label>
            <label>
              Daily limit
              <select
                value={p.settings.dailyLimitMin}
                onChange={(e) =>
                  onUpdateProfile(p.id, (x) => ({
                    ...x,
                    settings: { ...x.settings, dailyLimitMin: Number((e.target as HTMLSelectElement).value) },
                  }))
                }
              >
                {LIMITS.map((m) => (
                  <option value={m}>{m === 0 ? 'No limit' : `${m} min`}</option>
                ))}
              </select>
            </label>
            <label class="check">
              <input
                type="checkbox"
                checked={p.settings.phonicsAudio}
                disabled={!canSpeak()}
                onChange={(e) =>
                  onUpdateProfile(p.id, (x) => ({
                    ...x,
                    settings: { ...x.settings, phonicsAudio: (e.target as HTMLInputElement).checked },
                  }))
                }
              />
              🔊 Sound button in reading & spelling games
              {!canSpeak() ? <small> (not supported on this device)</small> : null}
            </label>
          </div>

          <table class="progress-table">
            <thead>
              <tr>
                <th>Game</th>
                <th>Level</th>
                <th>Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {SUBJECTS.flatMap((s) =>
                GAMES.filter((g) => g.subject === s.id).map((g) => {
                  const gp = getProgress(p, g);
                  const acc = gp.answered ? `${Math.round((gp.correct / gp.answered) * 100)}% of ${gp.answered}` : '—';
                  return (
                    <tr>
                      <td>
                        {g.icon} {g.title}
                      </td>
                      <td class="lvl">
                        <button
                          class="mini"
                          aria-label="Easier"
                          disabled={gp.level === 0}
                          onClick={() => onUpdateProfile(p.id, (x) => setLevel(structuredClone(x), g, gp.level - 1))}
                        >
                          −
                        </button>
                        <span title={g.levels[gp.level].name}>
                          {gp.level + 1}/{g.levels.length}
                        </span>
                        <button
                          class="mini"
                          aria-label="Harder"
                          disabled={gp.level >= g.levels.length - 1}
                          onClick={() => onUpdateProfile(p.id, (x) => setLevel(structuredClone(x), g, gp.level + 1))}
                        >
                          +
                        </button>
                        <div class="muted small">{g.levels[gp.level].name}</div>
                      </td>
                      <td>{acc}</td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
          <p class="muted small">
            Practice items waiting for review: {Object.keys(p.reviews).length} ({dueReviews(p, now).length} due now)
          </p>

          <div class="actions wrap">
            <button class="btn" onClick={() => onEditProfile(p.id)}>
              ✏️ Edit
            </button>
            <button
              class="btn"
              onClick={() => onUpdateProfile(p.id, (x) => ({ ...x, usage: { ...x.usage, seconds: 0 } }))}
            >
              ⏱ Reset today's time
            </button>
            <button
              class="btn"
              onClick={() =>
                confirm(`Reset all progress for ${p.name}?`) &&
                onUpdateProfile(p.id, (x) => ({ ...x, games: {}, reviews: {}, stars: 0, sessions: [] }))
              }
            >
              ↺ Reset progress
            </button>
            <button class="btn danger" onClick={() => confirm(`Delete ${p.name}? This cannot be undone.`) && onDeleteProfile(p.id)}>
              🗑 Delete
            </button>
          </div>
        </section>
      ))}

      <section class="card">
        <div class="actions wrap">
          <button class="btn" onClick={onAddProfile}>
            ➕ Add player
          </button>
          <button class="btn" onClick={() => downloadBackup(data)}>
            ⬇ Export backup
          </button>
          <button class="btn" onClick={() => fileRef.current?.click()}>
            ⬆ Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = (e.target as HTMLInputElement).files?.[0];
              if (f) importFile(f);
              (e.target as HTMLInputElement).value = '';
            }}
          />
        </div>
        {message ? <p class="muted">{message}</p> : null}
        <p class="muted small">
          Progress is saved only on this device. Nothing is sent anywhere. Install to the home screen and export a backup
          now and then, because browsers can clear website data.
        </p>
      </section>

      <section class="card about">
        <h2>How it works</h2>
        <ul>
          <li>Every question asks your child to recall or work something out, not just watch (retrieval practice).</li>
          <li>Missed items come back after 10 min, then 1, 3, 7 and 16 days (spaced practice).</li>
          <li>Daily Mix mixes skills together, which helps long-term learning (interleaving).</li>
          <li>Levels go up after 5 of 6 right and down after 2 or more of 4 wrong, keeping success around 80%.</li>
          <li>Mistakes show a worked example, then a retry. Praise is for effort and strategy.</li>
          <li>No timers, ads, leaderboards, or comparisons between children.</li>
        </ul>
      </section>
    </div>
  );
}
