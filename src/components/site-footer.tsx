import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-beige-50 mt-20">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <h2 className="text-sm font-medium uppercase tracking-[0.22em]">
              Simply Made Fashion
            </h2>
            <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
              Contemporary minimalist apparel thoughtfully designed for everyday elegance across
              Bangladesh. Prices displayed in BDT (৳).
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em]">Explore</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/shop" className="hover:text-foreground">Shop All</Link></li>
              <li><Link href="/shop?newArrival=true" className="hover:text-foreground">New Arrivals</Link></li>
              <li><Link href="/about" className="hover:text-foreground">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-foreground">Contact</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em]">Customer Care</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/orders" className="hover:text-foreground">Order Tracking</Link></li>
              <li><Link href="/profile" className="hover:text-foreground">My Account</Link></li>
              <li><Link href="/wishlist" className="hover:text-foreground">Wishlist</Link></li>
              <li><Link href="/cart" className="hover:text-foreground">Shopping Bag</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Simply Made Fashion. All rights reserved.</p>
          <p>Dhaka, Bangladesh • Cash on Delivery • bKash / SSLCommerz (Sandbox)</p>
        </div>
      </div>
    </footer>
  );
}
