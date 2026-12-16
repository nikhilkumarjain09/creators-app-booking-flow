import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  Clock,
  Crown,
  Handshake,
  IndianRupee,
  Phone,
  Sparkles,
  TrendingUp,
  Video,
} from "lucide-react";

/** Brand mark, same artwork as the tab icon (src/app/icon.svg). */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      <rect width="64" height="64" rx="15" fill="#0f0f10" />
      <path d="M41.5 22.6A13 13 0 1 0 41.5 41.4" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <circle cx="45" cy="32" r="4.5" fill="#5b3df5" />
    </svg>
  );
}

const NAV = ["Features", "Bookings", "Memberships", "Pricing"];

/**
 * Marketing landing page. Also rendered, faded, as the backdrop behind
 * the auth modals (interactive = false).
 */
export function LandingPage({ interactive = true }: { interactive?: boolean }) {
  const Cta = interactive ? Link : "span";
  const btn = "inline-flex h-10 items-center justify-center rounded-[10px] px-4 text-[14px] font-medium transition-colors";

  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-10">
        <div className="flex items-center gap-2.5">
          <LogoMark />
          <span className="text-[17px] font-semibold tracking-[-0.01em] text-ink">Creators.app</span>
        </div>
        <nav className="flex items-center gap-8">
          {NAV.map((l) => (
            <span key={l} className="text-[14px] text-muted">
              {l}
            </span>
          ))}
        </nav>
        <div className="flex items-center gap-2.5">
          <Cta href="/login" className={`${btn} border border-line bg-white text-ink hover:bg-soft`}>
            Sign in
          </Cta>
          <Cta href="/login" className={`${btn} border border-ink bg-ink text-white hover:bg-ink-2`}>
            Join as creator
          </Cta>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-[1280px] px-10 pt-16 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-[12px] font-medium text-ink-2">
          <Sparkles className="size-3.5 text-brand" /> Now with paid 1:1 calls &amp; brand bookings
        </p>
        <h1 className="mx-auto mt-5 max-w-[760px] text-[56px] font-semibold leading-[1.08] tracking-[-0.025em] text-ink">
          Turn your audience into a business you own
        </h1>
        <p className="mx-auto mt-5 max-w-[560px] text-[16px] leading-[26px] text-muted">
          One link for everything you sell: memberships, exclusive posts, paid video calls and brand collabs. Set
          your prices, approve every booking, and get paid straight to your bank.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Cta href="/login" className={`${btn} h-11 gap-2 bg-ink px-5 text-white hover:bg-ink-2`}>
            Start for free <ArrowRight className="size-4" />
          </Cta>
          <Cta href="/login" className={`${btn} h-11 border border-line px-5 text-ink hover:bg-soft`}>
            See a creator page
          </Cta>
        </div>
        <p className="mt-4 flex items-center justify-center gap-4 text-[12px] text-muted">
          {["No monthly fee", "Payouts in 2 days", "Set up in 3 minutes"].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <Check className="size-3.5 text-success" strokeWidth={2.5} /> {t}
            </span>
          ))}
        </p>

        <ProductVisual />
      </section>

      {/* Social proof */}
      <section className="mx-auto mt-16 max-w-[1080px] px-10 text-center">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-subtle">
          Trusted by 40,000+ creators · brands booking calls every day
        </p>
        <div className="mt-5 flex items-center justify-center gap-12 text-[18px] font-semibold tracking-[-0.01em] text-[#b4b4bb]">
          {["Mamaearth", "Lenskart", "Zomato", "boAt", "Nykaa", "Myntra"].map((b) => (
            <span key={b}>{b}</span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto mt-20 grid max-w-[1080px] grid-cols-3 gap-5 px-10">
        {[
          {
            icon: Video,
            title: "Paid 1:1 calls",
            body: "Fans book video or voice calls from your open hours. You approve every request; we hold payment until you do.",
          },
          {
            icon: Crown,
            title: "Memberships & exclusives",
            body: "Offer monthly tiers, members-only posts and one-off unlocks, all from the same link in your bio.",
          },
          {
            icon: Handshake,
            title: "Brand collabs on autopilot",
            body: "Brands book a call to pitch you. Your AI agent finds out budget and timeline, then sends you a summary.",
          },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-line p-6">
            <span className="grid size-10 place-items-center rounded-xl bg-[#f1eeff] text-brand">
              <f.icon className="size-5" />
            </span>
            <h3 className="mt-5 text-[16px] font-semibold text-ink">{f.title}</h3>
            <p className="mt-2 text-[14px] leading-[22px] text-muted">{f.body}</p>
          </div>
        ))}
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto mb-16 mt-20 max-w-[1080px] px-10">
        <div className="flex items-center justify-between rounded-2xl bg-[#141416] px-10 py-10 text-white">
          <div>
            <h2 className="text-[28px] font-semibold tracking-[-0.02em]">Your page is 3 minutes away</h2>
            <p className="mt-2 text-[14px] text-white/60">Claim creators.app/yourname before someone else does.</p>
          </div>
          <Cta href="/login" className={`${btn} h-11 gap-2 bg-white px-5 text-ink hover:bg-white/90`}>
            Join as creator <ArrowRight className="size-4" />
          </Cta>
        </div>
        <footer className="mt-10 flex items-center justify-between text-[13px] text-muted">
          <span className="flex items-center gap-2">
            <LogoMark size={20} /> © 2026 Creators.app
          </span>
          <span className="flex gap-6">
            <span>Terms</span>
            <span>Privacy</span>
            <span>Help centre</span>
          </span>
        </footer>
      </section>
    </div>
  );
}

