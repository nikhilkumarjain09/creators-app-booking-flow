"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { AuthBackdrop, AuthCard, FieldError } from "@/components/auth/fields";
import { afterSignIn } from "@/lib/auth-api";
import { supabase } from "@/lib/supabase";

/**
 * Landing spot after Google sign-in or an email confirmation link.
 * The Supabase client exchanges the ?code= for a session on load.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlError = params.get("error_description") || params.get("error");
    if (urlError) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(urlError.replace(/\+/g, " "));
      return;
    }
    if (!supabase) {
      router.replace("/login");
      return;
    }
    let done = false;
    const go = async () => {
      if (done) return;
      done = true;
      const next = await afterSignIn();
      router.replace(next === "profile" ? "/login?step=profile" : next);
    };
    const tokenHash = params.get("token_hash");
    const type = params.get("type");
    if (tokenHash && (type === "signup" || type === "email" || type === "email_change" || type === "magiclink")) {
      supabase.auth.verifyOtp({ token_hash: tokenHash, type }).then(({ error }) => {
        if (error) setError("This link has expired or was already used. Sign in, or request a new code.");
        else go();
      });
    } else {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) go();
      });
    }
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) go();
    });
    const t = setTimeout(() => !done && setError("We couldn't finish signing you in. The link may have expired."), 10000);
    return () => {
      sub.subscription.unsubscribe();
      clearTimeout(t);
    };
  }, [router]);

  return (
    <AuthBackdrop>
      <AuthCard className="max-w-[440px]">
        <div className="px-10 py-12 text-center">
          {error ? (
            <>
              <h1 className="text-[18px] font-semibold text-ink">Sign-in didn&apos;t complete</h1>
              <div className="mt-2 flex justify-center">
                <FieldError>{error}</FieldError>
              </div>
              <Link
                href="/login"
                className="mt-6 inline-flex h-11 items-center rounded-[10px] bg-ink px-5 text-[14px] font-medium text-white hover:bg-ink-2"
              >
                Back to sign in
              </Link>
            </>
          ) : (
            <>
              <Loader2 className="mx-auto size-6 animate-spin-slow text-muted" />
              <p className="mt-4 text-[15px] font-medium text-ink">Signing you in…</p>
            </>
          )}
        </div>
      </AuthCard>
    </AuthBackdrop>
  );
}
