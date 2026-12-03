export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-16 sm:px-6 lg:px-8"
    >
      <span className="sr-only">Loading page…</span>
      <div className="bg-muted h-4 w-28 animate-pulse rounded-full" />
      <div className="bg-muted h-10 w-2/3 animate-pulse rounded-xl" />
      <div className="bg-muted h-4 w-1/2 animate-pulse rounded-full" />
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="border-border/60 bg-card/60 h-40 animate-pulse rounded-2xl border"
          />
        ))}
      </div>
    </main>
  );
}
