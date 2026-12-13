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
  const voices = englishVoices().filter((v) => (!onlyLocal || v.localService) && !badVoices.has(v.voiceURI));
  const { voiceURI } = getVoicePrefs();
  return (voiceURI && !onlyLocal && voices.find((v) => v.voiceURI === voiceURI)) || voices[0];
}

/** Utterances kept alive until they finish (Safari/Chrome can garbage-collect them mid-speech). */
const live = new Set<SpeechSynthesisUtterance>();
let pendingTimer: ReturnType<typeof setTimeout> | undefined;
let watchdog: ReturnType<typeof setTimeout> | undefined;
let unlocked = false;
/** Voices that turned out silent or broken on this device during this session. */
const badVoices = new Set<string>();

/**
 * iOS only lets a page speak after speech was started inside a tap. Call this from a tap handler
 * (it is also wired to the first touch anywhere by installSpeechUnlock). It also switches the
 * audio session to "playback" so the ring/silent switch doesn't mute speech.
 */
export function unlockSpeech(): void {
  if (unlocked || !canSpeak()) return;
  unlocked = true;
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch {
    // Not supported.
  }
  try {
    // A tiny silent clip moves older iOS versions to the playback audio category too.
    const a = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');
    a.setAttribute('playsinline', '');
    a.play().catch(() => {});
  } catch {
    // Ignore.
  }
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

/** Unlocks speech on the first tap anywhere, and un-sticks it when the app comes back from the background. */
export function installSpeechUnlock(): void {
  if (!canSpeak()) return;
  const once = () => {
    unlockSpeech();
    document.removeEventListener('pointerdown', once, true);
    document.removeEventListener('touchend', once, true);
    document.removeEventListener('click', once, true);
  };
  document.addEventListener('pointerdown', once, true);
  document.addEventListener('touchend', once, true);
  document.addEventListener('click', once, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.speechSynthesis.cancel();
    else window.speechSynthesis.resume();
  });
  // Some browsers only fill the voice list after this is called once.
  window.speechSynthesis.getVoices();
}

/** Speaks each text in order. Pieces separated by PAUSE are spoken as separate utterances. */
export function speak(...texts: (string | undefined)[]): void {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  const pieces = texts
    .filter((t): t is string => !!t)
    .flatMap((t) => t.split(PAUSE))
    .map((p) => p.trim())
    .filter(Boolean);
  if (pendingTimer) clearTimeout(pendingTimer);
  if (watchdog) clearTimeout(watchdog);
  if (!pieces.length) {
    synth.cancel();
    return;
  }
  const { rate, pitch } = getVoicePrefs();
  let retried = false;
  const say = (i: number, mode: 'chosen' | 'local' | 'default') => {
    synth.resume();
    let started = false;
    for (let k = i; k < pieces.length; k++) {
      const u = new SpeechSynthesisUtterance(pieces[k]);
      const v = mode === 'default' ? undefined : chooseVoice(mode === 'local');
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      } else u.lang = 'en-US';
      u.rate = rate;
      u.pitch = pitch;
      live.add(u);
      u.onstart = () => {
        started = true;
      };
      u.onend = () => live.delete(u);
      // Online voices (e.g. Edge "Natural") fail offline; some listed iOS voices aren't installed. Retry once.
      u.onerror = (e) => {
        live.delete(u);
        if (retried || e.error === 'canceled' || e.error === 'interrupted') return;
        retried = true;
        if (v) badVoices.add(v.voiceURI);
        synth.cancel();
        say(k, v?.localService ? 'default' : 'local');
      };
      synth.speak(u);
      if (k === i) {
        const first = v;
        watchdog = setTimeout(() => {
          // Nothing started: the voice is silent on this device. Use the system default instead.
          if (started || retried || synth.speaking) return;
          retried = true;
          // Before the first tap iOS blocks all speech; that says nothing about the voice.
          if (first && unlocked) badVoices.add(first.voiceURI);
          synth.cancel();
          say(i, 'default');
        }, 1500);
      }
    }
  };
  if (synth.speaking || synth.pending) {
    // Safari drops an utterance queued right after cancel(); give it a moment.
    synth.cancel();
    pendingTimer = setTimeout(() => say(0, 'chosen'), 120);
  } else say(0, 'chosen');
}

export function stopSpeaking(): void {
  if (pendingTimer) clearTimeout(pendingTimer);
  if (watchdog) clearTimeout(watchdog);
  if (canSpeak()) window.speechSynthesis.cancel();
}

/** Says a sample and reports whether speech actually started (for the grown-ups voice check). */
export function testSpeech(text: string): Promise<boolean> {
  if (!canSpeak()) return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    const synth = window.speechSynthesis;
    unlockSpeech();
    speak(text);
    const t0 = Date.now();
    const poll = setInterval(() => {
      if (synth.speaking) {
        clearInterval(poll);
        finish(true);
      } else if (Date.now() - t0 > 4000) {
        clearInterval(poll);
        finish(false);
      }
    }, 100);
  });
}

/** True on Apple devices, where better voices can be downloaded in Settings. */
export function isApple(): boolean {
  return typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
}
