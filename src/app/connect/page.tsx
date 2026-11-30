import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Bot, Cpu, Database, Sparkles, Workflow } from 'lucide-react';
import { LINKEDIN, PNP, X_URL } from '@/lib/benney';
import { Masthead } from '@/components/masthead';

export const metadata: Metadata = { title: 'Connect · Deal Master' };

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** What the rooms are built from: Benney's three field sources. */
const BAKED_IN = [
  ['Hiring signals', 'Who’s being hired, and who’s been put in charge.'],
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
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="#0a66c2">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true" fill="#0e1116">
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
    <main className="board relative isolate mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col px-6 pb-16 pt-4 sm:px-10 lg:px-16">
      <Masthead
        start={
          <Link href="/" className="masthead-link">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Deal Master
          </Link>
        }
      />

      <div className="grid flex-1 items-center gap-10 py-12 lg:grid-cols-12 lg:gap-16 lg:py-16">
        {/* The person */}
        <section className="flex flex-col gap-6 lg:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/benney.jpg`} alt="Benney" width={112} height={112} className="h-24 w-24 rounded-full bg-[#1c2630] object-cover lg:h-28 lg:w-28" />
          <div className="flex flex-col gap-3">
            <h1 className="t-display">Hi, I&rsquo;m Benney.</h1>
            <p className="t-small">
              Former Google AI lead ·{' '}
              <a href={PNP} target="_blank" rel="noreferrer" className="whitespace-nowrap underline decoration-rule-strong underline-offset-2 hover:text-ink">
                Profit, Not Pilot
              </a>
            </p>
          </div>
          <p className="t-lede max-w-[40ch]">
            15 years selling into enterprise. AI has rewired what we sell, so how we sell has to evolve.{' '}
            <span className="text-ink">I&rsquo;m working out the new GTM playbook in public.</span>
          </p>
        </section>

        {/* The proof */}
        <article className="card flex flex-col gap-8 p-6 sm:p-10 lg:col-span-7">
          <section className="flex flex-col gap-4">
            <p className="t-label">Built from the field</p>
            <ul className="grid gap-4 sm:grid-cols-3 sm:gap-6">
              {BAKED_IN.map(([title, line]) => (
                <li key={title} className="flex flex-col gap-1">
                  <strong className="t-item">{title}</strong>
                  <span className="t-small">{line}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-4 border-t border-rule pt-8">
            <p className="t-label">Across the AI stack</p>
            <ol className="stack">
              {STACK.map(([Icon, name]) => (
                <li key={name}>
                  <span className="stack-node">
                    <span className="stack-icon">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="t-chip">{name}</span>
                </li>
              ))}
            </ol>
            <p className="t-body">
              From compute to agents, and everything between. Interactive, role-based rooms.{' '}
              <strong>MEDDPICC rigour meets consumption and ROI.</strong>
            </p>
          </section>

          <section className="flex flex-col gap-5 border-t border-rule pt-8">
            <div className="flex flex-col gap-1">
              <h2 className="t-heading">Let&rsquo;s define the future of GTM together.</h2>
              <p className="t-small">Start a conversation, share what works, and help it evolve with the tech.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/start" className="btn-lit sm:w-auto sm:px-8">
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
        </article>
      </div>
    </main>
  );
}
