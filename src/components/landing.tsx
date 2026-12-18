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
  Users,
  Video,
} from "lucide-react";
import { ScrollLink } from "@/components/public/ScrollLink";

/** Brand mark, same artwork as the tab icon (src/app/icon.svg). */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      <rect width="64" height="64" rx="15" fill="#0f0f10" />
      <path
        d="M41.5 22.6A13 13 0 1 0 41.5 41.4"
        fill="none"
        stroke="#fff"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="45" cy="32" r="4.5" fill="#5b3df5" />
    </svg>
  );
}

const NAV = [
  { label: "Features", id: "features" },
  { label: "Bookings", id: "bookings" },
  { label: "Memberships", id: "memberships" },
  { label: "Pricing", id: "pricing" },
];

/**
 * Marketing landing page. Also rendered, faded, as the backdrop behind
 * the auth modals (interactive = false).
 */
export function LandingPage({ interactive = true }: { interactive?: boolean }) {
  const Cta = interactive ? Link : "span";
  const btn =
    "inline-flex h-10 items-center justify-center rounded-[4px] px-4 text-[14px] font-medium transition-colors";

  return (
    <div className="min-h-screen bg-white">
      {/* Pinned header: stays visible while the page scrolls */}
      <div className="sticky top-0 z-30 border-b border-line/70 bg-white/85 backdrop-blur-md">
        <header className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-10">
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
              Creators.app
            </span>
          </div>
          <nav className="flex items-center gap-8">
            {NAV.map((l) =>
              interactive ? (
                <ScrollLink
                  key={l.id}
                  to={l.id}
                  className="text-[14px] text-muted transition-colors hover:text-ink"
                >
                  {l.label}
                </ScrollLink>
              ) : (
                <span key={l.id} className="text-[14px] text-muted">
                  {l.label}
                </span>
              ),
            )}
          </nav>
          <div className="flex items-center gap-2.5">
            <Cta
              href="/login"
              className={`${btn} border border-[#bdbdbd] bg-white text-[#4d4d4d] hover:bg-soft`}
            >
              Sign in
            </Cta>
            <Cta
              href="/login"
              className={`${btn} border border-[#4d4d4d] bg-[#4d4d4d] text-white hover:bg-[#3d3d3d]`}
            >
              Join as creator
            </Cta>
          </div>
        </header>
      </div>

      {/* Hero */}
      <section className="mx-auto max-w-[1280px] px-10 pt-16 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-[12px] font-medium text-ink-2">
          <Sparkles className="size-3.5 text-brand" /> Now with paid 1:1 calls
          &amp; brand bookings
        </p>
        <h1 className="mx-auto mt-5 max-w-[760px] text-[56px] font-semibold leading-[1.08] tracking-[-0.025em] text-ink">
          Turn your audience into a business you own
        </h1>
        <p className="mx-auto mt-5 max-w-[560px] text-[16px] leading-[26px] text-muted">
          One link for everything you sell: memberships, exclusive posts, paid
          video calls and brand collabs. Set your prices, approve every booking,
          and get paid straight to your bank.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Cta
            href="/login"
            className={`${btn} h-11 gap-2 px-5 bg-[#4d4d4d] text-white hover:bg-[#3d3d3d]`}
          >
            Start for free <ArrowRight className="size-4" />
          </Cta>
          <Cta
            href="/creator/maya"
            className={`${btn} h-11 px-5 border border-[#bdbdbd] bg-white text-[#4d4d4d] hover:bg-soft`}
          >
            See a creator page
          </Cta>
        </div>
        <p className="mt-4 flex items-center justify-center gap-4 text-[12px] text-muted">
          {["No monthly fee", "Payouts in 2 days", "Set up in 3 minutes"].map(
            (t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="size-3.5 text-success" strokeWidth={2.5} />{" "}
                {t}
              </span>
            ),
          )}
        </p>

        <ProductVisual />
      </section>

      {/* Social proof */}
      <section className="mx-auto mt-16 max-w-[1080px] px-10 text-center">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-subtle">
          Trusted by 40,000+ creators · brands booking calls every day
        </p>
        <div className="mt-5 flex items-center justify-center gap-12 text-[18px] font-semibold tracking-[-0.01em] text-[#b4b4bb]">
          {["Mamaearth", "Lenskart", "Zomato", "boAt", "Nykaa", "Myntra"].map(
            (b) => (
              <span key={b}>{b}</span>
            ),
          )}
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="mx-auto mt-20 grid scroll-mt-20 max-w-[1080px] grid-cols-3 gap-5 px-10"
      >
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
            <h3 className="mt-5 text-[16px] font-semibold text-ink">
              {f.title}
            </h3>
            <p className="mt-2 text-[14px] leading-[22px] text-muted">
              {f.body}
            </p>
          </div>
        ))}
      </section>

      <Spotlights />

      <Pricing Cta={Cta} />

      {/* Bottom CTA */}
      <section className="mx-auto mb-16 mt-20 max-w-[1080px] px-10">
        <div className="flex items-center justify-between rounded-2xl bg-[#141416] px-10 py-10 text-white">
          <div>
            <h2 className="text-[28px] font-semibold tracking-[-0.02em]">
              Your page is 3 minutes away
            </h2>
            <p className="mt-2 text-[14px] text-white/60">
              Claim creators.app/yourname before someone else does.
            </p>
          </div>
          <Cta
            href="/login"
            className={`${btn} h-11 gap-2 bg-white px-5 text-ink hover:bg-white/90`}
          >
            Join as creator <ArrowRight className="size-4" />
          </Cta>
        </div>
        <footer className="mt-10 flex items-center justify-between text-[13px] text-muted">
          <span className="flex items-center gap-2">
            <LogoMark size={20} /> © 2026 Creators.app
          </span>
          <span className="flex gap-6">
            <Cta href="/terms" className="transition-colors hover:text-ink">
              Terms
            </Cta>
            <Cta href="/privacy" className="transition-colors hover:text-ink">
              Privacy
            </Cta>
            <Cta href="/help" className="transition-colors hover:text-ink">
              Help centre
            </Cta>
          </span>
        </footer>
      </section>
    </div>
  );
}

