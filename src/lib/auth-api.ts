"use client";

/**
 * Auth service used by the auth screens. Talks to Supabase when it is
 * configured (NEXT_PUBLIC_SUPABASE_* env vars), otherwise falls back to the
 * documented demo rules so the UI can be reviewed without a backend.
 */

import { authEnabled, authErrorMessage, fetchProfile, profileComplete, supabase } from "./supabase";
import { setState, updateProfile } from "./store";

export const DEMO = {
  existingEmails: ["aanya@example.com", "demo@creators.app"],
  password: "password123",
  otp: "123456",
  takenUsernames: ["aanya", "maya", "admin", "creators", "aisha", "support"],
};

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };
const ok = <T>(data: T): Result<T> => ({ ok: true, data });
const fail = (error: string): Result<never> => ({ ok: false, error });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Fails with a friendly message if Supabase (or its email sender) is too slow. */
async function withTimeout<T>(p: PromiseLike<T>, ms = 25000): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    t = setTimeout(() => reject(new Error("timeout")), ms);
  });
  try {
    return await Promise.race([Promise.resolve(p), timeout]);
  } finally {
    clearTimeout(t);
  }
}
const SLOW = "This is taking longer than usual. Check your inbox — the email may already be there — or try again.";

/** Length of the email verification code (Supabase → Auth → Email → OTP length). */
export const EMAIL_OTP_LENGTH = Number(process.env.NEXT_PUBLIC_EMAIL_OTP_LENGTH) || 6;

/** Supabase test phone number (no SMS is sent; this code always works). Keep in sync with README. */
export const TEST_PHONE = { display: "+91 98765 43210", code: "123456" };

export const toE164 = (phone: string) => "+91" + phone.replace(/\D/g, "").slice(-10);

const origin = () => (typeof window === "undefined" ? "" : window.location.origin);

/** Does a (confirmed) account exist for this email? */
export async function checkEmail(email: string): Promise<Result<boolean>> {
  if (!supabase) {
    await wait(500);
    return ok(DEMO.existingEmails.includes(email.toLowerCase()));
  }
  const { data, error } = await supabase.rpc("email_exists", { p_email: email });
  if (error) return fail("Couldn't check this email right now. Please try again.");
  return ok(Boolean(data));
}

export async function signInWithPassword(email: string, password: string): Promise<Result<"done" | "unconfirmed">> {
  if (!supabase) {
    await wait(600);
    return password === DEMO.password ? ok("done") : fail("Incorrect password. Try again or reset it.");
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.message.toLowerCase().includes("not confirmed")) {
      await supabase.auth.resend({ type: "signup", email });
      return ok("unconfirmed");
    }
    return fail(authErrorMessage(error.message));
  }
  return ok("done");
}

export async function signUp(email: string, password: string): Promise<Result> {
  if (!supabase) {
    await wait(600);
    return ok(undefined);
  }
  try {
    const { error } = await withTimeout(
      supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${origin()}/auth/callback` } }),
    );
    if (error) return fail(authErrorMessage(error.message));
  } catch {
    return fail(SLOW);
  }
  return ok(undefined);
}

export async function sendPhoneOtp(phone: string): Promise<Result> {
  if (!supabase) {
    await wait(500);
    return ok(undefined);
  }
  const { error } = await supabase.auth.signInWithOtp({ phone: toE164(phone) });
  // SMS provider couldn't deliver (trial limits, unverified number, outage…): point to the test number.
  if (error) return fail(`We couldn't send a code to this number right now. Try the test number ${TEST_PHONE.display} with code ${TEST_PHONE.code}, or use email instead.`);
  return ok(undefined);
}

export async function verifyOtp(target: { email: string } | { phone: string }, code: string): Promise<Result> {
  if (!supabase) {
    await wait(600);
    return code === DEMO.otp ? ok(undefined) : fail("That code didn't match. Check the latest code and try again.");
  }
  const { error } =
    "email" in target
      ? await supabase.auth.verifyOtp({ email: target.email, token: code, type: "signup" })
      : await supabase.auth.verifyOtp({ phone: toE164(target.phone), token: code, type: "sms" });
  if (error) return fail(authErrorMessage(error.message));
  return ok(undefined);
}

export async function resendOtp(target: { email: string } | { phone: string }): Promise<Result> {
  if (!supabase) return ok(undefined);
  const { error } =
    "email" in target
      ? await supabase.auth.resend({ type: "signup", email: target.email })
      : await supabase.auth.signInWithOtp({ phone: toE164(target.phone) });
  if (error) return fail(authErrorMessage(error.message));
  return ok(undefined);
}

export async function sendPasswordReset(email: string): Promise<Result> {
  if (!supabase) {
    await wait(700);
    return ok(undefined);
  }
  try {
    const { error } = await withTimeout(supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin()}/auth/reset` }));
    if (error) return fail(authErrorMessage(error.message));
  } catch {
    return fail(SLOW);
  }
  return ok(undefined);
}

export async function updatePassword(password: string): Promise<Result> {
  if (!supabase) return ok(undefined);
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return fail(authErrorMessage(error.message));
  return ok(undefined);
}

/** Starts Google OAuth (redirects away). Returns an error only if it couldn't start. */
/** Is a social provider switched on in Supabase? (public settings endpoint; assume yes if unreachable) */
async function providerEnabled(provider: "google" | "apple"): Promise<boolean> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key ?? "" } });
    if (!res.ok) return true;
    const json = (await res.json()) as { external?: Record<string, boolean> };
    return json.external?.[provider] !== false;
  } catch {
    return true;
  }
}

export async function signInWithGoogle(): Promise<Result<"redirect" | "demo" | "unavailable">> {
  if (!supabase) return ok("demo");
  if (!(await providerEnabled("google"))) return ok("unavailable");
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin()}/auth/callback`, queryParams: { prompt: "select_account" } },
  });
  if (error) return fail(authErrorMessage(error.message));
  return ok("redirect");
}

