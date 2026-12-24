"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatBdtFromPaisa } from "@/lib/shared";
import { Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

interface CartResponse {
  id: string;
  subtotalPaisa: number;
  items: Array<{
    id: string;
    quantity: number;
    variant: {
      id: string;
      sku: string;
      size: string;
      color: string;
      stockQuantity: number;
      pricePaisa: number | null;
      product: {
        name: string;
        slug: string;
        basePricePaisa: number;
        discountPricePaisa: number | null;
      };
    };
  }>;
}

export default function CartPage() {
  const { firebaseUser, initialized } = useAuthStore();
  const qc = useQueryClient();

  const cartQuery = useQuery({
    queryKey: ["cart"],
    enabled: Boolean(firebaseUser),
    queryFn: () => apiRequest<CartResponse>("/api/cart"),
  });

  const removeMutation = useMutation({
    mutationFn: (itemId: string) =>
      apiRequest<CartResponse>(`/api/cart/items/${itemId}`, { method: "DELETE" }),
    onSuccess: (data) => qc.setQueryData(["cart"], data),
  });

  if (initialized && !firebaseUser) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl">Your Shopping Bag</h1>
        <p className="text-sm text-muted-foreground">Please sign in to view your saved cart.</p>
        <Link
          href="/login"
          className="inline-block bg-primary px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground"
        >
          Sign In
        </Link>
      </main>
    );
  }

  const cart = cartQuery.data;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-border pb-5">
        <h1 className="font-serif text-4xl font-medium">Shopping Bag</h1>
      </div>

      {cartQuery.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading cart...</p>
      ) : !cart || cart.items.length === 0 ? (
        <div className="border border-border bg-card p-12 text-center space-y-4">
          <p className="text-sm text-muted-foreground">Your bag is currently empty.</p>
          <Link
            href="/shop"
            className="inline-block bg-primary px-6 py-3 text-xs uppercase tracking-[0.2em] text-primary-foreground"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 divide-y divide-border border-y border-border">
            {cart.items.map((item) => {
              const unit =
                item.variant.pricePaisa ??
                item.variant.product.discountPricePaisa ??
                item.variant.product.basePricePaisa;
              return (
                <div key={item.id} className="flex items-center justify-between gap-4 py-5">
                  <div className="space-y-1">
                    <Link
                      href={`/products/${item.variant.product.slug}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {item.variant.product.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {item.variant.color} / {item.variant.size} • Qty: {item.quantity}
                    </p>
                    <p className="text-xs font-medium">{formatBdtFromPaisa(unit * item.quantity)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeMutation.mutate(item.id)}
                    aria-label="Remove item"
                    className="text-muted-foreground hover:text-destructive p-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 border border-border bg-card p-6 h-fit space-y-4">
            <h2 className="text-xs font-medium uppercase tracking-[0.2em]">Summary</h2>
            <div className="flex items-center justify-between text-sm border-b border-border pb-3">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{formatBdtFromPaisa(cart.subtotalPaisa)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Delivery fee and coupons are calculated securely at checkout.
            </p>
            <Link
              href="/checkout"
              className="block w-full bg-primary py-3 text-center text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
