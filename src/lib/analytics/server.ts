import "server-only";

import { isProductEventName, sanitizeProductEventProperties, type ProductEventName, type ProductEventProperties } from "@/lib/analytics/events";

function getPostHogConfig(): { host: string; key: string } | null {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (!key || !host) {
    return null;
  }

  return { host: host.replace(/\/$/, ""), key };
}

export async function captureServerProductEvent({
  consent,
  distinctId,
  event,
  properties
}: {
  consent: boolean;
  distinctId: string;
  event: ProductEventName;
  properties?: ProductEventProperties;
}): Promise<void> {
  const config = getPostHogConfig();

  if (!consent || !config || !isProductEventName(event)) {
    return;
  }

  try {
    await fetch(`${config.host}/capture/`, {
      body: JSON.stringify({
        api_key: config.key,
        event,
        properties: {
          distinct_id: distinctId,
          ...sanitizeProductEventProperties(properties)
        }
      }),
      headers: {
        "content-type": "application/json"
      },
      method: "POST"
    });
  } catch {
    // Analytics must never interrupt the workout or auth flow.
  }
}
