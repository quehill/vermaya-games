import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

// A fake speech engine standing in for the browser's (vitest runs in Node).
class FakeUtterance {
  voice: { voiceURI: string } | null = null;
  lang = '';
  rate = 1;
  pitch = 1;
  volume = 1;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  constructor(public text: string) {}
}
const spoken: FakeUtterance[] = [];
const synth = {
  speaking: false,
  pending: false,
  speak: (u: FakeUtterance) => spoken.push(u),
  cancel: vi.fn(),
  resume: vi.fn(),
  getVoices: () => [{ name: 'Ava (Premium)', lang: 'en-US', localService: true, voiceURI: 'ava' }],
  addEventListener: () => {},
};

let speech: typeof import('./speech');

beforeAll(async () => {
  vi.stubGlobal('window', { speechSynthesis: synth });
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
  vi.stubGlobal('Audio', class { setAttribute() {} play() { return Promise.resolve(); } });
  vi.stubGlobal('navigator', { userAgent: 'iPhone' });
  speech = await import('./speech');
});

afterEach(() => {
  spoken.length = 0;
  synth.speaking = false;
  vi.useRealTimers();
});

describe('speech on iOS', () => {
  it('waits briefly after cancelling, because Safari drops speech queued right after cancel()', () => {
    vi.useFakeTimers();
    synth.speaking = true;
    speech.speak('hello');
    expect(synth.cancel).toHaveBeenCalled();
    expect(spoken).toHaveLength(0);
    synth.speaking = false;
    vi.advanceTimersByTime(150);
    expect(spoken.map((u) => u.text)).toEqual(['hello']);
  });

  it('switches to the system voice when the chosen voice stays silent', () => {
    vi.useFakeTimers();
    speech.unlockSpeech();
    spoken.length = 0;
    speech.speak('cat');
    expect(spoken[0].voice?.voiceURI).toBe('ava');
    vi.advanceTimersByTime(1600);
    expect(spoken).toHaveLength(2);
    expect(spoken[1].voice).toBeNull();
    // The silent voice is skipped from now on.
    speech.speak('hat');
    expect(spoken[2].voice).toBeNull();
  });
});
