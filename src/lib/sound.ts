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
  /** smikkelen: drie hapjes */
  munch: () => [0, 0.14, 0.28].forEach((t) => tone(220 + Math.random() * 60, t, 0.07, 'triangle', 0.1, 160)),
  /** ting! (oven, wekker) */
  ding: () => {
    tone(1568, 0, 0.5, 'sine', 0.12);
    tone(2349, 0.02, 0.4, 'sine', 0.05);
  },
  /** plopje voor een bolletje ijs of een gewichtje */
  plop: () => tone(300, 0, 0.12, 'sine', 0.14, 140),
  /** knopje van een lamp */
  click: () => tone(1800, 0, 0.03, 'square', 0.04),
  /** een kort deuntje op de piano (pentatonisch, klinkt altijd goed) */
  piano: () => {
    const start = [0, 2, 4, 7, 9][Math.floor(Math.random() * 5)];
    [0, 2, 4, 2, 7].forEach((d, i) => tone(262 * Math.pow(2, ([0, 2, 4, 7, 9, 12, 14, 16][(start + d) % 8] ?? 0) / 12), i * 0.18, 0.4, 'triangle', 0.1));
  },
  /** spetters van de fontein */
  splash: () => [0, 0.08, 0.16, 0.26].forEach((t) => tone(700 + Math.random() * 900, t, 0.08, 'sine', 0.05, 300)),
  /** belletjes in het aquarium */
  bubble: () => [0, 0.15, 0.3].forEach((t) => tone(400 + Math.random() * 200, t, 0.1, 'sine', 0.07, 900)),
};

// ---------- muziekje ----------
// Een rustig, zelfgemaakt deuntje (pentatonisch, dus het klinkt nooit vals).
// Speelt alleen als de ouder het aanzet; zachter dan de geluidjes.
const MELODY = [0, 2, 4, 7, 4, 2, 9, 7, 0, 4, 7, 9, 7, 4, 2, 4];
const CHORDS = [0, 9, 5, 7];
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const BEAT = 0.42; // seconden per tel
let musicTimer: ReturnType<typeof setInterval> | undefined;
let musicGain: GainNode | null = null;
let step = 0;
let nextAt = 0;

function note(semi: number, at: number, dur: number, vol: number, type: OscillatorType) {
  const c = ctx;
  if (!c || !musicGain) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = 261.63 * Math.pow(2, semi / 12);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(musicGain);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function schedule() {
  const c = ctx;
  if (!c) return;
  // Plan steeds een halve seconde vooruit, zodat het niet hapert.
  while (nextAt < c.currentTime + 0.6) {
    const bar = Math.floor(step / 8) % CHORDS.length;
    if (step % 2 === 0) note(MELODY[step % MELODY.length] + 12, nextAt, BEAT * 1.8, 0.5, 'triangle');
    if (step % 8 === 0) {
      note(CHORDS[bar] - 12, nextAt, BEAT * 7, 0.35, 'sine');
      note(CHORDS[bar] - 5, nextAt, BEAT * 7, 0.2, 'sine');
    }
    if (step % 8 === 5) note(SCALE[(step * 3) % SCALE.length] + 12, nextAt, BEAT, 0.18, 'sine');
    step++;
    nextAt += BEAT;
  }
}

export function startMusic() {
  const c = ac();
  if (!c || musicTimer) return;
  musicGain = c.createGain();
  musicGain.gain.value = 0.05;
  musicGain.connect(c.destination);
  nextAt = c.currentTime + 0.1;
  musicTimer = setInterval(schedule, 200);
}

export function stopMusic() {
  clearInterval(musicTimer);
  musicTimer = undefined;
  if (musicGain && ctx) {
    const g = musicGain;
    g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
    setTimeout(() => g.disconnect(), 800);
  }
  musicGain = null;
}

// ---------- voorlezen ----------
// De uitleg kan voorgelezen worden met de stem van de iPad (Nederlands als die er is).
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

function dutchVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === 'nl-NL') ?? voices.find((v) => v.lang.startsWith('nl'));
}

export function speak(text: string) {
  if (!canSpeak || !game.sound) return;
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'nl-NL';
  const voice = dutchVoice();
  if (voice) u.voice = voice;
  u.rate = 0.9;
  s.speak(u);
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel();
}
