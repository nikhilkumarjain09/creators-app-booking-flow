"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DM_Sans, Figtree, Urbanist } from "next/font/google";
import {
  BadgeCheck,
  Bell,
  CalendarDays,
  CreditCard,
  ImageIcon,
  Link,
  Lock,
  MoreHorizontal,
  Pin,
} from "lucide-react";
import { Avatar, Button, cn } from "@/components/ui";
import { setState, useAppState } from "@/lib/store";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dmsans" });
const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist" });

const COLORS = [
  { id: "purple", label: "Purple", hex: "#5b3df5" },
  { id: "charcoal", label: "Charcoal", hex: "#111111" },
  { id: "orange", label: "Orange", hex: "#f25c05" },
  { id: "red", label: "Red", hex: "#e5383b" },
];

const FONTS = [
  { id: "Geist", css: "var(--font-geist-sans)" },
  { id: "Figtree", css: "var(--font-figtree)" },
  { id: "DM Sans", css: "var(--font-dmsans)" },
  { id: "Urbanist", css: "var(--font-urbanist)" },
];

export function WebsitePreview() {
  const router = useRouter();
  const theme = useAppState((s) => s.theme);
  const profile = useAppState((s) => s.profile);
  const accent = COLORS.find((c) => c.id === theme.color)?.hex ?? COLORS[0].hex;
  const font = FONTS.find((f) => f.id === theme.font)?.css ?? FONTS[0].css;

  const setTheme = (patch: Partial<typeof theme>) => setState((s) => ({ theme: { ...s.theme, ...patch } }));
  const [leaving, setLeaving] = useState<"complete" | "skip" | null>(null);

  // Warm up the dashboard so the jump is instant once a button is pressed.
  useEffect(() => {
    router.prefetch("/bookings");
  }, [router]);

  const go = (which: "complete" | "skip") => {
    if (leaving) return;
    setLeaving(which);
    router.push("/bookings");
  };

  return (
    <div className={cn("min-h-screen bg-white", figtree.variable, dmSans.variable, urbanist.variable)}>
      <div className="mx-auto max-w-[1340px] px-8 pb-12 pt-6">
        <header className="text-center">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-ink">Here&apos;s your website</h1>
          <p className="mt-1 text-[14px] text-muted">Preview and customize the look — you can always change this later.</p>
        </header>

        <div className="mt-7 grid grid-cols-1 gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_420px] min-[1400px]:grid-cols-[minmax(0,1fr)_512px]">
          {/* Browser mock */}
          <div className="overflow-hidden rounded-2xl border border-line bg-[#f7f7f8] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex h-11 items-center gap-3 border-b border-line px-4">
              <div className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-[#d4d4d8]" />
                <span className="size-2.5 rounded-full bg-[#d4d4d8]" />
                <span className="size-2.5 rounded-full bg-[#d4d4d8]" />
              </div>
              <span className="rounded-md bg-white px-3 py-1 text-[11px] text-muted">creators.app/{profile.username}</span>
            </div>
            <div className="h-[690px] overflow-hidden bg-white" style={{ fontFamily: font }}>
              <MiniSite accent={accent} name={`${profile.firstName} ${profile.lastName}`} avatar={profile.avatar} />
            </div>
          </div>

          {/* Customize panel */}
          <div className="grid grid-cols-2 items-start gap-4 min-[1200px]:flex min-[1200px]:flex-col">
            <section className="rounded-2xl border border-line p-6">
              <h2 className="text-[18px] font-semibold text-ink">Make it yours</h2>
              <p className="mt-1.5 text-[14px] text-muted">Pick a look for your site. You can change this anytime.</p>

              <p className="mt-6 text-[13px] font-medium text-ink-2">Color</p>
              <div className="mt-3 flex gap-5">
                {COLORS.map((c) => (
                  <button key={c.id} onClick={() => setTheme({ color: c.id })} className="flex flex-col items-center gap-1.5 cursor-pointer">
                    <span
                      className={cn(
                        "grid size-11 place-items-center rounded-full transition-shadow",
                        theme.color === c.id ? "ring-2 ring-ink ring-offset-2" : "",
                      )}
                    >
                      <span className="size-10 rounded-full" style={{ background: c.hex }} />
                    </span>
                    <span className="text-[12px] text-muted">{c.label}</span>
                  </button>
                ))}
              </div>

              <p className="mt-6 text-[13px] font-medium text-ink-2">Font</p>
              <div className="mt-3 space-y-2">
                {FONTS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setTheme({ font: f.id })}
                    style={{ fontFamily: f.css }}
                    className={cn(
                      "flex h-12 w-full items-center gap-3 rounded-[10px] border px-4 text-left text-[14px] transition-colors cursor-pointer",
                      theme.font === f.id ? "border-ink bg-[#f4f4f5] text-ink" : "border-transparent bg-[#f4f4f5] text-ink-2 hover:border-line",
                    )}
                  >
                    <span className="text-[17px] font-medium">Aa</span>
                    {f.id}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-line p-6 text-[14px] text-ink-2">
              <p className="flex items-center gap-3">
                <ImageIcon className="size-4 text-ink-2" strokeWidth={1.75} /> Post exclusive content for your subscribers
              </p>
              <p className="flex items-center gap-3">
                <CreditCard className="size-4 text-ink-2" strokeWidth={1.75} /> Sell memberships &amp; one-off unlocks
              </p>
              <p className="flex items-center gap-3">
                <Link className="size-4 text-ink-2" strokeWidth={1.75} /> Replace every other bio link with this one
              </p>
            </section>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <Button variant="brand" size="lg" loading={leaving === "complete"} disabled={leaving === "skip"} onClick={() => go("complete")}>
            {leaving === "complete" ? "Saving your website…" : "Complete Building the Website"}
          </Button>
          <Button variant="secondary" size="lg" loading={leaving === "skip"} disabled={leaving === "complete"} onClick={() => go("skip")}>
            {leaving === "skip" ? "Opening dashboard…" : "Skip to Dashboard"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* A scaled-down creator site rendered inside the browser mock */
function MiniSite({ accent, name, avatar }: { accent: string; name: string; avatar: string | null }) {
  return (
    <div className="px-6 pb-6 text-ink">
      <nav className="flex h-12 items-center justify-between">
        <div className="flex gap-5 text-[11px]">
          <span className="border-b-2 border-ink pb-1 font-semibold">Home</span>
          <span className="text-muted">Exclusive</span>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="font-medium">Login</span>
          <span className="rounded-md px-3 py-1.5 font-medium text-white" style={{ background: accent }}>
            Join
          </span>
          <Bell className="size-3.5 text-muted" />
        </div>
      </nav>

      <div className="mt-4 grid grid-cols-[200px_1fr_160px] gap-4">
        {/* profile card */}
        <div>
          <div className="overflow-hidden rounded-xl border border-line">
            <div className="relative h-[152px] bg-[linear-gradient(180deg,#f5c9a1_0%,#e89a6b_45%,#5b4a63_100%)]">
              <svg viewBox="0 0 200 152" className="absolute inset-0 size-full" aria-hidden>
                <path d="M0 120 L200 112 L200 152 L0 152Z" fill="#2c2330" opacity=".8" />
                <path
                  d="M70 112 C80 90 95 78 104 70 C112 64 118 50 124 44 C128 40 132 42 130 48 C126 58 120 66 116 74 C130 84 140 98 148 112Z"
                  fill="#1d1820"
                />
                <circle cx="130" cy="38" r="6" fill="#1d1820" />
              </svg>
            </div>
            <div className="relative z-10 -mt-8 flex flex-col items-center px-3 pb-3">
              <span className="rounded-full p-[3px]" style={{ background: accent }}>
                <span className="block rounded-full border-2 border-white">
                  <Avatar name={name} src={avatar} size={54} />
                </span>
              </span>
              <p className="mt-1.5 flex items-center gap-1 text-[12px] font-semibold">
                {name} <BadgeCheck className="size-3" style={{ color: accent }} />
              </p>
              <p className="mt-1 text-center text-[9px] leading-[13px] text-muted">
                Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me feel good —
                one breath at a time.
              </p>
              <div className="mt-2.5 flex w-full gap-1.5">
                <span className="flex-1 rounded-md py-1.5 text-center text-[9px] font-medium text-white" style={{ background: accent }}>
                  Send Enquiry
                </span>
                <span className="flex-1 rounded-md border border-line py-1.5 text-center text-[9px] font-medium">Connect</span>
              </div>
            </div>
          </div>
          <div className="mt-3 rounded-xl border border-line p-3">
            <p className="text-[10px] font-semibold">Highlights</p>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {["Yoga", "Recipes", "Studio", "Talks", "Travel"].map((h) => (
                <div key={h} className="flex flex-col items-center gap-1">
                  <span className="size-6 rounded-full bg-[#ececee]" />
                  <span className="text-[7px] text-muted">{h}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* feed */}
        <div>
          <div className="flex gap-1.5 text-[9px]">
            <span className="rounded-full bg-ink px-2.5 py-1 font-medium text-white">All</span>
            <span className="rounded-full border border-line px-2.5 py-1">Members Only</span>
            <span className="rounded-full border border-line px-2.5 py-1">Public</span>
          </div>
          <p className="mt-3 text-[10px] font-semibold">Recent</p>
          <p className="mt-1.5 flex items-center gap-1 text-[8px] text-muted">
            <Pin className="size-2.5" /> Pinned · 1d ago
          </p>
          <div className="mt-1.5 grid h-[150px] grid-cols-[2fr_1fr] gap-1">
            <div className="grid place-items-center rounded-l-md bg-[#d9d8d5]">
              <ImageIcon className="size-3.5 text-[#8b8a87]" />
            </div>
            <div className="grid grid-rows-2 gap-1">
              <div className="grid place-items-center rounded-tr-md bg-[#d9d8d5]">
                <ImageIcon className="size-3 text-[#8b8a87]" />
              </div>
              <div className="grid grid-cols-2 gap-1">
                <div className="grid place-items-center bg-[#d9d8d5]">
                  <ImageIcon className="size-3 text-[#8b8a87]" />
                </div>
                <div className="grid place-items-center rounded-br-md bg-[#6b6a68] text-[11px] font-semibold text-white">+3</div>
              </div>
            </div>
          </div>
          <p className="mt-2 text-[9px]">Sunday market haul + what&apos;s in my studio bag this week</p>

          <p className="mt-4 text-[8px] text-muted">2d ago</p>
          <p className="mt-1 text-[9px] leading-[13px]">
            Three things I wish someone told me before my first year of teaching yoga: your body will not look like
            your students&apos; bodies, rest is a practice, and…{" "}
            <span className="font-medium" style={{ color: accent }}>
              see more
            </span>
          </p>
          <p className="mt-4 flex items-center gap-1 text-[8px] text-muted">
            <Lock className="size-2.5" /> Members only · 4d ago
          </p>
          <div className="mt-1.5 grid h-[130px] grid-cols-[1.4fr_1fr] gap-1">
            <div className="grid place-items-center rounded-l-md bg-[#d9d8d5]">
              <ImageIcon className="size-3.5 text-[#8b8a87]" />
            </div>
            <div className="grid grid-rows-2 gap-1">
              <div className="rounded-tr-md bg-[#d9d8d5]" />
              <div className="rounded-br-md bg-[#d9d8d5]" />
            </div>
          </div>
          <p className="mt-2 text-[9px]">Studio shoot</p>
        </div>

        {/* right column */}
        <div>
          <div
            className="relative overflow-hidden rounded-xl p-3 text-white"
            style={{ background: `linear-gradient(150deg, ${accent} 0%, #1b1530 100%)` }}
          >
            <span className="absolute -right-6 -top-6 size-24 rounded-full bg-white/10" />
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[7px] font-medium">
              <CalendarDays className="size-2" /> UPCOMING EVENT
            </span>
            <p className="mt-6 text-[12px] font-semibold leading-[15px]">Live Q&amp;A: Building a Slow Morning Routine</p>
            <span className="mt-2.5 inline-block rounded-md bg-white px-2 py-1 text-[8px] font-medium text-ink">Get Reminder</span>
          </div>
          <div className="mt-2 flex justify-center gap-1">
            <span className="h-1 w-3 rounded-full bg-ink" />
            <span className="size-1 rounded-full bg-[#d4d4d8]" />
            <span className="size-1 rounded-full bg-[#d4d4d8]" />
          </div>

          <div className="mt-3 flex items-center justify-between">
            <p className="text-[10px] font-semibold">Subscriptions</p>
            <span className="text-[8px] text-muted">See all ›</span>
          </div>
          {[
            { t: "Community", p: "₹499", d: "Community posts & Lives" },
            { t: "Inner Circle", p: "₹599", d: "Everything in Community + 1 call/month" },
          ].map((s) => (
            <div key={s.t} className="mt-2 rounded-lg border border-line p-2.5">
              <div className="flex items-start justify-between">
                <p className="text-[9px] font-medium">{s.t}</p>
                <MoreHorizontal className="size-3 text-muted" />
              </div>
              <p className="mt-1 text-[13px] font-semibold">
                {s.p}
                <span className="text-[8px] font-normal text-muted"> /mo</span>
              </p>
              <p className="text-[7.5px] text-muted">{s.d}</p>
              <span className="mt-2 block rounded-md py-1.5 text-center text-[8px] font-medium text-white" style={{ background: accent }}>
                Subscribe
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
