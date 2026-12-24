"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, Menu, Search, Shield, ShoppingBag, User, X } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?newArrival=true", label: "New Arrivals" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { firebaseUser, profile } = useAuthStore();
  const isStaff =
    profile?.role === "STAFF" || profile?.role === "ADMIN" || profile?.role === "SUPER_ADMIN";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <button
            type="button"
            className="md:hidden p-1 text-foreground"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-3">
            <span className="relative h-8 w-8 overflow-hidden rounded-sm bg-black shrink-0">
              <Image src="/logo.jpg" alt="Simply Made Fashion" fill className="object-cover" priority />
            </span>
            <span className="text-xs sm:text-sm font-medium tracking-[0.22em] uppercase">
              Simply Made Fashion
            </span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/shop"
            aria-label="Search products"
            className="text-foreground/80 hover:text-foreground transition-colors"
          >
            <Search className="h-4 w-4" />
          </Link>
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="text-foreground/80 hover:text-foreground transition-colors"
          >
            <Heart className="h-4 w-4" />
          </Link>
          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="text-foreground/80 hover:text-foreground transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
          </Link>
          {isStaff && (
            <Link
              href="/admin"
              aria-label="Admin dashboard"
              className="text-foreground/80 hover:text-foreground transition-colors"
              title="Admin Dashboard"
            >
              <Shield className="h-4 w-4" />
            </Link>
          )}
          <Link
            href={firebaseUser ? "/profile" : "/login"}
            aria-label="Account"
            className="text-foreground/80 hover:text-foreground transition-colors"
          >
            <User className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block py-1 text-xs uppercase tracking-[0.18em] text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href={firebaseUser ? "/profile" : "/login"}
            onClick={() => setMenuOpen(false)}
            className="block py-1 text-xs uppercase tracking-[0.18em] text-muted-foreground"
          >
            {firebaseUser ? "My Account" : "Sign In"}
          </Link>
        </div>
      )}
    </header>
  );
}
