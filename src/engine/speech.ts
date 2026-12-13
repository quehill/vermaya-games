/** Text-to-speech using the device's built-in voices, preferring natural-sounding female English voices. */

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

/** Separator for a deliberate pause in spoken text, e.g. syllables "rab | bit". */
export const PAUSE = ' | ';

const PREFS_KEY = 'vermaya-games:voice';

export interface VoicePrefs {
  /** voiceURI of the chosen voice; empty = pick the best automatically. */
  voiceURI: string;
  rate: number;
  pitch: number;
}

const DEFAULT_PREFS: VoicePrefs = { voiceURI: '', rate: 0.9, pitch: 1.05 };

/** Voice choice is per device (each device has different voices), so it lives outside the synced profiles. */
export function getVoicePrefs(): VoicePrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
    return {
      voiceURI: typeof raw.voiceURI === 'string' ? raw.voiceURI : DEFAULT_PREFS.voiceURI,
      rate: typeof raw.rate === 'number' ? Math.min(1.2, Math.max(0.6, raw.rate)) : DEFAULT_PREFS.rate,
      pitch: typeof raw.pitch === 'number' ? Math.min(1.4, Math.max(0.8, raw.pitch)) : DEFAULT_PREFS.pitch,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function setVoicePrefs(p: VoicePrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  } catch {
    // Ignore.
  }
}

// Names of well-known female voices across iOS/macOS, Windows/Edge, Chrome and Android.
const FEMALE = [
  'samantha', 'ava', 'allison', 'susan', 'zoe', 'nicky', 'joelle', 'victoria', 'karen', 'moira', 'tessa', 'fiona',
  'serena', 'kate', 'stephanie', 'aria', 'jenny', 'michelle', 'ana', 'emma', 'sonia', 'libby', 'natasha', 'clara', 'zira',
  'hazel', 'heera', 'female', 'sfg', 'tpf', 'iog', 'tpc', 'cxx', 'google us english',
];
const MALE = ['daniel', 'alex', 'fred', 'guy', 'ryan', 'christopher', 'eric', 'david', 'mark', 'aaron', 'arthur', 'tom', 'male', 'iol', 'iom', 'tpd', 'rjs', 'evan', 'nathan', 'george', 'james', 'roger', 'steffan', 'andrew', 'brian'];
// Novelty voices on Apple devices that children should not hear by default.
const NOVELTY = ['bells', 'boing', 'bubbles', 'cellos', 'whisper', 'zarvox', 'trinoids', 'organ', 'bad news', 'good news', 'jester', 'superstar', 'wobble', 'albert', 'junior', 'ralph', 'kathy', 'fred', 'grandma', 'grandpa', 'eddy', 'flo', 'reed', 'rocko', 'sandy', 'shelley'];

const has = (name: string, words: string[]) => words.some((w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(name));

/** Higher is better: natural/neural quality, US English, female, on-device. */
export function scoreVoice(v: Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>): number {
  const name = v.name.toLowerCase();
  const lang = v.lang.replace('_', '-').toLowerCase();
  if (!lang.startsWith('en')) return -100;
  let s = 0;
  if (lang === 'en-us') s += 20;
  else if (['en-gb', 'en-au', 'en-ca', 'en-ie', 'en-nz'].includes(lang)) s += 8;
  if (/natural|neural|premium/.test(name)) s += 40;
  else if (/enhanced|online|wavenet|studio/.test(name)) s += 25;
  if (has(name, FEMALE)) s += 30;
  if (has(name, MALE)) s -= 30;
  if (has(name, NOVELTY)) s -= 80;
  if (v.localService) s += 3;
  return s;
}

export function englishVoices(): SpeechSynthesisVoice[] {
  if (!canSpeak()) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a) || a.name.localeCompare(b.name));
}

/** Voices load asynchronously on some browsers; resolves once they are available (or after a short wait). */
export function voicesReady(): Promise<SpeechSynthesisVoice[]> {
  if (!canSpeak()) return Promise.resolve([]);
  const now = englishVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(englishVoices());
    window.speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1500);
  });
}

function chooseVoice(onlyLocal = false): SpeechSynthesisVoice | undefined {
  const voices = englishVoices().filter((v) => !onlyLocal || v.localService);
  const { voiceURI } = getVoicePrefs();
  return (voiceURI && !onlyLocal && voices.find((v) => v.voiceURI === voiceURI)) || voices[0];
}

/** Speaks each text in order. Pieces separated by PAUSE are spoken as separate utterances. */
export function speak(...texts: (string | undefined)[]): void {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  const pieces = texts
    .filter((t): t is string => !!t)
    .flatMap((t) => t.split(PAUSE))
    .map((p) => p.trim())
    .filter(Boolean);
  const { rate, pitch } = getVoicePrefs();
  let fellBack = false;
  const say = (i: number, onlyLocal: boolean) => {
    for (let k = i; k < pieces.length; k++) {
      const u = new SpeechSynthesisUtterance(pieces[k]);
      const v = chooseVoice(onlyLocal);
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      } else u.lang = 'en-US';
      u.rate = rate;
      u.pitch = pitch;
      // Online voices (e.g. Edge "Natural", "Google US English") fail when offline: retry on an on-device voice.
      u.onerror = (e) => {
        if (fellBack || e.error === 'canceled' || e.error === 'interrupted' || v?.localService) return;
        fellBack = true;
        window.speechSynthesis.cancel();
        say(k, true);
      };
      window.speechSynthesis.speak(u);
    }
  };
  say(0, false);
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}

/** True on Apple devices, where better voices can be downloaded in Settings. */
export function isApple(): boolean {
  return typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
}
