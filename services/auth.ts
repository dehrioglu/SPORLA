import { apiClient } from "@/services/apiClient";
import { supabase } from "@/services/supabase";
import type { AuthMode, UserProfile } from "@/types";
import { currentUser } from "@/constants/mockData";
import { getFirebaseServices } from "@/services/firebase";

export type AuthProvider = "email" | "google" | "apple";

export type AuthResult = {
  user: UserProfile | null;
  authUserId: string;
  needsOnboarding: boolean;
  source: "supabase" | "firebase" | "local";
};

type MeResponse = {
  user: UserProfile | null;
  authUserId: string;
  needsOnboarding: boolean;
  source: "supabase" | "local";
};

function demoAuthResult(): AuthResult {
  return {
    user: currentUser,
    authUserId: currentUser.id,
    needsOnboarding: true,
    source: "local"
  };
}

async function fetchMe(): Promise<AuthResult> {
  const response = await apiClient<MeResponse>("/me", {
    cache: "no-store"
  });

  return {
    user: response.user,
    authUserId: response.authUserId,
    needsOnboarding: response.needsOnboarding,
    source: response.source
  };
}

export async function getCurrentAuthProfile(): Promise<AuthResult | null> {
  if (!supabase) {
    return null;
  }

  const { data } = await supabase.auth.getSession();

  if (!data.session) {
    return null;
  }

  return fetchMe();
}

export async function loginWithProvider(provider: AuthProvider): Promise<AuthResult> {
  if (supabase) {
    const supabaseProvider = provider === "apple" ? "apple" : "google";
    const redirectTo = typeof window !== "undefined" ? window.location.origin : undefined;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: supabaseProvider,
      options: {
        redirectTo
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    return {
      user: null,
      authUserId: "",
      needsOnboarding: true,
      source: "supabase"
    };
  }

  const firebase = getFirebaseServices();

  if (!firebase) {
    return demoAuthResult();
  }

  if (provider === "google") {
    const { signInWithPopup } = await import("firebase/auth");
    await signInWithPopup(firebase.auth, firebase.googleProvider);
  }

  if (provider === "apple") {
    const { signInWithPopup } = await import("firebase/auth");
    await signInWithPopup(firebase.auth, firebase.appleProvider);
  }

  return {
    user: currentUser,
    authUserId: currentUser.id,
    needsOnboarding: true,
    source: "firebase"
  };
}

export async function emailAuth(
  mode: Extract<AuthMode, "login" | "register" | "reset">,
  email: string,
  password?: string
) {
  if (supabase) {
    if (mode === "register" && password) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password
      });

      if (error) {
        throw new Error(error.message);
      }

      return {
        user: null,
        authUserId: data.user?.id ?? "",
        needsOnboarding: true,
        source: "supabase" as const
      };
    }

    if (mode === "login" && password) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        throw new Error(error.message);
      }

      return fetchMe();
    }

    if (mode === "reset") {
      const redirectTo = typeof window !== "undefined" ? window.location.origin : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo
      });

      if (error) {
        throw new Error(error.message);
      }

      return {
        user: null,
        authUserId: "",
        needsOnboarding: true,
        source: "supabase" as const
      };
    }
  }

  const firebase = getFirebaseServices();

  if (!firebase) {
    return demoAuthResult();
  }

  const authModule = await import("firebase/auth");

  if (mode === "register" && password) {
    await authModule.createUserWithEmailAndPassword(firebase.auth, email, password);
  }

  if (mode === "login" && password) {
    await authModule.signInWithEmailAndPassword(firebase.auth, email, password);
  }

  if (mode === "reset") {
    await authModule.sendPasswordResetEmail(firebase.auth, email);
  }

  return {
    user: currentUser,
    authUserId: currentUser.id,
    needsOnboarding: true,
    source: "firebase" as const
  };
}

export async function signOut() {
  if (supabase) {
    await supabase.auth.signOut();
  }
}
