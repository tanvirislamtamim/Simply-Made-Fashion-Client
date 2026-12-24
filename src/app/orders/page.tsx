"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { formatBdtFromPaisa } from "@/lib/shared";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

interface OrderRecord {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  totalPaisa: number;
  trackingNumber: string | null;
  createdAt: string;
  items: Array<{ id: string; productName: string; size: string; color: string; quantity: number }>;
}

function OrdersContent() {
  const params = useSearchParams();
  const placed = params.get("placed");
  const { firebaseUser, initialized } = useAuthStore();

  const query = useQuery({
    queryKey: ["my-orders"],
    enabled: Boolean(firebaseUser),
    queryFn: () => apiRequest<OrderRecord[]>("/api/orders/mine"),
  });

  if (initialized && !firebaseUser) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl">Orders & Tracking</h1>
        <p className="text-sm text-muted-foreground">Sign in to view your order history.</p>
        <Link href="/login" className="inline-block bg-primary px-6 py-3 text-xs uppercase tracking-[0.2em] text-primary-foreground">
          Sign In
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-border pb-5">
        <h1 className="font-serif text-4xl font-medium">My Orders</h1>
      </div>

      {placed && (
        <div className="border border-foreground bg-beige-50 p-4 text-sm">
          Order <strong>{placed}</strong> placed successfully. We will confirm it shortly.
        </div>
      )}

      {query.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading orders...</p>
      ) : (query.data ?? []).length === 0 ? (
        <div className="border border-border bg-card p-12 text-center space-y-3">
          <p className="text-sm text-muted-foreground">No orders placed yet.</p>
          <Link href="/shop" className="inline-block text-xs uppercase tracking-[0.18em] underline">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {(query.data ?? []).map((order) => (
            <div key={order.id} className="border border-border bg-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                <div>
                  <p className="text-sm font-medium">{order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.14em]">
                  <span className="border border-border px-2.5 py-1">Order: {order.orderStatus}</span>
                  <span className="border border-border px-2.5 py-1">
                    Payment: {order.paymentStatus} ({order.paymentMethod})
                  </span>
                </div>
              </div>

              <div className="space-y-1 text-xs text-muted-foreground">
                {order.items.map((item) => (
                  <p key={item.id}>
                    {item.productName} — {item.color}/{item.size} × {item.quantity}
                  </p>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 text-sm">
                <span className="text-xs text-muted-foreground">
                  {order.trackingNumber ? `Tracking: ${order.trackingNumber}` : "Tracking pending"}
                </span>
                <span className="font-medium">{formatBdtFromPaisa(order.totalPaisa)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12 text-sm">Loading...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
