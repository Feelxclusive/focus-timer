"use client";

/**
 * Optional sound feedback, fully synthesized via WebAudio (no assets, works
 * offline). Toggled in settings; state cached in localStorage for sync reads.
 */

const KEY = "dart-scorer.sound";

export function soundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(KEY) !== "off";
}

export function setSoundEnabled(on: boolean) {
  window.localStorage.setItem(KEY, on ? "on" : "off");
}

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function blip(freq: number, durMs: number, type: OscillatorType = "square", gain = 0.06, delayMs = 0) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delayMs / 1000;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + durMs / 1000 + 0.02);
}

export const sfx = {
  tap() {
    if (soundEnabled()) blip(660, 50, "square", 0.04);
  },
  score() {
    if (soundEnabled()) blip(440, 70);
  },
  highScore() {
    if (!soundEnabled()) return;
    blip(523, 90);
    blip(659, 90, "square", 0.06, 90);
    blip(784, 140, "square", 0.06, 180);
  },
  bust() {
    if (!soundEnabled()) return;
    blip(220, 180, "sawtooth", 0.07);
    blip(160, 240, "sawtooth", 0.07, 120);
  },
  gameShot(winnerName?: string) {
    if (!soundEnabled()) return;
    blip(523, 120);
    blip(659, 120, "square", 0.06, 130);
    blip(784, 120, "square", 0.06, 260);
    blip(1047, 260, "square", 0.07, 390);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(winnerName ? `Game shot! ${winnerName}!` : "Game shot!");
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    }
  },
};
