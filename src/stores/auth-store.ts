"use client";

import { create } from "zustand";
import { onAuthStateChanged, signOut, type User as FirebaseUser } from "firebase/auth";
import { apiRequest, type UserProfile } from "@/lib/api";
import { getFirebaseAuth, isFirebaseClientConfigured } from "@/lib/firebase";

interface AuthState {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  initialized: boolean;
  loading: boolean;
  syncError: string | null;
  init: () => () => void;
  syncProfile: (extra?: { fullName?: string; phone?: string }) => Promise<UserProfile | null>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  firebaseUser: null,
  profile: null,
  initialized: false,
  loading: true,
  syncError: null,

  init: () => {
    if (!isFirebaseClientConfigured) {
      set({ initialized: true, loading: false, syncError: "Firebase config missing." });
      return () => undefined;
    }

    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        set({ firebaseUser: null, profile: null, initialized: true, loading: false, syncError: null });
        return;
      }

      set({ firebaseUser: fbUser, loading: true, syncError: null });
      try {
        const profile = await get().syncProfile();
        set({ profile, initialized: true, loading: false });
      } catch (err) {
        set({
          profile: null,
          initialized: true,
          loading: false,
          syncError: err instanceof Error ? err.message : "Could not sync profile with backend.",
        });
      }
    });

    return unsub;
  },

  syncProfile: async (extra) => {
    const profile = await apiRequest<UserProfile>("/api/auth/sync", {
      method: "POST",
      body: JSON.stringify(extra ?? {}),
    });
    set({ profile, syncError: null });
    return profile;
  },

  logout: async () => {
    if (isFirebaseClientConfigured) {
      await signOut(getFirebaseAuth());
    }
    set({ firebaseUser: null, profile: null, syncError: null });
  },
}));
