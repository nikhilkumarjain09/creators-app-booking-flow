"use client";

import { ArrowUpRight, CalendarClock, Play, Sparkles } from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardContext";

/* C0 (alt) — Bookings: First-time intro (Hero + Get started) */
export function BookingsIntro() {
  const { navigate } = useDashboard();
  const go = () => navigate("/bookings/availability");

  return (
    <div className="px-8 pb-10 pt-9">
      <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">Bookings</h1>
      <p className="mt-1 text-[13px] text-muted">Get booked for 1:1 calls by fans and brands.</p>

      {/* Hero */}
      <section className="relative mt-6 overflow-hidden rounded-[18px] bg-[#141416] px-10 py-12 text-white min-[1200px]:px-14 min-[1200px]:py-14">
        {/* concentric rings */}
        <div aria-hidden className="pointer-events-none absolute right-[110px] top-1/2 hidden -translate-y-1/2 min-[1200px]:block">
          {[420, 320, 220].map((s) => (
            <span
              key={s}
              className="absolute left-1/2 top-1/2 rounded-full border border-white/[0.07]"
              style={{ width: s, height: s, transform: "translate(-50%,-50%)" }}
            />
          ))}
        </div>

        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/60">Bookings · 1:1 calls</p>
        <h2 className="mt-5 max-w-[520px] text-[36px] font-semibold leading-[1.15] tracking-[-0.02em]">
          Get paid for your time,
          <br />
          and let brands come to you
        </h2>
        <p className="mt-4 max-w-[540px] text-[14px] leading-[22px] text-white/70">
          Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and
          prices — and approve every request.
        </p>
        <button
          onClick={go}
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-[10px] bg-white px-5 text-[14px] font-medium text-ink hover:bg-white/90 cursor-pointer"
        >
          Set up bookings <ArrowUpRight className="size-4" />
        </button>
        <p className="mt-5 text-[12px] text-white/45">Takes about 3 minutes. Nothing goes live until you share your link.</p>

        {/* floating request card */}
        <div className="absolute right-[96px] top-[120px] hidden w-[290px] rotate-[3deg] min-[1200px]:block rounded-[14px] bg-white p-4 text-ink shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)]">
          <div className="flex items-start gap-2.5">
            <span className="grid size-7 place-items-center rounded-full bg-soft">
              <Play className="size-3 fill-ink text-ink" />
            </span>
            <div className="flex-1">
              <p className="text-[13px] font-semibold">Priya Sharma</p>
              <p className="text-[11px] text-muted">Video · 30 min · Thu 4:00 PM</p>
            </div>
            <span className="text-[15px] font-semibold">₹1,500</span>
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <span className="grid h-9 place-items-center rounded-lg border border-line text-[13px] font-medium">Decline</span>
            <span className="grid h-9 place-items-center rounded-lg bg-ink text-[13px] font-medium text-white">Accept</span>
          </div>
        </div>
        <span className="absolute right-[120px] top-[262px] hidden rotate-[3deg] min-[1200px]:flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-ink shadow-lg">
          <Sparkles className="size-3" /> Nike wants a collab call
        </span>
      </section>

      {/* Get started */}
      <section className="mt-5 rounded-[16px] border border-line">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">Get started · 2 steps + 1 optional</p>
          <div className="flex items-center gap-3">
            <span className="h-1 w-16 rounded-full bg-[#ececee]" />
            <span className="text-[12px] text-muted">0 of 2 done</span>
          </div>
        </div>
        <div className="grid grid-cols-2">
          <div className="border-r border-line p-6">
            <span className="grid size-7 place-items-center rounded-md border border-line text-[12px] font-medium text-ink-2">1</span>
            <h3 className="mt-4 text-[16px] font-semibold text-ink">Set your hours &amp; prices</h3>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <button
              onClick={go}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-ink px-3.5 text-[13px] font-medium text-white hover:bg-ink-2 cursor-pointer"
            >
              <CalendarClock className="size-3.5" /> Set hours &amp; prices
            </button>
          </div>
          <div className="p-6">
            <span className="grid size-7 place-items-center rounded-md border border-line text-[12px] font-medium text-ink-2">2</span>
            <h3 className="mt-4 flex items-center gap-2 text-[16px] font-semibold text-ink">
              Let AI take brand calls
              <span className="rounded-md bg-soft px-2 py-0.5 text-[11px] font-medium text-muted">Optional</span>
            </h3>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
