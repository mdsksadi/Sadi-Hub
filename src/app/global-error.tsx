"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          alignItems: "center",
          background: "#f6f8fb",
          color: "#0f172a",
          display: "flex",
          fontFamily: "system-ui, -apple-system, sans-serif",
          justifyContent: "center",
          margin: 0,
          minHeight: "100vh",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <main style={{ maxWidth: "32rem" }}>
          <p
            style={{
              color: "#0d9488",
              fontSize: "0.75rem",
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
            }}
          >
            Something went wrong
          </p>
          <h1 style={{ fontSize: "2rem", margin: "0.5rem 0" }}>
            Sadi Hub could not load
          </h1>
          <p style={{ color: "#475569", lineHeight: 1.6 }}>
            The error was logged. Try again, or come back in a moment.
          </p>
          {error.digest ? (
            <p style={{ color: "#64748b", fontSize: "0.75rem" }}>
              Reference: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            style={{
              background: "#0d9488",
              border: 0,
              borderRadius: "0.75rem",
              color: "#ffffff",
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: 600,
              marginTop: "1.5rem",
              padding: "0.75rem 1.25rem",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
