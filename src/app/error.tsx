"use client";

import * as React from "react";
import { ErrorState } from "@/components/shared/error-state";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--paper)] px-4 py-12">
      <div className="w-full max-w-md">
        <ErrorState
          title="Application error"
          message={error.message || "An unexpected error occurred while rendering this view."}
          code={error.digest}
          onRetry={reset}
        />
      </div>
    </main>
  );
}
