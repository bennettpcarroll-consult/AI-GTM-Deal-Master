import { archetypeForRole, type RoleArchetype } from '@/lib/role-archetypes';

export interface VoiceProfile {
  archetype: RoleArchetype;
  tone: string;
  pitch: number;
  rate: number;
}

/**
 * Role-aligned vocal personas across all 8 buyer archetypes.
 * Used both by the build-time batch TTS generator and the client-side AudioDirector fallback.
 */
export const VOICE_PROFILE: Record<RoleArchetype, VoiceProfile> = {
  finance: { archetype: 'finance', tone: 'Measured, crisp, numbers-first', pitch: 0.92, rate: 0.96 },
  risk: { archetype: 'risk', tone: 'Alert, precise, skeptical', pitch: 0.96, rate: 1.0 },
  legal: { archetype: 'legal', tone: 'Deliberate, calm, formal', pitch: 0.9, rate: 0.92 },
  tech: { archetype: 'tech', tone: 'Analytical, brisk, direct', pitch: 1.02, rate: 1.04 },
  ops: { archetype: 'ops', tone: 'Grounded, practical, steady', pitch: 0.95, rate: 0.98 },
  innovation: { archetype: 'innovation', tone: 'Energetic, forward-leaning', pitch: 1.06, rate: 1.05 },
  executive: { archetype: 'executive', tone: 'Authoritative, warm, concise', pitch: 0.88, rate: 0.94 },
  gtm: { archetype: 'gtm', tone: 'Dynamic, commercial, fast', pitch: 1.04, rate: 1.02 }
};

export function voiceProfileForRole(role: string): VoiceProfile {
  return VOICE_PROFILE[archetypeForRole(role)];
}

/**
 * A distinct system voice per person (Round 7, B-017): every buyer used to speak through the one default voice with a
 * small pitch change. English voices only; a voice whose name marks it female or male is matched to the face; the
 * speaker's role picks one from what is left, so the same person keeps the same voice all meeting.
 */
const FEMININE_VOICE = /female|woman|samantha|victoria|karen|moira|tessa|fiona|serena|susan|zira|hazel|libby|sonia|aria|jenny/i;
const MASCULINE_VOICE = /\bmale\b|\bman\b|daniel|alex|fred|oliver|thomas|arthur|david|mark|george|ryan|guy|rishi/i;

export function pickVoice<V extends { name: string; lang: string }>(voices: V[], speakerRole: string, gender?: 'feminine' | 'masculine'): V | undefined {
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'));
  if (english.length === 0) return undefined;
  const marked = gender ? english.filter((voice) => (gender === 'feminine' ? FEMININE_VOICE : MASCULINE_VOICE).test(voice.name)) : [];
  const pool = marked.length > 0 ? marked : english;
  let hash = 0;
  for (const char of speakerRole) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return pool[hash % pool.length];
}

/** Paths with recorded clips in `public/audio/d<n>/<beat id>.mp3` (tier 1). Every other path uses the role's voice. */
export const CLIP_PATHS = new Set(['agentic_harness__banking_fsi']);

/** Spoken buyer lines are off (Benney, 2026-12-13: robotic, adds no value). Room sounds stay on the sound switch. */
export const VOICE_ON = false;

export class AudioDirector {
  private audioEl: HTMLAudioElement | null = null;
  private onSpeakingChange?: (speaking: boolean) => void;

  constructor(onSpeakingChange?: (speaking: boolean) => void) {
    this.onSpeakingChange = onSpeakingChange;
  }

  stop() {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.onSpeakingChange?.(false);
  }

  async playTurn({
    drillId,
    beatId,
    text,
    speakerRole,
    enabled,
    speed = 1,
    gender
  }: {
    drillId: string;
    beatId: string;
    text: string;
    speakerRole: string;
    enabled: boolean;
    speed?: 1 | 1.25;
    /** The face's presentation, from the one cast: the spoken voice matches the portrait (Round 7, B-017). */
    gender?: 'feminine' | 'masculine';
  }) {
    this.stop();
    if (!VOICE_ON || !enabled || !text.trim() || typeof window === 'undefined') return;

    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
    const clipUrl = `${base}/audio/${drillId}/${beatId}.mp3`;

    // Try pre-baked executive clip first; fall back to role-tuned Web Speech if not yet baked. No clip: no lookup.
    if (drillId) try {
      const res = await fetch(clipUrl, { method: 'HEAD' });
      if (res.ok) {
        const el = new Audio(clipUrl);
        el.playbackRate = speed;
        this.audioEl = el;
        el.onended = () => this.onSpeakingChange?.(false);
        el.onerror = () => this.onSpeakingChange?.(false);
        this.onSpeakingChange?.(true);
        await el.play();
        return;
      }
    } catch {
      // Fall through to Web Speech synthesis
    }

    if ('speechSynthesis' in window) {
      const profile = voiceProfileForRole(speakerRole);
      const utter = new SpeechSynthesisUtterance(text);
      utter.pitch = profile.pitch;
      utter.rate = profile.rate * speed;
      const voice = pickVoice(window.speechSynthesis.getVoices(), speakerRole, gender);
      if (voice) utter.voice = voice;
      utter.onstart = () => this.onSpeakingChange?.(true);
      utter.onend = () => this.onSpeakingChange?.(false);
      utter.onerror = () => this.onSpeakingChange?.(false);
      window.speechSynthesis.speak(utter);
    }
  }
}
