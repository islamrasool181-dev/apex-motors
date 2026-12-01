"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#08080a] p-4 text-center">
        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-surface p-8 shadow-2xl">
          <AlertCircle className="mx-auto h-12 w-12 text-accent" />
          <h2 className="mt-4 font-display text-lg font-bold text-white">Something went wrong</h2>
          <p className="mt-2 text-sm text-zinc-400">
            We&apos;ve encountered an unexpected issue on our end. Please try refreshing the page.
          </p>
          <button
            onClick={() => reset()}
            className="mt-6 w-full rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
