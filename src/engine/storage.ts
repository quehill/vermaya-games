import type { Grade, Profile, SaveData } from './types';

export const STORAGE_KEY = 'vermaya-games:v1';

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
    settings: { phonicsAudio: false, dailyLimitMin: 0 },
    usage: { day: todayKey(now), seconds: 0 },
    sessions: [],
  };
}

/** Fills in defaults so older/partial/imported data is always safe to use. */
export function normalizeProfile(raw: unknown): Profile | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<Profile>;
  if (typeof r.id !== 'string' || typeof r.name !== 'string') return null;
  const grade = [0, 1, 2, 3].includes(r.grade as number) ? (r.grade as Grade) : 0;
  return {
    id: r.id,
    name: r.name.slice(0, 30),
    avatar: typeof r.avatar === 'string' ? r.avatar : '🙂',
    grade,
    createdAt: typeof r.createdAt === 'number' ? r.createdAt : Date.now(),
    stars: typeof r.stars === 'number' ? r.stars : 0,
    games: r.games && typeof r.games === 'object' ? r.games : {},
    reviews: r.reviews && typeof r.reviews === 'object' ? r.reviews : {},
    settings: {
      phonicsAudio: !!r.settings?.phonicsAudio,
      dailyLimitMin: typeof r.settings?.dailyLimitMin === 'number' ? r.settings.dailyLimitMin : 0,
    },
    usage:
      r.usage && typeof r.usage.day === 'string' && typeof r.usage.seconds === 'number'
        ? r.usage
        : { day: todayKey(), seconds: 0 },
    sessions: Array.isArray(r.sessions) ? r.sessions.slice(-50) : [],
  };
}

export function parseData(text: string | null): SaveData | null {
  if (!text) return null;
  try {
    const raw = JSON.parse(text);
    if (!raw || raw.version !== 1 || !Array.isArray(raw.profiles)) return null;
    const profiles = raw.profiles.map(normalizeProfile).filter((p: Profile | null): p is Profile => p !== null);
    return { version: 1, profiles, lastProfileId: typeof raw.lastProfileId === 'string' ? raw.lastProfileId : undefined };
  } catch {
    return null;
  }
}

export function loadData(): SaveData {
  try {
    return parseData(localStorage.getItem(STORAGE_KEY)) ?? emptyData();
  } catch {
    return emptyData();
  }
}

export function saveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or unavailable (e.g. private mode); keep playing in memory.
  }
}

/** Ask the browser not to evict our data (helps on iOS / when storage is low). */
export function requestPersistence(): void {
  try {
    navigator.storage?.persist?.();
  } catch {
    // Not supported.
  }
}

export function downloadBackup(data: SaveData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vermaya-games-backup-${todayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
