// Kleine geluidjes, live gemaakt met Web Audio: geen bestanden nodig, en ze
// laden dus meteen. iOS staat geluid pas toe na de eerste aanraking.
import { game } from './game.svelte';

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ac();
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'sine', vol = 0.16, slideTo?: number) {
  const c = ac();
  if (!c || !game.sound) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  key: () => tone(660, 0, 0.06, 'triangle', 0.08),
  correct: () => {
    tone(784, 0, 0.12, 'triangle');
    tone(1175, 0.09, 0.2, 'triangle');
  },
  coin: () => {
    tone(1319, 0, 0.08, 'square', 0.05);
    tone(1976, 0.07, 0.22, 'square', 0.05);
  },
  wrong: () => tone(330, 0, 0.25, 'sine', 0.12, 262),
  squeak: () => {
    const base = 900 + Math.random() * 500;
    tone(base, 0, 0.12, 'sine', 0.12, base * 1.5);
    tone(base * 1.2, 0.1, 0.1, 'sine', 0.08, base * 1.7);
  },
  fanfare: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25, 'triangle', 0.14));
    tone(1319, 0.48, 0.5, 'triangle', 0.12);
  },
  pop: () => tone(520, 0, 0.09, 'sine', 0.12, 900),
};
