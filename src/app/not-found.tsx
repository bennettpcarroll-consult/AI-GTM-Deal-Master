import type { Metadata } from 'next';
import { BrandMark } from '@/components/logo';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * A link that leads nowhere. The static export writes it as 404.html, which Vercel and Pages both serve. Plain links:
 * every page lists this screen's scripts, so `next/link` here would ship the front door's code everywhere.
 */
export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-column content-center justify-items-center gap-6 px-5 text-center">
      <BrandMark />
      <h1 className="t-title">This page doesn’t exist.</h1>
      <a href={`${BASE_PATH}/path/`} className="btn-primary w-auto">
        Go to my deal
      </a>
      <a href={`${BASE_PATH}/`} className="t-body font-medium text-ink underline">
        Home
      </a>
    </main>
  );
}
