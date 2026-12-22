'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Mic, Play, Square } from 'lucide-react';
import copy from '../../../curriculum/living_meeting.json';

/**
 * The line you say aloud (living meeting trial): your picked move, spoken before the buyer hears it. Two takes at most,
 * and you choose the one to use. Audio lives in this component's memory: nothing is stored, sent or graded.
 */
export function SayIt({ line, name, onDone }: { line: string; name: string; onDone: () => void }) {
  const words = copy.say;
  const [takes, setTakes] = useState<string[]>([]);
  const [chosen, setChosen] = useState(0);
  const [recording, setRecording] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const urls = useRef<string[]>([]);
  const asking = useRef(false);
  const alive = useRef(true);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    alive.current = true;
    root.current?.focus({ preventScroll: true });
    return () => {
      alive.current = false;
      recorder.current?.stream.getTracks().forEach((track) => track.stop());
      urls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const start = async () => {
    if (asking.current || recording) return;
    asking.current = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) return stream.getTracks().forEach((track) => track.stop());
      const next = new MediaRecorder(stream);
      const parts: Blob[] = [];
      next.ondataavailable = (event) => {
        if (event.data.size > 0) parts.push(event.data);
      };
      next.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (!alive.current) return;
        const url = URL.createObjectURL(new Blob(parts, { type: next.mimeType }));
        setChosen(urls.current.length);
        urls.current = [...urls.current, url];
        setTakes(urls.current);
        setRecording(false);
      };
      recorder.current = next;
      next.start();
      setRecording(true);
    } catch {
      if (alive.current) setBlocked(true);
    } finally {
      asking.current = false;
    }
  };

  const button = 'btn-quiet inline-flex items-center gap-2 sm:w-auto';
  return (
    <section ref={root} data-say-it="" tabIndex={-1} aria-label={words.label.replace('{name}', name)} className="flex w-full animate-rise flex-col gap-3 outline-none">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="t-small font-medium text-ink">{words.label.replace('{name}', name)}</p>
        <p className="t-small text-slate">{blocked ? words.blocked : words.private}</p>
      </div>
      <p className="t-heading text-ink">{line}</p>
      <div className="flex flex-wrap items-center gap-2">
        {takes.map((url, index) => (
          <button
            key={url}
            type="button"
            aria-pressed={chosen === index}
            className={`inline-flex min-h-tap items-center gap-2 rounded-full border px-4 t-small font-medium text-ink ${chosen === index ? 'border-ink bg-deep' : 'border-hairline bg-paper'}`}
            onClick={() => {
              setChosen(index);
              void new Audio(url).play().catch(() => undefined);
            }}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {words.take.replace('{n}', String(index + 1))}
          </button>
        ))}
        {recording ? (
          <button type="button" className={button} onClick={() => recorder.current?.stop()}>
            <Square className="h-4 w-4" aria-hidden="true" />
            {words.stop}
          </button>
        ) : !blocked && takes.length < 2 ? (
          <button type="button" className={button} onClick={start}>
            <Mic className="h-4 w-4" aria-hidden="true" />
            {takes.length === 0 ? words.record : words.again}
          </button>
        ) : null}
        <button type="button" disabled={recording} className={`${takes.length > 0 || blocked ? 'btn-ink-cta' : 'btn-quiet inline-flex items-center gap-2 sm:w-auto'} ml-auto`} onClick={onDone}>
          {takes.length > 0 ? words.send : blocked ? words.done : words.skip}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
