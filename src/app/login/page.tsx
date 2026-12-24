"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { getFirebaseAuth, getGoogleProvider } from "@/lib/firebase";
import { useAuthStore } from "@/stores/auth-store";

export default function LoginPage() {
  const router = useRouter();
  const syncProfile = useAuthStore((s) => s.syncProfile);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleEmailLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
      await syncProfile().catch(() => null);
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    setLoading(true);
    try {
      await signInWithPopup(getFirebaseAuth(), getGoogleProvider());
      await syncProfile().catch(() => null);
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-20">
      <div className="border border-border bg-card p-8 space-y-6">
        <div className="space-y-1 text-center">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Account</p>
          <h1 className="font-serif text-3xl font-medium">Sign In</h1>
        </div>

        {error && (
          <div className="border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs uppercase tracking-[0.15em]">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground"
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="block text-xs uppercase tracking-[0.15em]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-muted-foreground hover:text-foreground underline"
              >
                Forgot?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary py-3 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="relative text-center">
          <span className="border-t border-border absolute inset-x-0 top-1/2" />
          <span className="relative bg-card px-3 text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
            Or
          </span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full border border-foreground py-3 text-xs font-medium uppercase tracking-[0.2em] hover:bg-secondary disabled:opacity-50"
        >
          Continue with Google
        </button>

        <p className="text-center text-xs text-muted-foreground">
          New to Simply Made Fashion?{" "}
          <Link href="/register" className="text-foreground underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