/**
 * After a successful sign-in: copy the profile into the local store and
 * decide where to go next.
 */
export async function afterSignIn(): Promise<"profile" | "/bookings"> {
  if (!supabase) return "/bookings";
  const res = await fetchProfile();
  if (!res) return "profile";
  const p = res.profile;
  updateProfile({
    email: res.email ?? "",
    firstName: p?.first_name ?? "",
    lastName: p?.last_name ?? "",
    username: p?.username ?? "",
    avatar: p?.avatar_url ?? null,
  });
  return profileComplete(p) ? "/bookings" : "profile";
}

/** Prefill values for the profile form (e.g. name + photo from Google). */
export async function loadProfileDraft() {
  if (!supabase) return null;
  const res = await fetchProfile();
  if (!res) return null;
  return {
    email: res.email ?? "",
    firstName: res.profile?.first_name ?? "",
    lastName: res.profile?.last_name ?? "",
    username: res.profile?.username ?? "",
    avatar: res.profile?.avatar_url ?? null,
  };
}

async function dataUrlToBlob(url: string) {
  return (await fetch(url)).blob();
}

/** Save the profile; uploads the avatar if it is a freshly cropped data URL. */
export async function saveProfile(input: {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  avatar: string | null;
}): Promise<Result<"saved"> | { ok: false; error: string; field: "username" }> {
  const username = input.username.toLowerCase();
  if (!supabase) {
    await wait(600);
    if (DEMO.takenUsernames.includes(username)) return { ok: false, error: "taken", field: "username" };
    updateProfile({ ...(input.email ? { email: input.email } : {}), firstName: input.firstName, lastName: input.lastName, username, avatar: input.avatar });
    return ok("saved");
  }

  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return fail("Your session expired. Please sign in again.");

  const { data: clash } = await supabase.from("profiles").select("id").eq("username", username).neq("id", user.id).maybeSingle();
  if (clash) return { ok: false, error: "taken", field: "username" };

  let avatarUrl = input.avatar;
  if (input.avatar?.startsWith("data:")) {
    const path = `${user.id}/avatar-${Date.now()}.jpg`;
    const { error: upErr } = await supabase.storage
      .from("avatars")
      .upload(path, await dataUrlToBlob(input.avatar), { contentType: "image/jpeg", upsert: true });
    if (upErr) return fail("Couldn't upload your photo. Please try again.");
    avatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  }

  const email = user.email ?? user.phone ?? input.email;
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    email,
    first_name: input.firstName,
    last_name: input.lastName,
    username,
    avatar_url: avatarUrl,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    if (error.code === "23505") return { ok: false, error: "taken", field: "username" };
    return fail("Couldn't save your profile. Please try again.");
  }
  updateProfile({ email, firstName: input.firstName, lastName: input.lastName, username, avatar: avatarUrl });
  return ok("saved");
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
  setState({ bookingsSetUp: false });
}

export { authEnabled };
