"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { PostHog } from "posthog-js";
import { isProductEventName, sanitizeProductEventProperties, type ProductEventName, type ProductEventProperties } from "@/lib/analytics/events";

type AnalyticsContextValue = {
  capture: (event: ProductEventName, properties?: ProductEventProperties) => void;
  enabled: boolean;
};

type AnalyticsProviderProps = {
  children: ReactNode;
  consent: boolean;
  distinctId: string;
};

const AnalyticsContext = createContext<AnalyticsContextValue>({
  capture: () => undefined,
  enabled: false
});

export function AnalyticsProvider({ children, consent, distinctId }: AnalyticsProviderProps) {
  const posthogRef = useRef<PostHog | null>(null);
  const [enabled, setEnabled] = useState(false);
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      if (!consent || !key || !host) {
        if (posthogRef.current) {
          posthogRef.current.opt_out_capturing();
        }

        posthogRef.current = null;
        setEnabled(false);
        return;
      }

      const posthogModule = await import("posthog-js");
      const client = posthogModule.default;
      client.init(key, {
        api_host: host,
        autocapture: false,
        capture_pageview: false,
        disable_session_recording: true,
        persistence: "localStorage+cookie",
        person_profiles: "identified_only"
      });
      client.identify(distinctId);

      if (!cancelled) {
        posthogRef.current = client;
        setEnabled(true);
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [consent, distinctId, host, key]);

  const value = useMemo<AnalyticsContextValue>(
    () => ({
      capture(event, properties) {
        if (!posthogRef.current || !consent || !isProductEventName(event)) {
          return;
        }

        posthogRef.current.capture(event, sanitizeProductEventProperties(properties));
      },
      enabled
    }),
    [consent, enabled]
  );

  return <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>;
}

export function useProductAnalytics() {
  return useContext(AnalyticsContext);
}
