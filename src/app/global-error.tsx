"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      Sentry.captureException(error, {
        tags: {
          route_area: "global"
        }
      });
    }
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main style={{ color: "#1D2A17", fontFamily: "Arial, sans-serif", padding: "32px" }}>
          <h1>Something interrupted WTG.</h1>
          <p role="alert">Refresh the page or try again in a moment.</p>
          <button
            onClick={reset}
            style={{
              background: "#7ED957",
              border: "0",
              borderRadius: "999px",
              color: "#25301F",
              cursor: "pointer",
              fontWeight: 700,
              minHeight: "44px",
              padding: "0 20px"
            }}
            type="button"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
