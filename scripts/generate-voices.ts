import fs from 'node:fs';
import path from 'node:path';
import '../src/lib/curriculum/full';
import { loadCurriculum } from '../src/lib/curriculum/load';
import { archetypeForRole, type RoleArchetype } from '../src/lib/role-archetypes';

const GEMINI_VOICE: Record<RoleArchetype, string> = {
  finance: 'Charon',
  risk: 'Fenrir',
  legal: 'Orus',
  tech: 'Puck',
  ops: 'Kore',
  innovation: 'Aoede',
  executive: 'Zephyr',
  gtm: 'Leda'
};

async function synthesizeGemini(text: string, voiceName: string, apiKey: string): Promise<Buffer> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`;
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName }
            }
          }
        }
      })
    });
    if (res.status === 429) {
      const body = await res.text();
      const match = body.match(/retry in ([\d.]+)s/i);
      const waitSec = match ? Math.ceil(Number(match[1])) + 2 : 22;
      console.log(`Rate limited (429). Waiting ${waitSec}s before retry...`);
      await new Promise((r) => setTimeout(r, waitSec * 1000));
      continue;
    }
    if (!res.ok) {
      throw new Error(`Gemini TTS failed (${res.status}): ${await res.text()}`);
    }
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string } }> } }>;
    };
    const b64 = json.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!b64) throw new Error('No audio data returned from Gemini TTS');
    return Buffer.from(b64, 'base64');
  }
  throw new Error('Gemini TTS failed after max 429 retries');
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Missing GEMINI_API_KEY environment variable.');
    process.exit(1);
  }

  const curriculum = loadCurriculum();
  const outRoot = path.join(process.cwd(), 'public', 'audio');
  let generated = 0;

  for (const arc of Object.values(curriculum.arcs)) {
    for (const pillar of arc.pillars) {
      for (const drill of pillar.drills) {
        const dir = path.join(outRoot, drill.id);
        fs.mkdirSync(dir, { recursive: true });
        for (const beat of drill.beats) {
          const outPath = path.join(dir, `${beat.id}.mp3`);
          if (fs.existsSync(outPath)) continue;
          const voice = GEMINI_VOICE[archetypeForRole(beat.speaker)];
          const buf = await synthesizeGemini(beat.line, voice, apiKey);
          fs.writeFileSync(outPath, buf);
          generated += 1;
          console.log(`Generated ${drill.id}/${beat.id}.mp3 (${voice})`);
        }
      }
    }
  }

  console.log(`Done. Generated ${generated} audio clips.`);
}

void main();
