/** Privacy choices, kept in the "nn_consent" cookie for 180 days. Global Privacy Control always wins. */
export type Consent = { analytics: boolean; marketing: boolean };

const COOKIE = "nn_consent";
export const CONSENT_CHANGED = "evenly:consent";

export const hasGpc = () => (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

export function readConsent(): Consent | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  if (!m) return null;
  try {
    const { analytics, marketing } = JSON.parse(decodeURIComponent(m[1]));
    return { analytics: analytics === true, marketing: marketing === true && !hasGpc() };
  } catch {
    return null;
  }
}

export function writeConsent(c: Consent) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(c))}; Max-Age=${180 * 86400}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(CONSENT_CHANGED));
}
