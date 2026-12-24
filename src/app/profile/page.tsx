"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

export default function ProfilePage() {
  const router = useRouter();
  const { firebaseUser, profile, initialized, syncError, logout } = useAuthStore();

  if (!initialized) {
    return <main className="mx-auto max-w-3xl px-4 py-20 text-sm">Loading account...</main>;
  }

  if (!firebaseUser) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl">My Account</h1>
        <p className="text-sm text-muted-foreground">Sign in to manage your profile and orders.</p>
        <Link href="/login" className="inline-block bg-primary px-7 py-3 text-xs uppercase tracking-[0.2em] text-primary-foreground">
          Sign In
        </Link>
      </main>
    );
  }

  const isStaff =
    profile?.role === "STAFF" || profile?.role === "ADMIN" || profile?.role === "SUPER_ADMIN";

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Account</p>
          <h1 className="font-serif text-4xl font-medium">
            {profile?.fullName ?? firebaseUser.displayName ?? "My Profile"}
          </h1>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="border border-foreground px-5 py-2.5 text-xs uppercase tracking-[0.18em] hover:bg-secondary"
        >
          Sign Out
        </button>
      </div>

      {syncError && (
        <div className="border border-border bg-secondary p-4 text-xs text-muted-foreground">
          Backend sync notice: {syncError} (Ensure Express API, Supabase DB, and Firebase Admin key are configured.)
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-border bg-card p-6 space-y-2 text-sm">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] mb-3">Profile Details</h2>
          <p><span className="text-muted-foreground">Email:</span> {firebaseUser.email}</p>
          <p>
            <span className="text-muted-foreground">Verified:</span>{" "}
            {firebaseUser.emailVerified ? "Yes" : (
              <Link href="/verify-email" className="underline">Verify now</Link>
            )}
          </p>
          <p><span className="text-muted-foreground">Role:</span> {profile?.role ?? "CUSTOMER"}</p>
        </div>

        <div className="border border-border bg-card p-6 space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em]">Quick Links</h2>
          <div className="flex flex-col gap-2 text-sm">
            <Link href="/orders" className="underline underline-offset-4">Order History & Tracking</Link>
            <Link href="/wishlist" className="underline underline-offset-4">Saved Wishlist</Link>
            <Link href="/cart" className="underline underline-offset-4">Shopping Bag</Link>
            {isStaff && (
              <Link href="/admin" className="underline underline-offset-4 font-medium">
                Open Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
