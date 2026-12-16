"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase browser client. When the env vars are missing the app runs in
 * demo mode (mocked auth, see README), so the UI still works anywhere.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null;

export const authEnabled = supabase !== null;

export type ProfileRow = {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  username: string | null;
  avatar_url: string | null;
};

/** Friendlier copy for common Supabase auth errors. */
export function authErrorMessage(message: string | undefined) {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect password. Try again or reset it.";
  if (m.includes("email not confirmed")) return "Please verify your email first — enter the code we sent you.";
  if (m.includes("token has expired") || m.includes("otp") || m.includes("invalid token"))
    return "That code didn't match or has expired. Check the latest code and try again.";
  if (m.includes("password")) return message ?? "Password is too weak.";
  if (m.includes("rate limit") || m.includes("security purposes"))
    return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("provider is not enabled") || m.includes("unsupported provider"))
    return "This sign-in method isn't set up yet.";
  return message || "Something went wrong. Please try again.";
}

/** Load the signed-in user's profile row (or null). */
export async function fetchProfile(): Promise<{ userId: string; email: string | null; profile: ProfileRow | null } | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const { data: row } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return { userId: user.id, email: user.email ?? user.phone ?? null, profile: (row as ProfileRow) ?? null };
}

export const profileComplete = (p: ProfileRow | null) => !!(p?.first_name && p?.last_name && p?.username);
