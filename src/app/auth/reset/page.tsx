"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { AuthBackdrop, AuthCard, FieldError, PasswordInput } from "@/components/auth/fields";
import { Button } from "@/components/ui";
import { afterSignIn, updatePassword } from "@/lib/auth-api";
import { supabase } from "@/lib/supabase";

/** Opened from the password-reset email: lets the user pick a new password. */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabase) {
      // No real auth on this deployment, so a reset link can't be honoured.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState("invalid");
      return;
    }
    const sb = supabase;
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN")) setState("ready");
    });
    // Links from our email template carry ?token_hash=…&type=recovery, which can be
    // verified in any browser (unlike the default PKCE link).
    const params = new URLSearchParams(window.location.search);
    const tokenHash = params.get("token_hash");
    if (tokenHash) {
      sb.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" }).then(({ error }) => {
        setState(error ? "invalid" : "ready");
        window.history.replaceState(null, "", "/auth/reset");
      });
    } else {
      sb.auth.getSession().then(({ data }) => setState(data.session ? "ready" : "checking"));
    }
    const t = setTimeout(() => setState((s) => (s === "checking" ? "invalid" : s)), 6000);
    return () => {
      sub.subscription.unsubscribe();
      clearTimeout(t);
    };
  }, []);

  return (
    <AuthBackdrop>
      <AuthCard className="max-w-[560px]">
        <div className="px-12 pb-10 pt-10">
          {state === "checking" && (
            <div className="py-6 text-center">
              <Loader2 className="mx-auto size-6 animate-spin-slow text-muted" />
              <p className="mt-4 text-[15px] font-medium text-ink">Checking your reset link…</p>
            </div>
          )}
          {state === "invalid" && (
            <div className="text-center">
              <h1 className="text-[18px] font-semibold text-ink">This reset link has expired</h1>
              <p className="mt-2 text-[14px] text-muted">Request a new one from the sign-in screen.</p>
              <Link
                href="/login"
                className="mt-6 inline-flex h-11 items-center rounded-[10px] bg-ink px-5 text-[14px] font-medium text-white hover:bg-ink-2"
              >
                Back to sign in
              </Link>
            </div>
          )}
          {state === "ready" && (
            <form
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                if (pw.length < 8 || !/[\d\W_]/.test(pw))
                  return setError("Password is too weak. Use at least 8 characters with a number or symbol.");
                if (pw !== confirm) return setError("Passwords don't match.");
                setLoading(true);
                const res = await updatePassword(pw);
                if (!res.ok) {
                  setLoading(false);
                  return setError(res.error);
                }
                const next = await afterSignIn();
                router.replace(next === "profile" ? "/login?step=profile" : next);
              }}
            >
              <h1 className="text-[16px] font-semibold text-ink">Set a new password</h1>
              <p className="mt-1 text-[14px] text-muted">Choose a password you haven&apos;t used before.</p>
              <div className="mt-5 space-y-3">
                <PasswordInput
                  autoFocus
                  autoComplete="new-password"
                  placeholder="New password"
                  value={pw}
                  error={!!error}
                  onChange={(e) => {
                    setPw(e.target.value);
                    setError(null);
                  }}
                />
                <PasswordInput
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  value={confirm}
                  error={!!error}
                  onChange={(e) => {
                    setConfirm(e.target.value);
                    setError(null);
                  }}
                />
              </div>
              {error ? <FieldError>{error}</FieldError> : <p className="mt-2 text-[13px] text-muted">Use 8+ characters with a number or symbol.</p>}
              <Button type="submit" size="lg" className="mt-6 w-full" disabled={!pw || !confirm} loading={loading}>
                Update password
              </Button>
            </form>
          )}
        </div>
      </AuthCard>
    </AuthBackdrop>
  );
}
