import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bot, Cpu, Database, Sparkles, Workflow } from 'lucide-react';
import { LINKEDIN, PNP, X_URL } from '@/lib/benney';
import { Masthead } from '@/components/masthead';
import { Mark } from '@/components/logo';
import { COLOR } from '@/lib/tokens';

export const metadata: Metadata = { title: 'Connect' };

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** What the rooms are built from: Benney's three field sources. */
const BAKED_IN = [
  ['Hiring signals', 'Leaders being hired & what it means for seller playbooks.'],
  ['Buying behaviour', 'How each target customer actually buys.'],
  ['Compliance nuance', 'What every industry’s standards demand.']
] as const;

/** The five layers, bottom of the stack to the top, in the curriculum's order. */
const STACK = [
  [Cpu, 'Compute'],
  [Sparkles, 'Models'],
  [Database, 'Data'],
  [Workflow, 'Harness'],
  [Bot, 'Agents']
] as const;

function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill={COLOR.linkedin}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-ink" aria-hidden="true" fill="currentColor">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

/**
 * Who's behind Deal Master, for X traffic that followed Benney here. Two columns on desktop: the person
 * (face, name, why) beside the product's proof (what's baked in, the stack, the method), closing on the
 * page's one lit action plus his two channels. Phones stack them in the same order.
 */
export default function ConnectPage() {
  return (
    <main className="board page">
      <Masthead
        start={
          <Link href="/" className="masthead-link gap-3">
            <Mark className="h-8 w-8" /> Deal Master
          </Link>
        }
      />

      <div className="grid flex-1 items-center gap-10 py-section lg:grid-cols-12 lg:gap-16">
        {/* The person, and the one ask */}
        <section className="flex flex-col gap-6 lg:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/benney-portrait.jpg`} alt="Benney" width={112} height={112} className="h-24 w-24 rounded-full bg-charcoal object-cover lg:h-28 lg:w-28" />
          <div className="flex flex-col gap-3">
            <h1 className="t-display">Hi, I&rsquo;m Benney.</h1>
            <p className="t-small">
              Former Google AI lead ·{' '}
              <a href={PNP} target="_blank" rel="noreferrer" className="whitespace-nowrap underline decoration-rule-strong underline-offset-2 hover:text-ink">
                Profit, Not Pilot
              </a>
            </p>
          </div>
          <p className="t-body text-slate max-w-measure [text-wrap:pretty]">
            15 years selling into enterprise. AI changed how enterprises buy. Sellers have to catch up. Let&rsquo;s define the future of GTM together.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/start" className="btn-primary sm:w-auto sm:px-8">
              Enter the deal room <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <a href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="Benney on LinkedIn" className="btn-icon">
              <LinkedInLogo />
            </a>
            <a href={X_URL} target="_blank" rel="noreferrer" aria-label="Benney on X" className="btn-icon">
              <XLogo />
            </a>
          </div>
        </section>

        {/* The proof: three sections, one pattern each (t-small font-medium, then text-body font-medium over t-small) */}
        <article className="card flex flex-col gap-8 p-6 sm:p-10 lg:col-span-7">
          <section className="flex flex-col gap-4">
            <p className="t-small font-medium">Built from the field</p>
            <ul className="grid gap-4 sm:grid-cols-3 sm:gap-6">
              {BAKED_IN.map(([title, line]) => (
                <li key={title} className="flex flex-col gap-1">
                  <strong className="text-body font-medium">{title}</strong>
                  <span className="t-small">{line}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-4 border-t border-rule pt-8">
            <p className="t-small font-medium">Across the AI stack</p>
            <ol className="stack">
              {STACK.map(([Icon, name]) => (
                <li key={name}>
                  <span className="stack-node">
                    <span className="stack-icon">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="t-small">{name}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="flex flex-col gap-4 border-t border-rule pt-8">
            <p className="t-small font-medium">How you train</p>
            <div className="flex flex-col gap-1">
              <strong className="text-body font-medium">MEDDPICC rigour meets consumption and ROI.</strong>
              <span className="t-small">Interactive, role-based buyer rooms, from compute to agents.</span>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}
