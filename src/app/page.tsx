import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, RefreshCw } from "lucide-react";

const FEATURED_CATEGORIES = [
  { name: "Essential Shirts", slug: "essential-shirts", note: "Breathable linen & cotton blends" },
  { name: "Minimal Tees", slug: "minimal-tees", note: "240 GSM heavyweight staples" },
  { name: "Trousers & Bottoms", slug: "trousers-bottoms", note: "Relaxed pleated silhouettes" },
  { name: "Outerwear", slug: "outerwear", note: "Lightweight everyday layers" },
];

export default function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              Dhaka • Contemporary Minimalism
            </p>
            <h1 className="font-serif text-4xl font-medium tracking-tight sm:text-6xl leading-[1.06]">
              Effortless silhouettes, made simply.
            </h1>
            <p className="max-w-lg text-base text-muted-foreground leading-relaxed">
              Timeless neutral essentials tailored for everyday elegance in Bangladesh. Clean
              construction, breathable fabrics, and quiet confidence.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-primary px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Shop Collection
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/shop?newArrival=true"
                className="inline-flex items-center gap-2 border border-foreground px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] hover:bg-secondary transition-colors"
              >
                New Arrivals
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-square w-full overflow-hidden bg-black">
              <Image
                src="/logo.jpg"
                alt="Simply Made Fashion Brand Mark"
                fill
                className="object-contain p-10"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 border-t border-border">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Collections
            </p>
            <h2 className="font-serif text-3xl font-medium mt-1">Shop by Category</h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-[0.18em] underline underline-offset-4 hover:text-muted-foreground"
          >
            View All
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group border border-border bg-card p-6 hover:border-foreground transition-colors flex flex-col justify-between min-h-[160px]"
            >
              <div>
                <h3 className="font-serif text-xl font-medium">{cat.name}</h3>
                <p className="mt-1.5 text-xs text-muted-foreground">{cat.note}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-foreground/80 group-hover:text-foreground">
                Explore <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Brand Promise */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 border-y border-border py-10 md:grid-cols-3">
          <div className="flex items-start gap-4">
            <Truck className="h-5 w-5 shrink-0 mt-0.5 text-foreground/80" />
            <div>
              <h3 className="text-xs font-medium uppercase tracking-[0.18em]">Nationwide Delivery</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Fast shipping across Dhaka and all 64 districts of Bangladesh.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5 text-foreground/80" />
            <div>
              <h3 className="text-xs font-medium uppercase tracking-[0.18em]">Secure Checkout</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Cash on Delivery available now. bKash & SSLCommerz prepared in sandbox mode.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <RefreshCw className="h-5 w-5 shrink-0 mt-0.5 text-foreground/80" />
            <div>
              <h3 className="text-xs font-medium uppercase tracking-[0.18em]">Easy Exchange</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Simple size exchanges on unworn items within 7 days of delivery.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
