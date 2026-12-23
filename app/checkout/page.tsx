import type { Metadata } from "next";
import { getBusiness } from "@/lib/site";
import { CheckoutPanel } from "@/components/Cart";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

/** Payments: Shopify hosted checkout (Shopify Payments → Supliful fulfillment). See lib/shopify.ts. */

export default function CheckoutPage() {
  const b = getBusiness();
  return (
    <main id="main" className="nn-main">
      <div className="nn-container">
        <header className="nn-page-head"><h1>Checkout</h1></header>
        <CheckoutPanel freeShipMin={Number(b.free_ship_min)} flat={Number(b.flat_shipping)} guaranteeDays={Number(b.guarantee_days)} supportEmail={String(b.support_email)} />
      </div>
    </main>
  );
}
