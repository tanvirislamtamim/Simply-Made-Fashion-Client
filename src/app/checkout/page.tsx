"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

export default function CheckoutPage() {
  const router = useRouter();
  const { firebaseUser, profile, initialized } = useAuthStore();

  const [shippingName, setShippingName] = useState(profile?.fullName ?? "");
  const [shippingPhone, setShippingPhone] = useState(profile?.phone ?? "");
  const [shippingDivision, setShippingDivision] = useState("Dhaka");
  const [shippingDistrict, setShippingDistrict] = useState("Dhaka");
  const [shippingArea, setShippingArea] = useState("");
  const [shippingStreet, setShippingStreet] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "BKASH" | "SSLCOMMERZ">("COD");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (initialized && !firebaseUser) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl">Checkout</h1>
        <p className="text-sm text-muted-foreground">Sign in to complete your order.</p>
        <Link
          href="/login"
          className="inline-block bg-primary px-6 py-3 text-xs uppercase tracking-[0.2em] text-primary-foreground"
        >
          Sign In
        </Link>
      </main>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ order: { orderNumber: string }; paymentMessage: string }>(
        "/api/orders",
        {
          method: "POST",
          body: JSON.stringify({
            paymentMethod,
            couponCode: couponCode.trim() || undefined,
            shippingName,
            shippingPhone,
            shippingDivision,
            shippingDistrict,
            shippingArea: shippingArea.trim() || undefined,
            shippingStreet,
          }),
        },
      );
      router.push(`/orders?placed=${encodeURIComponent(res.order.orderNumber)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place order.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-border pb-5">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          Server-Verified Totals
        </p>
        <h1 className="font-serif text-4xl font-medium">Checkout</h1>
      </div>

      {error && (
        <div className="border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 border border-border bg-card p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-[0.15em]">Recipient Name</label>
            <input
              required
              value={shippingName}
              onChange={(e) => setShippingName(e.target.value)}
              className="w-full border border-input bg-background px-3 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-[0.15em]">Phone Number</label>
            <input
              required
              value={shippingPhone}
              onChange={(e) => setShippingPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full border border-input bg-background px-3 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-[0.15em]">Division</label>
            <input
              required
              value={shippingDivision}
              onChange={(e) => setShippingDivision(e.target.value)}
              className="w-full border border-input bg-background px-3 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-[0.15em]">District</label>
            <input
              required
              value={shippingDistrict}
              onChange={(e) => setShippingDistrict(e.target.value)}
              className="w-full border border-input bg-background px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-[0.15em]">Area / Thana</label>
          <input
            value={shippingArea}
            onChange={(e) => setShippingArea(e.target.value)}
            placeholder="e.g. Banani, Dhanmondi, Uttara"
            className="w-full border border-input bg-background px-3 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-[0.15em]">Street Address</label>
          <input
            required
            value={shippingStreet}
            onChange={(e) => setShippingStreet(e.target.value)}
            placeholder="House, road, apartment"
            className="w-full border border-input bg-background px-3 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-[0.15em]">Coupon Code (Optional)</label>
          <input
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="WELCOME10"
            className="w-full border border-input bg-background px-3 py-2.5 text-sm uppercase"
          />
        </div>

        <div className="space-y-3 border-t border-border pt-5">
          <p className="text-xs uppercase tracking-[0.18em]">Payment Method</p>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-3 border border-border p-3 cursor-pointer">
              <input
                type="radio"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
              />
              <span>Cash on Delivery (Available nationwide)</span>
            </label>
            <label className="flex items-center gap-3 border border-border p-3 cursor-pointer">
              <input
                type="radio"
                checked={paymentMethod === "BKASH"}
                onChange={() => setPaymentMethod("BKASH")}
              />
              <span>bKash (Sandbox mode — no live merchant charge)</span>
            </label>
            <label className="flex items-center gap-3 border border-border p-3 cursor-pointer">
              <input
                type="radio"
                checked={paymentMethod === "SSLCOMMERZ"}
                onChange={() => setPaymentMethod("SSLCOMMERZ")}
              />
              <span>SSLCommerz (Sandbox mode — no live merchant charge)</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Placing Order..." : "Place Order"}
        </button>
      </form>
    </main>
  );
}