/* A product shot built from real UI pieces: creator page + bookings + earnings */
function ProductVisual() {
  return (
    <div className="relative mx-auto mt-14 h-[420px] max-w-[960px] overflow-hidden rounded-2xl border border-line bg-[linear-gradient(180deg,#f7f5ff_0%,#f4f4f5_100%)] text-left">
      {/* creator profile card */}
      <div className="absolute left-10 top-10 w-[260px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)]">
        <div className="h-[110px] bg-[linear-gradient(180deg,#f5c9a1_0%,#e89a6b_45%,#5b4a63_100%)]" />
        <div className="-mt-9 flex flex-col items-center px-5 pb-5">
          <span className="rounded-full bg-brand p-[3px]">
            <span className="grid size-16 place-items-center rounded-full border-[3px] border-white bg-[#ece8ff] text-[20px] font-semibold text-brand">
              MC
            </span>
          </span>
          <p className="mt-2 flex items-center gap-1 text-[15px] font-semibold text-ink">
            Maya Chen <BadgeCheck className="size-4 text-brand" />
          </p>
          <p className="mt-0.5 text-[12px] text-muted">Yoga teacher · 128K followers</p>
          <div className="mt-4 w-full space-y-2">
            <div className="flex items-center justify-between rounded-xl border border-line px-3 py-2.5">
              <span className="flex items-center gap-2 text-[13px] text-ink">
                <Video className="size-3.5 text-muted" /> 1:1 video call
              </span>
              <span className="text-[13px] font-semibold">₹1,500</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-line px-3 py-2.5">
              <span className="flex items-center gap-2 text-[13px] text-ink">
                <Crown className="size-3.5 text-muted" /> Inner Circle
              </span>
              <span className="text-[13px] font-semibold">₹599/mo</span>
            </div>
            <div className="rounded-xl bg-brand py-2.5 text-center text-[13px] font-medium text-white">Book a call</div>
          </div>
        </div>
      </div>

      {/* bookings */}
      <div className="absolute left-[330px] top-16 w-[340px] rounded-2xl border border-line bg-white p-5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)]">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">Needs your response</p>
        <div className="mt-3 rounded-xl border border-line p-3.5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[14px] font-semibold text-ink">Priya Sharma</p>
              <p className="mt-0.5 flex items-center gap-1 text-[12px] text-muted">
                <Video className="size-3" /> Video · 30 min · Thu 4:00 PM
              </p>
            </div>
            <span className="text-[14px] font-semibold">₹1,500</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <span className="grid h-8 place-items-center rounded-lg border border-line text-[12px] font-medium">Decline</span>
            <span className="grid h-8 place-items-center rounded-lg bg-ink text-[12px] font-medium text-white">Accept</span>
          </div>
        </div>
        <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">Upcoming</p>
        {[
          { n: "Kabir Singh", t: "Today · 4:00 PM", k: Video },
          { n: "Ananya Rao", t: "Wed · 6:00 PM", k: Phone },
        ].map((c) => (
          <div key={c.n} className="mt-2.5 flex items-center justify-between">
            <span className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full bg-soft text-[11px] font-medium">{c.n[0]}</span>
              <span>
                <span className="block text-[13px] font-medium text-ink">{c.n}</span>
                <span className="flex items-center gap-1 text-[11px] text-muted">
                  <c.k className="size-3" /> {c.t}
                </span>
              </span>
            </span>
            <span className="flex items-center gap-1 text-[11px] text-muted">
              <Clock className="size-3" /> Confirmed
            </span>
          </div>
        ))}
      </div>

      {/* earnings */}
      <div className="absolute right-10 top-10 w-[220px] rounded-2xl bg-[#141416] p-5 text-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)]">
        <p className="flex items-center gap-1.5 text-[12px] text-white/60">
          <IndianRupee className="size-3.5" /> Earned this month
        </p>
        <p className="mt-2 text-[30px] font-semibold tracking-[-0.02em]">₹84,300</p>
        <p className="mt-1 flex items-center gap-1 text-[12px] text-[#4ade80]">
          <TrendingUp className="size-3.5" /> +18% vs last month
        </p>
        <div className="mt-5 flex h-16 items-end gap-1.5">
          {[30, 45, 38, 60, 52, 74, 90].map((h, i) => (
            <span key={i} className="flex-1 rounded-sm bg-white/15" style={{ height: `${h}%`, background: i === 6 ? "#5b3df5" : undefined }} />
          ))}
        </div>
      </div>
      <div className="absolute bottom-10 right-10 w-[220px] rounded-2xl border border-line bg-white p-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)]">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
          <CalendarCheck className="size-4 text-success" /> Nike booked a collab call
        </p>
        <p className="mt-1 text-[12px] leading-[18px] text-muted">Budget ₹2–3L · Reels + Story · AI summary ready</p>
      </div>
    </div>
  );
}
