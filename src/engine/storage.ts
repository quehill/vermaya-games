import { normalizeHome } from '../rewards/home';
import { idbGet, idbKeys, idbDelete, idbSet } from './idb';
import type { Grade, Profile, SaveData } from './types';

export const STORAGE_KEY = 'vermaya-games:v1';
const IDB_KEY = 'save';
const SNAPSHOT_PREFIX = 'snapshot:';
/** Daily snapshots kept in IndexedDB so a bad save or accidental reset can be undone. */
export const MAX_SNAPSHOTS = 14;

export function emptyData(): SaveData {
  return { version: 1, profiles: [] };
}

export function todayKey(now: number = Date.now()): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function newProfile(name: string, avatar: string, grade: Grade, now: number = Date.now()): Profile {
  return {
    id: `p${now.toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
    name,
    avatar,
    grade,
    createdAt: now,
    stars: 0,
    games: {},
    reviews: {},
    settings: { phonicsAudio: false, readAloud: grade <= 1, dailyLimitMin: 0 },
    usage: { day: todayKey(now), seconds: 0 },
    sessions: [],
    home: normalizeHome(undefined),
    updatedAt: now,
  };
}

/** Fills in defaults so older/partial/imported data is always safe to use. */
export function normalizeProfile(raw: unknown): Profile | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<Profile>;
  if (typeof r.id !== 'string' || typeof r.name !== 'string') return null;
  const grade = [0, 1, 2, 3].includes(r.grade as number) ? (r.grade as Grade) : 0;
  const createdAt = typeof r.createdAt === 'number' ? r.createdAt : Date.now();
  return {
    id: r.id,
    name: r.name.slice(0, 30),
    avatar: typeof r.avatar === 'string' ? r.avatar : '🙂',
    grade,
    createdAt,
    stars: typeof r.stars === 'number' && r.stars >= 0 ? r.stars : 0,
    games: r.games && typeof r.games === 'object' ? r.games : {},
    reviews: r.reviews && typeof r.reviews === 'object' ? r.reviews : {},
    settings: {
      phonicsAudio: !!r.settings?.phonicsAudio,
      readAloud: typeof r.settings?.readAloud === 'boolean' ? r.settings.readAloud : grade <= 1,
      dailyLimitMin: typeof r.settings?.dailyLimitMin === 'number' ? r.settings.dailyLimitMin : 0,
    },
    usage:
      r.usage && typeof r.usage.day === 'string' && typeof r.usage.seconds === 'number'
        ? r.usage
        : { day: todayKey(), seconds: 0 },
    sessions: Array.isArray(r.sessions) ? r.sessions.slice(-50) : [],
    home: normalizeHome(r.home),
    updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : createdAt,
  };
}

export function parseData(text: string | null): SaveData | null {
  if (!text) return null;
  try {
    return normalizeData(JSON.parse(text));
  } catch {
    return null;
  }
}

function normalizeData(raw: unknown): SaveData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<SaveData>;
  if (r.version !== 1 || !Array.isArray(r.profiles)) return null;
  const profiles = r.profiles.map(normalizeProfile).filter((p): p is Profile => p !== null);
  const out: SaveData = { version: 1, profiles };
  if (typeof r.lastProfileId === 'string') out.lastProfileId = r.lastProfileId;
  if (typeof r.savedAt === 'number') out.savedAt = r.savedAt;
  if (typeof r.lastBackupAt === 'number') out.lastBackupAt = r.lastBackupAt;
  return out;
}

export function loadData(): SaveData {
  try {
    return parseData(localStorage.getItem(STORAGE_KEY)) ?? emptyData();
  } catch {
    return emptyData();
  }
}

/**
 * Saves to localStorage (fast, synchronous) and mirrors to IndexedDB, plus one snapshot per day.
 * Two copies means a cleared or corrupted localStorage can be recovered on the next start.
 */
export function saveData(data: SaveData, now: number = Date.now()): void {
  const stamped = { ...data, savedAt: now };
  const json = JSON.stringify(stamped);
  try {
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // Storage full or unavailable (e.g. private mode); the IndexedDB copy may still work.
  }
  if (!data.profiles.length) return;
  idbSet(IDB_KEY, json)
    .then(() => idbSet(`${SNAPSHOT_PREFIX}${dayStamp(now)}`, json))
    .then(pruneSnapshots)
    .catch(() => {});
}

const dayStamp = (now: number) => new Date(now).toISOString().slice(0, 10);

/** Forget the IndexedDB copy (used when a grown-up deletes every player on purpose). */
export function clearMirror(): Promise<void> {
  return idbDelete(IDB_KEY).catch(() => {});
}

async function pruneSnapshots(): Promise<void> {
  const keys = (await idbKeys()).map(String).filter((k) => k.startsWith(SNAPSHOT_PREFIX)).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_SNAPSHOTS))) await idbDelete(k);
}

/**
 * On start-up: if the IndexedDB copy is newer than localStorage (or localStorage was wiped),
 * returns it so the app can switch to it. Returns null when localStorage is already current.
 */
export async function recoverData(current: SaveData): Promise<SaveData | null> {
  try {
    const stored = parseData((await idbGet<string>(IDB_KEY)) ?? null);
    if (!stored || !stored.profiles.length) return null;
    if ((stored.savedAt ?? 0) > (current.savedAt ?? 0) || !current.profiles.length) return stored;
  } catch {
    // IndexedDB unavailable.
  }
  return null;
}

export async function listSnapshots(): Promise<{ day: string; data: SaveData }[]> {
  try {
    const keys = (await idbKeys()).map(String).filter((k) => k.startsWith(SNAPSHOT_PREFIX)).sort().reverse();
    const out = [];
    for (const k of keys) {
      const data = parseData((await idbGet<string>(k)) ?? null);
      if (data) out.push({ day: k.slice(SNAPSHOT_PREFIX.length), data });
    }
    return out;
  } catch {
    return [];
  }
}

/** Ask the browser not to evict our data (helps on iOS / when storage is low). */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (await navigator.storage?.persisted?.()) return true;
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}

export interface StorageStatus {
  persisted: boolean | null;
  installed: boolean;
  usedKB: number | null;
}

export async function storageStatus(): Promise<StorageStatus> {
  let persisted: boolean | null = null;
  let usedKB: number | null = null;
  try {
    persisted = (await navigator.storage?.persisted?.()) ?? null;
    const est = await navigator.storage?.estimate?.();
    if (est?.usage !== undefined) usedKB = Math.round(est.usage / 1024);
  } catch {
    // Not supported.
  }
  const installed =
    window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return { persisted, installed, usedKB };
}

export function backupFileName(now: number = Date.now(), who?: string): string {
  return `vermaya-games-${who ? `${who.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-` : ''}backup-${todayKey(now)}.json`;
}

/**
 * Exports a backup. On phones this opens the share sheet (Save to Files, Google Drive, AirDrop, email);
 * elsewhere it downloads a file. Resolves to true when the backup was handed off.
 */
export async function exportBackup(data: SaveData, fileName: string = backupFileName()): Promise<boolean> {
  const json = JSON.stringify({ ...data, savedAt: Date.now() }, null, 2);
  const file = typeof File !== 'undefined' ? new File([json], fileName, { type: 'application/json' }) : null;
  try {
    if (file && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Vermaya Games backup' });
      return true;
    }
  } catch (e) {
    if ((e as DOMException)?.name === 'AbortError') return false;
    // Fall through to download.
  }
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export interface MergeResult {
  data: SaveData;
  added: string[];
  updated: string[];
  kept: string[];
}

/**
 * Merges a backup into the current data. Players are matched by id; the copy changed most recently wins.
 * Players only on this device are kept, so importing never deletes anyone.
 */
export function mergeData(current: SaveData, incoming: SaveData): MergeResult {
  const added: string[] = [];
  const updated: string[] = [];
  const kept: string[] = [];
  const profiles = current.profiles.slice();
  for (const p of incoming.profiles) {
    const i = profiles.findIndex((x) => x.id === p.id);
    if (i === -1) {
      profiles.push(p);
      added.push(p.name);
    } else if (p.updatedAt > profiles[i].updatedAt) {
      profiles[i] = p;
      updated.push(p.name);
    } else kept.push(p.name);
  }
  return { data: { ...current, profiles }, added, updated, kept };
}

export function addUsage(profile: Profile, seconds: number, now: number = Date.now()): Profile {
  const day = todayKey(now);
  const base = profile.usage.day === day ? profile.usage.seconds : 0;
  profile.usage = { day, seconds: base + seconds };
  return profile;
}

export function minutesToday(profile: Profile, now: number = Date.now()): number {
  return profile.usage.day === todayKey(now) ? Math.floor(profile.usage.seconds / 60) : 0;
}

export function overLimit(profile: Profile, now: number = Date.now()): boolean {
  const limit = profile.settings.dailyLimitMin;
  return limit > 0 && minutesToday(profile, now) >= limit;
}
