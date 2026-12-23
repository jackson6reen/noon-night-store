"use client";

import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { CONSENT_CHANGED, readConsent } from "@/lib/consent";
import type {} from "@/lib/analytics";

/** Page counts drop everything after "?" so searches and ad IDs are never recorded. */
const stripQuery = <T extends { url: string }>(event: T): T => ({ ...event, url: event.url.split("?")[0] });

/**
 * - Vercel Web Analytics: anonymous page counts, no cookies.
 * - Microsoft Clarity: heatmaps and recordings, only after consent. Withdrawing consent stops it.
 */
export function Tracking({ clarityId }: { clarityId: string }) {
  useEffect(() => {
    if (!clarityId) return;
    let stopped = false;
    const apply = () => {
      const allowed = readConsent()?.analytics ?? false;
      if (allowed && !window.clarity) {
        const queue: unknown[][] = [];
        window.clarity = Object.assign((...args: unknown[]) => { queue.push(args); }, { q: queue });
        const s = document.createElement("script");
        s.async = true;
        s.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
        document.head.append(s);
      }
      window.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: allowed ? "granted" : "denied" });
      if (window.clarity && allowed === stopped) {
        window.clarity(allowed ? "start" : "stop");
        stopped = !allowed;
      }
    };
    apply();
    window.addEventListener(CONSENT_CHANGED, apply);
    return () => window.removeEventListener(CONSENT_CHANGED, apply);
  }, [clarityId]);

  return <Analytics beforeSend={stripQuery} />;
}
