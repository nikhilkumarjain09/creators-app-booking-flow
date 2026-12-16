"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { afterSignIn } from "@/lib/auth-api";
import { supabase } from "@/lib/supabase";

/**
 * Protects signed-in pages when real auth is on: no session → /login,
 * unfinished profile → profile step. In demo mode it renders straight away.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      if (!data.session) return router.replace("/login");
      const next = await afterSignIn();
      if (!alive) return;
      if (next === "profile") router.replace("/login?step=profile");
      else setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") router.replace("/");
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [router]);

  if (!ready)
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="size-6 animate-spin-slow text-muted" />
      </div>
    );
  return <>{children}</>;
}
