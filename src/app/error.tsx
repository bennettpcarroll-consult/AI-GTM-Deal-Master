"use client";

import { useEffect, useState } from "react";
import {
  isChunkFailure,
  recoverFromStaleChunk,
} from "@/components/fresh-build";
import { FocusScreen } from "@/components/ui";

/**
 * Route error boundary. A screen whose code is from an older deploy reloads itself once (R2/A-201: Brief and
 * Competition crashed on stale chunks). Anything else, or a second failure, gets one plain line and a reload button
 * instead of the framework's bare error.
 */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [reloading, setReloading] = useState(false);
  useEffect(() => {
    if (isChunkFailure(error)) setReloading(recoverFromStaleChunk());
  }, [error]);
  if (reloading) return null;
  return (
    <FocusScreen
      top={<span />}
      footer={
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            reset();
            window.location.reload();
          }}
        >
          Reload
        </button>
      }
    >
      <div className="flex flex-1 items-center justify-center text-center">
        <p className="t-body">
          This screen did not load. Your progress is saved.
        </p>
      </div>
    </FocusScreen>
  );
}
