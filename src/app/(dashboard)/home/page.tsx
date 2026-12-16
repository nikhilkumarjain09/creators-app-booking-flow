"use client";

import { useSyncExternalStore } from "react";
import { useAppState } from "@/lib/store";

const noop = () => () => {};

/** Greeting by local time; prerenders as "Good afternoon" (as in the design). */
function useGreeting() {
  const h = useSyncExternalStore(noop, () => new Date().getHours(), () => 14);
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/* Home is a lo-fi placeholder in the design (seen behind the C51 notifications). */
export default function HomePage() {
  const first = useAppState((s) => s.profile.firstName);
  const greeting = useGreeting();
  return (
    <div className="px-8 pb-10 pt-9">
      <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">
        {greeting}, {first || "there"}
      </h1>
      <p className="mt-1 text-[14px] text-muted">Here&apos;s what&apos;s happening with your page today.</p>

      <div className="mt-7 grid grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[104px] rounded-xl border border-line p-4">
            <div className="h-2.5 w-24 rounded-full bg-[#e7e7ea]" />
            <div className="mt-3 h-5 w-14 rounded-md bg-[#ececee]" />
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        {[0, 1].map((i) => (
          <div key={i} className="h-[360px] rounded-xl border border-line p-5">
            <div className="h-2.5 w-[60%] rounded-full bg-[#e2e1dc]" />
            {[70, 45, 62, 62, 50].map((w, j) => (
              <div key={j} className="mt-4 h-2.5 rounded-full bg-[#ececee]" style={{ width: `${w}%` }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