/* Bookings + Memberships spotlights (targets of the header nav) */
function Spotlights() {
  const card =
    "rounded-2xl border border-line bg-white p-5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.2)]";
  return (
    <div className="mx-auto mt-24 max-w-[1080px] space-y-24 px-10">
      <section
        id="bookings"
        className="grid scroll-mt-20 grid-cols-2 items-center gap-14"
      >
        <SpotlightCopy
          eyebrow="Bookings"
          title="Paid calls, on your terms"
          body="Share your open hours once. Fans and brands pick a slot, pay upfront, and wait for your yes."
          points={[
            "Set your own prices for video and voice",
            "Approve or decline every request",
            "Payment held until you accept",
          ]}
        />
        <div className="rounded-2xl bg-[linear-gradient(180deg,#f7f5ff_0%,#f4f4f5_100%)] p-8">
          <div className={card}>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
              Your offerings
            </p>
            {[
              {
                icon: Video,
                name: "1:1 video call",
                meta: "30 min",
                price: "₹1,500",
              },
              {
                icon: Phone,
                name: "Voice call",
                meta: "15 min",
                price: "₹800",
              },
            ].map((o) => (
              <div
                key={o.name}
                className="mt-3 flex items-center justify-between rounded-xl border border-line px-3.5 py-3"
              >
                <span className="flex items-center gap-2.5 text-[13px] text-ink">
                  <span className="grid size-8 place-items-center rounded-lg bg-[#f1eeff] text-brand">
                    <o.icon className="size-4" />
                  </span>
                  <span>
                    <span className="block font-medium">{o.name}</span>
                    <span className="text-[12px] text-muted">{o.meta}</span>
                  </span>
                </span>
                <span className="text-[14px] font-semibold text-ink">
                  {o.price}
                </span>
              </div>
            ))}
            <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
              Thu, 17 Dec
            </p>
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {["10:00", "11:30", "4:00", "6:30"].map((t, i) => (
                <span
                  key={t}
                  className={`grid h-8 place-items-center rounded-lg border text-[12px] font-medium ${
                    i === 2
                      ? "border-ink bg-ink text-white"
                      : "border-line text-ink-2"
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="memberships"
        className="grid scroll-mt-20 grid-cols-2 items-center gap-14"
      >
        <div className="rounded-2xl bg-[linear-gradient(180deg,#f7f5ff_0%,#f4f4f5_100%)] p-8">
          <div className={card}>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
                Membership tiers
              </p>
              <span className="flex items-center gap-1 text-[12px] text-muted">
                <Users className="size-3.5" /> 412 members
              </span>
            </div>
            {[
              {
                name: "Inner Circle",
                price: "₹599/mo",
                perks: "Weekly live class · members-only posts",
                hot: true,
              },
              {
                name: "Supporter",
                price: "₹199/mo",
                perks: "Monthly Q&A · early access",
                hot: false,
              },
            ].map((t) => (
              <div
                key={t.name}
                className={`mt-3 rounded-xl border px-3.5 py-3 ${t.hot ? "border-brand bg-[#faf9ff]" : "border-line"}`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[13px] font-medium text-ink">
                    <Crown
                      className={`size-3.5 ${t.hot ? "text-brand" : "text-muted"}`}
                    />{" "}
                    {t.name}
                  </span>
                  <span className="text-[14px] font-semibold text-ink">
                    {t.price}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-muted">{t.perks}</p>
              </div>
            ))}
            <div className="mt-4 flex items-center justify-between rounded-xl bg-soft px-3.5 py-2.5 text-[12px] text-ink-2">
              <span>Recurring this month</span>
              <span className="font-semibold text-ink">₹2,46,788</span>
            </div>
          </div>
        </div>
        <SpotlightCopy
          eyebrow="Memberships"
          title="Recurring income from your biggest fans"
          body="Create monthly tiers with members-only posts, live sessions and perks. Fans subscribe from your page in two taps."
          points={[
            "Unlimited tiers and exclusive posts",
            "Automatic monthly billing via UPI & cards",
            "See who joined, renewed or churned",
          ]}
        />
      </section>
    </div>
  );
}

function SpotlightCopy({
  eyebrow,
  title,
  body,
  points,
}: {
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
}) {
  return (
    <div>
      <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-brand">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink">
        {title}
      </h2>
      <p className="mt-3 text-[15px] leading-[24px] text-muted">{body}</p>
      <ul className="mt-5 space-y-2.5">
        {points.map((p) => (
          <li
            key={p}
            className="flex items-center gap-2 text-[14px] text-ink-2"
          >
            <Check className="size-4 text-success" strokeWidth={2.5} /> {p}
          </li>
        ))}
      </ul>
    </div>
  );
}

const PLANS = [
  {
    name: "Free",
    price: "₹0",
    period: "/month",
    fee: "Free forever · no transaction fees",
    blurb: "Everything you need to start earning.",
    features: [
      "Creator page & link in bio",
      "Paid 1:1 calls",
      "Memberships & exclusive posts",
      "Payouts in 2 days",
    ],
    featured: false,
  },
  {
    name: "Pro",
    price: "₹499",
    period: "/month",
    fee: "Billed monthly · cancel anytime",
    blurb: "For creators ready to grow and work with brands.",
    features: [
      "Everything in Free",
      "AI agent for brand inquiries",
      "Custom domain & branding",
      "Priority support",
    ],
    featured: true,
  },
];

function Pricing({ Cta }: { Cta: typeof Link | "span" }) {
  return (
    <section
      id="pricing"
      className="mx-auto mt-24 max-w-[1080px] scroll-mt-20 px-10 text-center"
    >
      <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-brand">
        Pricing
      </p>
      <h2 className="mt-3 text-[32px] font-semibold tracking-[-0.02em] text-ink">
        Free to start. Pay only when you earn.
      </h2>
      <p className="mt-3 text-[15px] text-muted">
        No setup costs, no transaction fees, no lock-in. Upgrade when you want more.
      </p>
      <div className="mx-auto mt-10 grid max-w-[760px] grid-cols-2 gap-5 text-left">
        {PLANS.map((p) => (
          <div
            key={p.name}
            className={`relative flex flex-col rounded-2xl border p-6 ${p.featured ? "border-ink shadow-[0_20px_40px_-24px_rgba(0,0,0,0.3)]" : "border-line"}`}
          >
            {p.featured && (
              <span className="absolute right-5 top-5 rounded-full bg-[#f1eeff] px-2.5 py-0.5 text-[11px] font-medium text-brand">
                Most popular
              </span>
            )}
            <h3 className="text-[16px] font-semibold text-ink">{p.name}</h3>
            <p className="mt-1 text-[13px] text-muted">{p.blurb}</p>
            <p className="mt-5 flex items-baseline gap-1">
              <span className="text-[36px] font-semibold tracking-[-0.02em] text-ink">
                {p.price}
              </span>
              <span className="text-[14px] text-muted">{p.period}</span>
            </p>
            <p className="mt-1 text-[13px] font-medium text-ink-2">{p.fee}</p>
            <ul className="mt-5 flex-1 space-y-2.5 border-t border-line pt-5">
              {p.features.map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-2 text-[14px] text-ink-2"
                >
                  <Check className="size-4 text-success" strokeWidth={2.5} />{" "}
                  {f}
                </li>
              ))}
            </ul>
            <Cta
              href="/login"
              className={`mt-6 inline-flex h-10 items-center justify-center rounded-[10px] px-4 text-[14px] font-medium transition-colors ${
                p.featured
                  ? "bg-[#4d4d4d] text-white hover:bg-[#3d3d3d]"
                  : "border border-[#bdbdbd] bg-white text-[#4d4d4d] hover:bg-soft"
              }`}
            >
              {p.featured ? "Start with Pro" : "Start for free"}
            </Cta>
          </div>
        ))}
      </div>
    </section>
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
          <p className="mt-0.5 text-[12px] text-muted">
            Yoga teacher · 128K followers
          </p>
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
            <div className="rounded-xl bg-brand py-2.5 text-center text-[13px] font-medium text-white">
              Book a call
            </div>
          </div>
        </div>
      </div>

      {/* bookings */}
      <div className="absolute left-[330px] top-16 w-[340px] rounded-2xl border border-line bg-white p-5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)]">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
          Needs your response
        </p>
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
            <span className="grid h-8 place-items-center rounded-lg border border-line text-[12px] font-medium">
              Decline
            </span>
            <span className="grid h-8 place-items-center rounded-lg bg-ink text-[12px] font-medium text-white">
              Accept
            </span>
          </div>
        </div>
        <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
          Upcoming
        </p>
        {[
          { n: "Kabir Singh", t: "Today · 4:00 PM", k: Video },
          { n: "Ananya Rao", t: "Wed · 6:00 PM", k: Phone },
        ].map((c) => (
          <div key={c.n} className="mt-2.5 flex items-center justify-between">
            <span className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full bg-soft text-[11px] font-medium">
                {c.n[0]}
              </span>
              <span>
                <span className="block text-[13px] font-medium text-ink">
                  {c.n}
                </span>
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
        <p className="mt-2 text-[30px] font-semibold tracking-[-0.02em]">
          ₹84,300
        </p>
        <p className="mt-1 flex items-center gap-1 text-[12px] text-[#4ade80]">
          <TrendingUp className="size-3.5" /> +18% vs last month
        </p>
        <div className="mt-5 flex h-16 items-end gap-1.5">
          {[30, 45, 38, 60, 52, 74, 90].map((h, i) => (
            <span
              key={i}
              className="flex-1 rounded-sm bg-white/15"
              style={{
                height: `${h}%`,
                background: i === 6 ? "#5b3df5" : undefined,
              }}
            />
          ))}
        </div>
      </div>
      <div className="absolute bottom-10 right-10 w-[220px] rounded-2xl border border-line bg-white p-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)]">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
          <CalendarCheck className="size-4 text-success" /> Nike booked a collab
          call
        </p>
        <p className="mt-1 text-[12px] leading-[18px] text-muted">
          Budget ₹2–3L · Reels + Story · AI summary ready
        </p>
      </div>
    </div>
  );
}
