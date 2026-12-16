"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Shared dashboard state:
 *  - callPhase: simulated clock for the next call (Kabir Singh, 4:00 PM).
 *      later → soon (join window opens, 10 min before) → live (call started)
 *  - navigation guard so pages with unsaved changes can intercept leaving.
 */

export type CallPhase = "later" | "soon" | "live";

type Guard = (href: string) => boolean; // return true to block

type Ctx = {
  callPhase: CallPhase;
  setCallPhase: (p: CallPhase) => void;
  navigate: (href: string) => void;
  setGuard: (g: Guard | null) => void;
};

const DashboardCtx = createContext<Ctx | null>(null);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [callPhase, setCallPhase] = useState<CallPhase>("later");
  const guard = useRef<Guard | null>(null);

  // Demo timeline: the join window opens ~12s after landing on the dashboard,
  // and the call "starts" ~25s after that (unless the user already moved it on).
  useEffect(() => {
    if (callPhase === "later") {
      const t = setTimeout(() => setCallPhase("soon"), 12000);
      return () => clearTimeout(t);
    }
    if (callPhase === "soon") {
      const t = setTimeout(() => setCallPhase("live"), 25000);
      return () => clearTimeout(t);
    }
  }, [callPhase]);

  const navigate = useCallback(
    (href: string) => {
      if (guard.current?.(href)) return;
      router.push(href);
    },
    [router],
  );

  const setGuard = useCallback((g: Guard | null) => {
    guard.current = g;
  }, []);

  return (
    <DashboardCtx.Provider value={{ callPhase, setCallPhase, navigate, setGuard }}>{children}</DashboardCtx.Provider>
  );
}

export function useDashboard() {
  const c = useContext(DashboardCtx);
  if (!c) throw new Error("useDashboard outside provider");
  return c;
}
