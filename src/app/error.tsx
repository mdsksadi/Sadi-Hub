"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden px-4 text-center">
      <div
        aria-hidden="true"
        className="bg-primary/10 absolute -top-24 -right-20 h-80 w-80 rounded-full blur-3xl"
      />
      <div className="relative space-y-6">
        <Brand className="justify-center" />
        <div className="bg-card/70 ring-border/60 mx-auto grid h-20 w-20 place-items-center rounded-3xl text-3xl font-bold shadow-lg ring-1">
          !
        </div>
        <div>
          <p className="text-primary text-sm font-semibold tracking-[0.18em]">
            Something went wrong
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            This page could not load
          </h1>
          <p className="text-muted-foreground mt-2 max-w-md">
            The error was logged. Try again, or return to the home page.
          </p>
          {error.digest ? (
            <p className="text-muted-foreground mt-2 font-mono text-xs">
              Reference: {error.digest}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
