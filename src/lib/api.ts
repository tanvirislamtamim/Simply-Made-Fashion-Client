import type { UserRole } from "@/lib/shared";
import { getFirebaseAuth, isFirebaseClientConfigured } from "./firebase";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface UserProfile {
  id: string;
  firebaseUid: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  avatarUrl: string | null;
  emailVerified: boolean;
  role: UserRole;
  isActive: boolean;
}

export async function getIdToken(): Promise<string | null> {
  if (!isFirebaseClientConfigured) return null;
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit & { requireAuth?: boolean },
): Promise<T> {
  const headers = new Headers(options?.headers);
  if (!headers.has("Content-Type") && options?.body) {
    headers.set("Content-Type", "application/json");
  }

  if (options?.requireAuth !== false) {
    const token = await getIdToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const payload = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok || !payload?.success) {
    const msg = payload?.error?.message || `Request failed (${res.status})`;
    const err = new Error(msg) as Error & { code?: string; status?: number };
    err.code = payload?.error?.code;
    err.status = res.status;
    throw err;
  }

  return payload.data as T;
}
