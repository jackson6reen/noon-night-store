/**
 * Behaviour analytics (Microsoft Clarity: heatmaps, recordings, funnels).
 * Loaded only after the shopper accepts analytics cookies; without consent every call is a no-op.
 */
declare global {
  interface Window {
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] };
  }
}

export type Event = "view_item" | "add_to_cart" | "begin_checkout" | "go_to_payment";

export function track(event: Event) {
  window.clarity?.("event", event);
}
