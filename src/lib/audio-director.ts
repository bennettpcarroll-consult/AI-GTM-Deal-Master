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

/** Paths with recorded clips in `public/audio/d<n>/<beat id>.mp3` (tier 1). Every other path uses the role's voice. */
export const CLIP_PATHS = new Set(['agentic_harness__banking_fsi']);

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
    speed = 1
  }: {
    drillId: string;
    beatId: string;
    text: string;
    speakerRole: string;
    enabled: boolean;
    speed?: 1 | 1.25;
  }) {
    this.stop();
    if (!enabled || !text.trim() || typeof window === 'undefined') return;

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
      utter.onstart = () => this.onSpeakingChange?.(true);
      utter.onend = () => this.onSpeakingChange?.(false);
      utter.onerror = () => this.onSpeakingChange?.(false);
      window.speechSynthesis.speak(utter);
    }
  }
}
