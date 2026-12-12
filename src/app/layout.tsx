import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/geist';
import './globals.css';
import { FreshBuild } from '@/components/fresh-build';
import { ReviewerMode } from '@/components/reviewer-mode';
import { SITE_URL } from '@/lib/site';
import { COLOR } from '@/lib/tokens';

const DESCRIPTION =
  'Enterprise AI sales practice, graded on verbatim buyer evidence. Build MEDDPICC, consumption and executive selling skills a few minutes at a time.';
const SHARE_TITLE = 'Deal Master: Own the room where AI gets bought';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SHARE_TITLE, template: '%s · Deal Master' },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', siteName: 'Deal Master', title: SHARE_TITLE, description: DESCRIPTION },
  twitter: { card: 'summary_large_image', title: SHARE_TITLE, description: DESCRIPTION }
};

export const viewport: Viewport = { themeColor: COLOR.paper, width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap"
        />
      </head>
      <body className="min-h-dvh">
        <FreshBuild />
        <ReviewerMode />
        {children}
      </body>
    </html>
  );
}
