"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatBdtFromPaisa } from "@/lib/shared";
import { Heart, ShoppingBag } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

interface ProductVariant {
  id: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string | null;
  stockQuantity: number;
  pricePaisa: number | null;
}

interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  fabric: string | null;
  careInstructions: string | null;
  basePricePaisa: number;
  discountPricePaisa: number | null;
  category: { name: string; slug: string };
  images: Array<{ id: string; url: string; altText: string | null }>;
  variants: ProductVariant[];
  reviews: Array<{
    id: string;
    rating: number;
    title: string | null;
    comment: string;
    isVerified: boolean;
    createdAt: string;
    user: { fullName: string | null };
  }>;
}

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const firebaseUser = useAuthStore((s) => s.firebaseUser);

  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["product", params.slug],
    queryFn: () =>
      apiRequest<ProductDetail>(`/api/products/${params.slug}`, { requireAuth: false }),
  });

  const colors = useMemo(
    () => Array.from(new Set((product?.variants ?? []).map((v) => v.color))),
    [product],
  );
  const activeColor = selectedColor ?? colors[0] ?? null;

  const sizesForColor = useMemo(
    () => (product?.variants ?? []).filter((v) => v.color === activeColor),
    [product, activeColor],
  );
  const activeSize = selectedSize ?? sizesForColor[0]?.size ?? null;

  const activeVariant = useMemo(
    () =>
      (product?.variants ?? []).find(
        (v) => v.color === activeColor && v.size === activeSize,
      ) ?? null,
    [product, activeColor, activeSize],
  );

  async function handleAddToCart() {
    if (!firebaseUser) {
      router.push("/login");
      return;
    }
    if (!activeVariant) {
      setFeedback("Please select a size and color.");
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await apiRequest("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({ variantId: activeVariant.id, quantity }),
      });
      setFeedback("Added to your shopping bag.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not add to cart.");
    } finally {
      setBusy(false);
    }
  }

  async function handleWishlist() {
    if (!firebaseUser) {
      router.push("/login");
      return;
    }
    if (!product) return;
    try {
      const res = await apiRequest<{ saved: boolean }>("/api/wishlist/toggle", {
        method: "POST",
        body: JSON.stringify({ productId: product.id }),
      });
      setFeedback(res.saved ? "Saved to your wishlist." : "Removed from wishlist.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not update wishlist.");
    }
  }

  if (isLoading) {
    return <main className="mx-auto max-w-7xl px-4 py-16 text-sm">Loading product...</main>;
  }

  if (isError || !product) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl">Product not found</h1>
        <Link href="/shop" className="text-xs uppercase tracking-[0.18em] underline">
          Return to Shop
        </Link>
      </main>
    );
  }

  const displayPrice =
    activeVariant?.pricePaisa ?? product.discountPricePaisa ?? product.basePricePaisa;
  const hasDiscount =
    activeVariant?.pricePaisa == null &&
    product.discountPricePaisa !== null &&
    product.discountPricePaisa < product.basePricePaisa;

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      <div className="grid gap-12 lg:grid-cols-12">
        {/* Image */}
        <div className="lg:col-span-7">
          <div className="aspect-[4/5] bg-beige-100 flex items-center justify-center overflow-hidden border border-border">
            {product.images[0]?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.images[0].url}
                alt={product.images[0].altText ?? product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                {product.name}
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-border pb-5">
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground"
            >
              {product.category.name}
            </Link>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium">{product.name}</h1>
            <div className="flex items-center gap-3 pt-1">
              <span className="text-xl font-medium">{formatBdtFromPaisa(displayPrice)}</span>
              {hasDiscount && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatBdtFromPaisa(product.basePricePaisa)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>

          {/* Color */}
          {colors.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.18em]">
                Color: <span className="text-muted-foreground">{activeColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color);
                      setSelectedSize(null);
                    }}
                    className={`border px-3 py-1.5 text-xs ${
                      activeColor === color
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:border-foreground"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size */}
          {sizesForColor.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.18em]">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizesForColor.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={v.stockQuantity <= 0}
                    onClick={() => setSelectedSize(v.size)}
                    className={`min-w-[48px] border px-3 py-2 text-xs disabled:opacity-35 ${
                      activeSize === v.size
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:border-foreground"
                    }`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeVariant && (
            <div className="flex items-center justify-between text-xs text-muted-foreground border-y border-border py-3">
              <span>SKU: {activeVariant.sku}</span>
              <span>
                {activeVariant.stockQuantity > 0
                  ? `${activeVariant.stockQuantity} in stock`
                  : "Out of stock"}
              </span>
            </div>
          )}

          <div className="flex items-center gap-3">
            <input
              type="number"
              min={1}
              max={Math.max(1, activeVariant?.stockQuantity ?? 1)}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 border border-input bg-card px-3 py-3 text-sm text-center"
            />
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={busy || !activeVariant || activeVariant.stockQuantity <= 0}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-primary py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {busy ? "Adding..." : "Add to Bag"}
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label="Save to wishlist"
              className="border border-foreground p-3.5 hover:bg-secondary"
            >
              <Heart className="h-4 w-4" />
            </button>
          </div>

          {feedback && (
            <div className="border border-border bg-secondary px-3 py-2 text-xs">{feedback}</div>
          )}

          {(product.fabric || product.careInstructions) && (
            <div className="space-y-2 pt-2 text-xs text-muted-foreground">
              {product.fabric && (
                <p>
                  <strong className="text-foreground uppercase tracking-[0.12em]">Fabric:</strong>{" "}
                  {product.fabric}
                </p>
              )}
              {product.careInstructions && (
                <p>
                  <strong className="text-foreground uppercase tracking-[0.12em]">Care:</strong>{" "}
                  {product.careInstructions}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="border-t border-border pt-12 space-y-6">
        <h2 className="font-serif text-2xl font-medium">Customer Reviews</h2>
        {product.reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">No approved reviews yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {product.reviews.map((review) => (
              <div key={review.id} className="border border-border bg-card p-5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{review.user.fullName ?? "Customer"}</span>
                  <span>{"★".repeat(review.rating)}</span>
                </div>
                {review.title && <p className="text-sm font-medium">{review.title}</p>}
                <p className="text-xs text-muted-foreground leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
