import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden px-4 text-center">
      <div
        aria-hidden="true"
        className="bg-primary/10 absolute -top-24 -right-20 h-80 w-80 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl"
      />
      <div className="relative space-y-6">
        <Brand className="justify-center" />
        <div className="bg-card/70 ring-border/60 mx-auto grid h-20 w-20 place-items-center rounded-3xl shadow-lg ring-1">
          <Compass className="text-primary h-8 w-8" />
        </div>
        <div>
          <p className="text-primary text-sm font-semibold tracking-[0.18em]">
            404
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Page not found
          </h1>
          <p className="text-muted-foreground mt-2 max-w-md">
            The page you are looking for does not exist or is not published.
          </p>
        </div>
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Back home
          </Link>
        </Button>
      </div>
    </main>
  );
}
