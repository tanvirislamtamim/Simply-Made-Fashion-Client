"use client";

import Link from "next/link";
import { useState } from "react";
import { sendEmailVerification } from "firebase/auth";
import { useAuthStore } from "@/stores/auth-store";

export default function VerifyEmailPage() {
  const { firebaseUser, syncProfile } = useAuthStore();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleResend() {
    if (!firebaseUser) return;
    setLoading(true);
    setMessage(null);
    try {
      await sendEmailVerification(firebaseUser);
      setMessage("Verification email sent. Please check your inbox.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not send email.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      await firebaseUser.reload();
      await syncProfile().catch(() => null);
      setMessage(
        firebaseUser.emailVerified
          ? "Your email is verified!"
          : "Email is not verified yet. Please click the link in your inbox.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-20">
      <div className="border border-border bg-card p-8 space-y-5 text-center">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Verification</p>
        <h1 className="font-serif text-3xl font-medium">Verify Your Email</h1>
        <p className="text-sm text-muted-foreground">
          {firebaseUser
            ? `We sent a verification link to ${firebaseUser.email}.`
            : "Sign in to verify your email address."}
        </p>

        {message && (
          <div className="border border-border bg-secondary px-3 py-2 text-xs">{message}</div>
        )}

        {firebaseUser && (
          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="w-full bg-primary py-3 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground"
            >
              I Have Verified
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={loading}
              className="w-full border border-foreground py-3 text-xs font-medium uppercase tracking-[0.2em]"
            >
              Resend Verification Email
            </button>
          </div>
        )}

        <Link href="/profile" className="inline-block text-xs underline text-muted-foreground pt-2">
          Continue to Profile
        </Link>
      </div>
    </main>
  );
}
