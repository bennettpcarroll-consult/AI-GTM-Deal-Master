'use client';

import { MOTION } from '@/lib/tokens';

/**
 * Quiet, synthesized feedback: a soft tick when a move lands, a low note and a short buzz on a
 * miss, and a two-note deal bell when the forecast moves up. No audio files, nothing loud, and
 * it is skipped entirely when the learner turns sound off in Settings.
 */
export type Cue = 'tick' | 'miss' | 'bell' | 'tension' | 'stamp';

let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    context ??= new Ctor();
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

function tone(ctx: AudioContext, frequency: number, start: number, length: number, volume: number, type: OscillatorType = 'sine') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length + 0.02);
}

const HAPTIC_PATTERN: Record<Cue, number | number[]> = {
  tick: 8,
  miss: [18, 24, 18],
  bell: [12, 30, 24],
  tension: 25,
  stamp: 30
};

export function play(cue: Cue, enabled: boolean): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(HAPTIC_PATTERN[cue]);
    } catch {
      // Some browsers refuse vibration without a gesture. The sound still plays.
    }
  }
  const ctx = audio();
  if (!ctx) return;
  if (cue === 'tick') tone(ctx, 880, 0, 0.09, 0.05, 'triangle');
  if (cue === 'miss') tone(ctx, 196, 0, 0.18, 0.05, 'sine');
  if (cue === 'bell') {
    tone(ctx, 1046.5, 0, 0.9, 0.07, 'sine');
    tone(ctx, 1568, 0.12, 1.1, 0.05, 'sine');
  }
  // The stamp hits the paper as its animation lands: a low knock with no ring to it.
  if (cue === 'stamp') {
    tone(ctx, 92.5, MOTION.dur.scene / 2000, 0.16, 0.09, 'triangle');
  }
  if (cue === 'tension') {
    tone(ctx, 130.8, 0, 0.28, 0.04, 'triangle');
  }
}
