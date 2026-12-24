"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { formatBdtFromPaisa } from "@/lib/shared";
import { apiRequest } from "@/lib/api";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  basePricePaisa: number;
  discountPricePaisa: number | null;
  isFeatured: boolean;
  isNewArrival: boolean;
  category: { name: string; slug: string };
  images: Array<{ url: string; altText: string | null }>;
}

function ShopContent() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [sort, setSort] = useState("newest");
  const newArrival = params.get("newArrival") === "true";

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiRequest<Category[]>("/api/categories", { requireAuth: false }),
  });

  const productsQuery = useQuery({
    queryKey: ["products", search, category, sort, newArrival],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (category) qs.set("category", category);
      if (newArrival) qs.set("newArrival", "true");
      qs.set("sort", sort);
      return apiRequest<{ items: ProductItem[] }>(`/api/products?${qs.toString()}`, {
        requireAuth: false,
      });
    },
  });

  const products = productsQuery.data?.items ?? [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          {newArrival ? "Freshly Arrived" : "Collection"}
        </p>
        <h1 className="font-serif text-4xl font-medium">
          {newArrival ? "New Arrivals" : "Shop All"}
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search apparel..."
            className="w-full sm:w-64 border border-input bg-card px-3 py-2 text-sm outline-none focus:border-foreground"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-input bg-card px-3 py-2 text-sm outline-none focus:border-foreground"
          >
            <option value="">All Categories</option>
            {(categoriesQuery.data ?? []).map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="border border-input bg-card px-3 py-2 text-sm outline-none focus:border-foreground"
        >
          <option value="newest">Sort: Newest</option>
          <option value="featured">Sort: Featured</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {productsQuery.isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 animate-pulse bg-secondary" />
          ))}
        </div>
      ) : productsQuery.isError ? (
        <div className="border border-border bg-card p-8 text-center space-y-2">
          <p className="text-sm font-medium">Catalog could not be loaded yet.</p>
          <p className="text-xs text-muted-foreground">
            Make sure the Express API is running and Supabase PostgreSQL migrations + seed are applied.
          </p>
        </div>
      ) : products.length === 0 ? (
        <div className="border border-border bg-card p-12 text-center space-y-2">
          <p className="text-sm font-medium">No products found</p>
          <p className="text-xs text-muted-foreground">Try adjusting your search or category filter.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const activePrice = product.discountPricePaisa ?? product.basePricePaisa;
            const hasDiscount =
              product.discountPricePaisa !== null &&
              product.discountPricePaisa < product.basePricePaisa;
            return (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group block border border-border bg-card hover:border-foreground transition-colors"
              >
                <div className="aspect-[4/5] bg-beige-100 flex items-center justify-center relative overflow-hidden">
                  {product.images[0]?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.images[0].url}
                      alt={product.images[0].altText ?? product.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      {product.category.name}
                    </span>
                  )}
                  {product.isNewArrival && (
                    <span className="absolute left-3 top-3 bg-primary px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-primary-foreground">
                      New
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                    {product.category.name}
                  </p>
                  <h2 className="text-sm font-medium">{product.name}</h2>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{formatBdtFromPaisa(activePrice)}</span>
                    {hasDiscount && (
                      <span className="text-xs text-muted-foreground line-through">
                        {formatBdtFromPaisa(product.basePricePaisa)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm">Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
