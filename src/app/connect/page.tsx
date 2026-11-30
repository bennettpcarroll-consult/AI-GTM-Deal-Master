import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LINKEDIN, PNP } from '@/lib/benney';
import { Masthead } from '@/components/masthead';

export const metadata: Metadata = { title: 'Connect · Deal Master' };

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Benney's card, modelled on the Profit, Not Pilot about card: face, two lines of story, one way to reach him. */
export default function ConnectPage() {
  return (
    <main className="board relative isolate mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col px-6 pb-16 pt-4 sm:px-10 lg:px-16">
      <Masthead
        start={
          <Link href="/" className="masthead-link">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Deal Master
          </Link>
        }
      />

      <section className="flex flex-1 items-center justify-center py-16">
        <article className="card w-full max-w-[560px] p-6 sm:p-10">
          <div className="flex items-center gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${BASE}/benney.jpg`} alt="Benney" width={96} height={96} className="h-20 w-20 shrink-0 rounded-full bg-[#1c2630] object-cover sm:h-24 sm:w-24" />
            <div className="min-w-0">
              <h1 className="t-heading">Hi, I&rsquo;m Benney.</h1>
              <p className="t-small mt-1">
                Ex-Google AI lead ·{' '}
                <a href={PNP} target="_blank" rel="noreferrer" className="whitespace-nowrap underline decoration-rule-strong underline-offset-2 hover:text-ink">
                  Profit, Not Pilot
                </a>
              </p>
            </div>
          </div>
          <div className="t-body mt-6 space-y-3">
            <p>
              I&rsquo;ve spent 15 years scaling new technology: venture backed startups, big tech &amp; an EdTech company I founded. Before
              that, I was an AI lead at Google.
            </p>
            <p>Now I&rsquo;m building the new playbooks for enterprise GTM across the AI stack.</p>
          </div>
          <div className="mt-6 flex flex-col items-start gap-3 border-t border-rule pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <p className="t-item">Let&rsquo;s write the playbook together.</p>
            <a href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="Connect with Benney on LinkedIn" className="btn-quiet btn-small shrink-0">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="#0a66c2">
                <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
              </svg>
              Connect
            </a>
          </div>
        </article>
      </section>
    </main>
  );
}
