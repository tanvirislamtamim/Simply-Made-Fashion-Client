"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { formatBdtFromPaisa } from "@/lib/shared";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

interface WishlistEntry {
  id: string;
  product: {
    id: string;
    name: string;
    slug: string;
    basePricePaisa: number;
    discountPricePaisa: number | null;
    category: { name: string };
  };
}

export default function WishlistPage() {
  const { firebaseUser, initialized } = useAuthStore();
  const query = useQuery({
    queryKey: ["wishlist"],
    enabled: Boolean(firebaseUser),
    queryFn: () => apiRequest<WishlistEntry[]>("/api/wishlist"),
  });

  if (initialized && !firebaseUser) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl">Wishlist</h1>
        <p className="text-sm text-muted-foreground">Sign in to view your saved pieces.</p>
        <Link href="/login" className="inline-block bg-primary px-6 py-3 text-xs uppercase tracking-[0.2em] text-primary-foreground">
          Sign In
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-border pb-5">
        <h1 className="font-serif text-4xl font-medium">Wishlist</h1>
      </div>

      {query.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading wishlist...</p>
      ) : (query.data ?? []).length === 0 ? (
        <div className="border border-border bg-card p-12 text-center space-y-3">
          <p className="text-sm text-muted-foreground">You haven&apos;t saved any items yet.</p>
          <Link href="/shop" className="inline-block text-xs uppercase tracking-[0.18em] underline">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(query.data ?? []).map((entry) => (
            <Link
              key={entry.id}
              href={`/products/${entry.product.slug}`}
              className="border border-border bg-card p-5 hover:border-foreground transition-colors space-y-1.5"
            >
              <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                {entry.product.category.name}
              </p>
              <h2 className="text-sm font-medium">{entry.product.name}</h2>
              <p className="text-sm font-medium">
                {formatBdtFromPaisa(entry.product.discountPricePaisa ?? entry.product.basePricePaisa)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
