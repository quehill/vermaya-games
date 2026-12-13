import { useEffect, useRef, useState } from 'preact/hooks';
import { canSpeak, getVoicePrefs, isApple, setVoicePrefs, speak, testSpeech, voicesReady, type VoicePrefs } from '../engine/speech';
import {
  backupFileName,
  exportBackup,
  listSnapshots,
  mergeData,
  parseData,
  requestPersistence,
  storageStatus,
  type StorageStatus,
} from '../engine/storage';
import type { SaveData } from '../engine/types';

const SAMPLE = 'Hi! Which one rhymes with cat? Hat!';

/** Voice and speed for read-aloud. Stored per device, because each device has different voices. */
export function VoiceSettings() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [prefs, setPrefs] = useState<VoicePrefs>(getVoicePrefs);
  const [check, setCheck] = useState('');

  useEffect(() => {
    voicesReady().then(setVoices);
  }, []);

  if (!canSpeak()) return <p class="muted small">This device can't read aloud in the browser, so listening games are hidden.</p>;

  function update(p: Partial<VoicePrefs>) {
    const next = { ...prefs, ...p };
    setPrefs(next);
    setVoicePrefs(next);
    speak(SAMPLE);
  }

  const best = voices[0];
  return (
    <div class="settings">
      <label>
        Voice
        <select value={prefs.voiceURI} onChange={(e) => update({ voiceURI: (e.target as HTMLSelectElement).value })}>
          <option value="">Best available{best ? ` (${shortName(best)})` : ''}</option>
          {voices.map((v) => (
            <option value={v.voiceURI}>
              {shortName(v)} · {v.lang}
              {v.localService ? '' : ' · online'}
            </option>
          ))}
        </select>
      </label>
      <label>
        Speed
        <select value={String(prefs.rate)} onChange={(e) => update({ rate: Number((e.target as HTMLSelectElement).value) })}>
          <option value="0.75">Slow</option>
          <option value="0.9">Normal</option>
          <option value="1">A bit faster</option>
        </select>
      </label>
      <div class="actions wrap">
        <button
          class="btn"
          onClick={async () => {
            setCheck('Listening…');
            const ok = await testSpeech(SAMPLE);
            setCheck(
              ok
                ? '✅ Speech is working.'
                : isApple()
                  ? '⚠️ No sound started. Check that the volume is up, then try again. If it is still quiet, pick “Best available” or another voice.'
                  : '⚠️ No sound started. Check the volume and the text-to-speech settings on this device.',
            );
          }}
        >
          ▶ Test voice
        </button>
      </div>
      {check ? <p class="muted small">{check}</p> : null}
      {!voices.length ? <p class="muted small">This device didn't list its voices, so the system voice is used.</p> : null}
      <p class="muted small">
        {isApple()
          ? 'For a more natural voice on iPhone/iPad: Settings › Accessibility › Spoken Content › Voices › English, download a voice marked “Enhanced” or “Premium” (e.g. Ava or Zoe), then reopen this app and pick it here. If there is no sound, turn the volume up and turn off Silent mode (side switch or Control Center).'
          : 'For a more natural voice on Android: Settings › System › Languages › Text-to-speech, choose Speech Services by Google and install the English (US) voice data, then reopen this app. On Windows, Edge offers “Natural” voices (they need internet; the app falls back to an on-device voice offline).'}
      </p>
    </div>
  );
}

const shortName = (v: SpeechSynthesisVoice) => v.name.replace(/^(Microsoft|Google)\s+/, '').replace(/\s*-\s*English.*$/, '');

/** Where progress is saved, backups (share/download), merge-import and daily restore points. */
export function BackupSettings({ data, onReplaceData }: { data: SaveData; onReplaceData: (d: SaveData) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<StorageStatus | null>(null);
  const [snapshots, setSnapshots] = useState<{ day: string; data: SaveData }[]>([]);
  const [message, setMessage] = useState('');
  const now = Date.now();

  useEffect(() => {
    requestPersistence().then(() => storageStatus().then(setStatus));
    listSnapshots().then(setSnapshots);
  }, []);

  const daysSinceBackup = data.lastBackupAt ? Math.floor((now - data.lastBackupAt) / 86400000) : null;

  async function backUp() {
    if (await exportBackup(data, backupFileName(now))) {
      onReplaceData({ ...data, lastBackupAt: Date.now() });
      setMessage('Backup saved. Keep it somewhere safe, like Files, Google Drive or email.');
    }
  }

  async function importFile(file: File) {
    const parsed = parseData(await file.text());
    if (!parsed) {
      setMessage('That file is not a Vermaya Games backup.');
      return;
    }
    const r = mergeData(data, parsed);
    const parts = [
      r.added.length ? `add ${r.added.join(', ')}` : '',
      r.updated.length ? `update ${r.updated.join(', ')} with newer progress` : '',
      r.kept.length ? `keep ${r.kept.join(', ')} (this device is newer)` : '',
    ].filter(Boolean);
    if (!r.added.length && !r.updated.length) {
      setMessage(`Nothing to import: everyone on this device is already up to date${r.kept.length ? ` (${r.kept.join(', ')})` : ''}.`);
      return;
    }
    if (confirm(`From this backup: ${parts.join('; ')}. Players only on this device are kept. Continue?`)) {
      onReplaceData(r.data);
      setMessage('Backup imported.');
    }
  }

  function restore(s: { day: string; data: SaveData }) {
    const names = s.data.profiles.map((p) => p.name).join(', ');
    if (confirm(`Go back to how things were on ${s.day} (${names})? Progress made after that day is lost.`)) {
      onReplaceData(s.data);
      setMessage(`Restored ${s.day}.`);
    }
  }

  return (
    <div class="settings">
      <ul class="status-list">
        <li>{status?.installed ? '✅ Installed on the home screen' : '⚠️ Not installed. Use “Add to Home Screen” so the browser keeps your data.'}</li>
        <li>
          {status?.persisted
            ? '✅ Storage is protected from automatic clean-up'
            : status?.persisted === false
              ? '⚠️ The browser may clear storage when space runs low. Installing the app helps.'
              : 'ℹ️ Storage protection is not reported on this browser.'}
        </li>
        <li>✅ Saved on this device twice (two separate stores), with a daily restore point</li>
        <li>
          {daysSinceBackup === null
            ? '⚠️ No backup file yet'
            : daysSinceBackup > 14
              ? `⚠️ Last backup ${daysSinceBackup} days ago`
              : `✅ Last backup ${daysSinceBackup === 0 ? 'today' : `${daysSinceBackup} day(s) ago`}`}
        </li>
      </ul>
      <div class="actions wrap">
        <button class="btn" onClick={backUp} disabled={!data.profiles.length}>
          ⬇ Back up everyone
        </button>
        <button class="btn" onClick={() => fileRef.current?.click()}>
          ⬆ Import a backup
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
      {snapshots.length ? (
        <details>
          <summary>Restore points ({snapshots.length})</summary>
          <div class="actions wrap">
            {snapshots.map((s) => (
              <button class="btn" onClick={() => restore(s)}>
                ↺ {s.day}
              </button>
            ))}
          </div>
        </details>
      ) : null}
      <p class="muted small">
        Importing merges: each player keeps whichever copy was played most recently, and nobody is deleted. To move a child to
        another device, use “Back up” on their card and import that file on the other device.
      </p>
    </div>
  );
}
