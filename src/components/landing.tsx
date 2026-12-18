import Link from "next/link";
import { ImageIcon } from "lucide-react";

/**
 * Lo-fi dummy landing page from the design ("Landing Page — Lo-Fi (Dummy)").
 * Also used, faded, as the backdrop behind the auth modals.
 */
export function LandingPage({ interactive = true }: { interactive?: boolean }) {
  // Sign in / Join as creator share one size and shape so the pair matches (same as main).
  const btn = "inline-flex h-10 items-center justify-center rounded-[4px] border px-4 text-[14px] font-medium transition-colors";
  return (
    <div className="min-h-screen bg-white">
      {/* Pinned header: stays visible while the page scrolls */}
      <div className="sticky top-0 z-30 border-b border-line/70 bg-white/85 backdrop-blur-md">
        <header className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-10">
        <div className="h-7 w-[92px] rounded-md bg-[#e4e4e7]" />
        <nav className="flex items-center gap-2">
          {["Product", "Creators", "Pricing", "About"].map((l) => (
            <span key={l} className="rounded-md border border-line px-3 py-1 text-[12px] text-muted">
              {l}
            </span>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {interactive ? (
            <>
              <Link href="/login" className={`${btn} border-[#bdbdbd] bg-white text-[#4d4d4d] hover:bg-soft`}>
                Sign in
              </Link>
              <Link href="/login" className={`${btn} border-[#4d4d4d] bg-[#4d4d4d] text-white hover:bg-[#3d3d3d]`}>
                Join as creator
              </Link>
            </>
          ) : (
            <>
              <span className={`${btn} border-[#bdbdbd] bg-white text-[#4d4d4d]`}>Sign in</span>
              <span className={`${btn} border-[#4d4d4d] bg-[#4d4d4d] text-white`}>Join as creator</span>
            </>
          )}
        </div>
        </header>
      </div>

      <section className="mx-auto max-w-[1280px] px-10 pt-16 text-center">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-subtle">Placeholder · Eyebrow text</p>
        <h1 className="mx-auto mt-4 max-w-[680px] text-[56px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="mx-auto mt-5 max-w-[520px] text-[15px] leading-6 text-muted">
          Placeholder supporting copy for the landing page. This text stands in for the real messaging until the
          final content is ready.
        </p>
        <div className="mt-7 flex items-center justify-center gap-3">
          {interactive ? (
            <Link href="/login" className={`${btn} px-5 border-[#4d4d4d] bg-[#4d4d4d] text-white hover:bg-[#3d3d3d]`}>
              Get Started
            </Link>
          ) : (
            <span className={`${btn} px-5 border-[#4d4d4d] bg-[#4d4d4d] text-white`}>Get Started</span>
          )}
          <span className={`${btn} px-5 border-[#bdbdbd] bg-white text-[#4d4d4d]`}>Learn More</span>
        </div>
        <div className="mx-auto mt-14 grid h-[420px] max-w-[880px] place-items-center rounded-xl bg-[#ececee]">
          <span className="flex items-center gap-2 text-[12px] text-subtle">
            <ImageIcon className="size-4" /> Product visual placeholder
          </span>
        </div>
      </section>
    </div>
  );
}
