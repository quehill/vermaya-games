import { useMemo, useState } from 'preact/hooks';
import { dueReviews, getProgress, setLevel } from '../engine/adaptive';
import { canSpeak } from '../engine/speech';
import { backupFileName, exportBackup, minutesToday } from '../engine/storage';
import { BackupSettings, VoiceSettings } from './DeviceSettings';
import type { Grade, Profile, SaveData } from '../engine/types';
import { GAMES, SUBJECTS } from '../games';
import { GRADE_NAMES } from './Profiles';
import { AvatarHead } from '../rewards/Avatar';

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
  const now = Date.now();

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
            <AvatarHead look={p.home.look} size={40} />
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
                checked={p.settings.readAloud}
                disabled={!canSpeak()}
                onChange={(e) =>
                  onUpdateProfile(p.id, (x) => ({
                    ...x,
                    settings: { ...x.settings, readAloud: (e.target as HTMLInputElement).checked },
                  }))
                }
              />
              🗣️ Read questions aloud (for children still learning to read)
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
              🔊 Say the target word in reading & spelling games (a hint)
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
            <button class="btn" onClick={() => exportBackup({ version: 1, profiles: [p] }, backupFileName(Date.now(), p.name))}>
              ⬇ Back up {p.name}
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
        </div>
      </section>

      <section class="card">
        <h2>💾 Saving & backups</h2>
        <BackupSettings data={data} onReplaceData={onReplaceData} />
        <p class="muted small">Progress stays on this device. Nothing is sent anywhere unless you share a backup file yourself.</p>
      </section>

      <section class="card">
        <h2>🗣️ Voice on this device</h2>
        <VoiceSettings />
      </section>

      <section class="card about">
        <h2>How it works</h2>
        <ul>
          <li>Every question asks your child to recall or work something out, not just watch (retrieval practice).</li>
          <li>
            Each skill is practiced several ways (count it, compare it, build it, hear it), so children learn the idea rather than
            one question type. New rounds favour questions your child has not seen lately.
          </li>
          <li>
            Listening games build sound awareness (rhymes, syllables, first and last sounds), which matters a lot for learning to
            read. Turn on "Read questions aloud" for children who are not reading yet.
          </li>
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
