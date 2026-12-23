"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { hasGpc, readConsent, writeConsent, type Consent } from "@/lib/consent";

/** Any link to #privacy-choices (footer, privacy policy) reopens the banner. */
const OPEN_LINK = 'a[href="#privacy-choices"]';

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [gpc, setGpc] = useState(false);

  useEffect(() => {
    // Browser-only state (cookie, GPC) can only be read after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGpc(hasGpc());
    if (!readConsent()) setVisible(true);
    const open = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.(OPEN_LINK)) return;
      e.preventDefault();
      const c = readConsent();
      setAnalytics(c?.analytics ?? false);
      setMarketing(c?.marketing ?? false);
      setCustom(true);
      setVisible(true);
    };
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);

  const close = (c: Consent) => { writeConsent(c); setVisible(false); setCustom(false); };
  if (!visible) return null;

  return (
    <div className="nn-consent" role="dialog" aria-modal="false" aria-labelledby="nn-consent-title">
      <div className="nn-consent__inner">
        <p className="nn-consent__title" id="nn-consent-title">Your privacy choices</p>
        <p className="nn-consent__text">
          We use essential cookies to run the store. With your OK, we also use analytics to improve the site and marketing cookies to show you relevant ads.{" "}
          <Link href="/privacy-policy/">Privacy Policy</Link>
        </p>
        {custom && (
          <fieldset className="nn-consent__options">
            <legend className="screen-reader-text">Cookie categories</legend>
            <label><input type="checkbox" checked disabled /> Essential (always on)</label>
            <label><input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Analytics</label>
            <label><input type="checkbox" checked={marketing && !gpc} disabled={gpc} onChange={(e) => setMarketing(e.target.checked)} /> Marketing / targeted ads (&quot;sharing&quot;)</label>
            {gpc && <p className="nn-consent__gpc">Your browser sent a Global Privacy Control signal, so we have opted you out of sale and sharing.</p>}
          </fieldset>
        )}
        <div className="nn-consent__actions">
          {!custom && <button type="button" className="nn-btn nn-btn--ghost" onClick={() => setCustom(true)}>Customize</button>}
          <button type="button" className="nn-btn nn-btn--ghost" onClick={() => close({ analytics: false, marketing: false })}>Essential only</button>
          {custom
            ? <button type="button" className="nn-btn" onClick={() => close({ analytics, marketing: marketing && !gpc })}>Save choices</button>
            : <button type="button" className="nn-btn" onClick={() => close({ analytics: true, marketing: !gpc })}>Accept all</button>}
        </div>
      </div>
    </div>
  );
}
