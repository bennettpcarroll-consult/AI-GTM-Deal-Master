'use client';

import './globals.css';

/** The layout itself failed. It replaces the whole document, so it leans on nothing but the stylesheet. */
export default function GlobalError() {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <main className="mx-auto grid min-h-dvh w-full max-w-column content-center justify-items-center gap-6 px-5 text-center">
          <h1 className="t-title">Deal Master did not load.</h1>
          <button type="button" className="btn-primary w-auto" onClick={() => window.location.reload()}>
            Reload
          </button>
        </main>
      </body>
    </html>
  );
}
