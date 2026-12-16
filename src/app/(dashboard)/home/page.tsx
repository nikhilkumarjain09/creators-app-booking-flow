"use client";

import { useSyncExternalStore } from "react";
import {
  ArrowRight,
  CalendarDays,
  CalendarRange,
  Check,
  Copy,
  Eye,
  Gem,
  Globe,
  IndianRupee,
  Inbox,
  Mic,
  PenSquare,
  Sparkles,
  TrendingUp,
  Video,
} from "lucide-react";
import { Avatar, Button, cn, useToast } from "@/components/ui";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import { useAppState } from "@/lib/store";
import { INITIAL_REQUESTS, INITIAL_UPCOMING, inr } from "@/lib/bookings-data";

const noop = () => () => {};

/** True once the page has scrolled, to show the pinned header's divider. */
const subscribeScroll = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
};
function useScrolled() {
  return useSyncExternalStore(subscribeScroll, () => window.scrollY > 8, () => false);
}

/** Greeting by local time; prerenders as "Good afternoon". */
function useGreeting() {
  const h = useSyncExternalStore(noop, () => new Date().getHours(), () => 14);
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

const ACTIVITY = [
  { icon: IndianRupee, text: "Ananya Rao paid ₹800 for a voice call", time: "12 min ago", tone: "text-success bg-[#e9f7ef]" },
  { icon: Gem, text: "Zomato sent a collab request · ₹40,000–60,000", time: "1h ago", tone: "text-brand bg-[#efebff]" },
  { icon: Sparkles, text: "3 new members joined Inner Circle", time: "3h ago", tone: "text-[#c2570c] bg-[#fff3e8]" },
  { icon: Eye, text: "Your page had 1,240 visits yesterday (+18%)", time: "Yesterday", tone: "text-ink-2 bg-soft" },
];

export default function HomePage() {
  const profile = useAppState((s) => s.profile);
  const bookingsSetUp = useAppState((s) => s.bookingsSetUp);
  const greeting = useGreeting();
  const scrolled = useScrolled();
  const { navigate, callPhase, setCallPhase } = useDashboard();
  const toast = useToast();
  const pageUrl = `creators.app/${profile.username || "you"}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${pageUrl}`);
      toast("Page link copied", "dark");
    } catch {
      toast(`Your link: ${pageUrl}`, "dark");
    }
  };

  const stats = [
    { label: "Earned this month", value: inr(84300), delta: "+18%", icon: IndianRupee, href: "/wallet" },
    { label: "Requests to review", value: String(INITIAL_REQUESTS.length), delta: "2 new", icon: Inbox, href: "/bookings" },
    { label: "Upcoming calls", value: String(INITIAL_UPCOMING.length), delta: "this week", icon: CalendarRange, href: "/bookings" },
    { label: "Page views", value: "12.4K", delta: "+9%", icon: Eye, href: "/analytics" },
  ];

  const checklist = [
    { label: "Create your account", done: true, href: "/home" },
    { label: "Complete your profile", done: Boolean(profile.firstName && profile.username), href: "/login/profile" },
    { label: "Set up bookings & availability", done: bookingsSetUp, href: bookingsSetUp ? "/bookings/availability" : "/bookings" },
    { label: "Customise your website", done: false, href: "/onboarding/website" },
    { label: "Share your page link", done: false, href: "copy" },
  ];
  const doneCount = checklist.filter((c) => c.done).length;
  const next = INITIAL_UPCOMING.find((u) => u.isNext);

  return (
    <div className="px-8 pb-10">
      {/* Greeting + actions stay pinned while the dashboard scrolls underneath */}
      <div
        className={cn(
          "sticky top-0 z-20 -mx-8 flex flex-wrap items-start justify-between gap-4 border-b bg-white/90 px-8 pb-5 pt-9 backdrop-blur-md transition-colors",
          scrolled ? "border-line" : "border-transparent",
        )}
      >
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">
            {greeting}, {profile.firstName || "there"}
          </h1>
          <p className="mt-1 text-[14px] text-muted">Here&apos;s what&apos;s happening with your page today.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={copyLink}>
            <Copy className="size-4" /> Copy page link
          </Button>
          <Button onClick={() => navigate("/onboarding/website")}>
            <Globe className="size-4" /> View my page
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-2 grid grid-cols-2 gap-3 min-[1200px]:grid-cols-4">
        {stats.map((s) => (
          <button
            key={s.label}
            onClick={() => navigate(s.href)}
            className="group rounded-[14px] border border-line p-4 text-left transition-colors hover:border-[#d4d4d8] hover:bg-[#fafafa] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-muted">{s.label}</span>
              <s.icon className="size-4 text-subtle" />
            </div>
            <p className="mt-2 text-[24px] font-semibold tabular-nums tracking-[-0.01em] text-ink">{s.value}</p>
            <p className="mt-1 flex items-center gap-1 text-[12px] text-muted">
              <TrendingUp className="size-3.5 text-success" /> {s.delta}
              <ArrowRight className="ml-auto size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
            </p>
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 min-[1200px]:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {/* Requests */}
          <section className="rounded-[14px] border border-line p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-ink">Needs your response</h2>
              <button onClick={() => navigate("/bookings")} className="flex items-center gap-1 text-[13px] font-medium text-ink-2 hover:text-ink cursor-pointer">
                All requests <ArrowRight className="size-3.5" />
              </button>
            </div>
            <div className="mt-3 divide-y divide-line">
              {INITIAL_REQUESTS.map((r) => (
                <div key={r.id} className="flex items-center gap-3 py-3">
                  <Avatar name={r.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium text-ink">{r.name}</p>
                    <p className="flex items-center gap-1.5 text-[12px] text-muted">
                      {r.kind === "video" ? <Video className="size-3.5" /> : <Mic className="size-3.5" />}
                      {r.minutes} min · {r.dateLabel} · {r.time}
                    </p>
                  </div>
                  <span className="text-[14px] font-semibold tabular-nums text-ink">{inr(r.price)}</span>
                  <Button size="sm" variant="secondary" onClick={() => navigate("/bookings")}>
                    Review
                  </Button>
                </div>
              ))}
            </div>
          </section>

          {/* Activity */}
          <section className="rounded-[14px] border border-line p-5">
            <h2 className="text-[15px] font-semibold text-ink">Recent activity</h2>
            <ul className="mt-3 space-y-3">
              {ACTIVITY.map((a) => (
                <li key={a.text} className="flex items-center gap-3">
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", a.tone)}>
                    <a.icon className="size-4" />
                  </span>
                  <span className="flex-1 text-[13px] text-ink-2">{a.text}</span>
                  <span className="shrink-0 text-[12px] text-subtle">{a.time}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="grid items-start gap-4 max-[1199px]:grid-cols-2 min-[1200px]:block min-[1200px]:space-y-4">
          {/* Next call */}
          {next && (
            <section className="rounded-[14px] bg-[#141416] p-4 text-white">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-white/10 px-2 py-1 text-[11px] font-medium text-white/80">
                  {callPhase === "live" ? "Live now" : "Next call"}
                </span>
                <span className="text-[12px] text-white/60">
                  {callPhase === "later" ? "in 2h 15m" : callPhase === "soon" ? "in 8 min" : "Started 2 min ago"}
                </span>
              </div>
              <div className="mt-3.5 flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-white/10 text-[13px] font-semibold">K</span>
                <div>
                  <p className="text-[15px] font-semibold">{next.name}</p>
                  <p className="text-[12px] text-white/60">Today · 4:00 PM · Video · 30 min</p>
                </div>
              </div>
              <button
                onClick={() =>
                  callPhase === "later" ? setCallPhase("soon") : toast(`Joining your call with ${next.name.split(" ")[0]}…`, "dark")
                }
                className={cn(
                  "mt-4 h-10 w-full rounded-[10px] text-[13px] font-medium cursor-pointer",
                  callPhase === "later" && "bg-white/10 text-white/80",
                  callPhase === "soon" && "bg-white text-ink hover:bg-white/90",
                  callPhase === "live" && "bg-danger text-white hover:bg-[#d73f44]",
                )}
              >
                {callPhase === "later" ? "Opens at 3:50 PM" : callPhase === "soon" ? "Join call" : "Join now"}
              </button>
            </section>
          )}

          {/* Setup checklist */}
          <section className="rounded-[14px] border border-line p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-ink">Finish setting up</h2>
              <span className="text-[12px] tabular-nums text-muted">
                {doneCount}/{checklist.length}
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-soft">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(doneCount / checklist.length) * 100}%` }} />
            </div>
            <ul className="mt-3 space-y-0.5">
              {checklist.map((c) => (
                <li key={c.label}>
                  <button
                    onClick={() => (c.href === "copy" ? copyLink() : navigate(c.href))}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[13px] hover:bg-soft cursor-pointer"
                  >
                    <span
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-full border",
                        c.done ? "border-success bg-success text-white" : "border-line text-transparent",
                      )}
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className={cn("flex-1", c.done ? "text-muted line-through" : "text-ink-2")}>{c.label}</span>
                    {!c.done && <ArrowRight className="size-3.5 text-subtle" />}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Quick actions */}
          <section className="rounded-[14px] border border-line p-5 max-[1199px]:col-span-2">
            <h2 className="text-[15px] font-semibold text-ink">Quick actions</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { label: "Edit availability", icon: CalendarDays, href: "/bookings/availability" },
                { label: "Schedule a post", icon: PenSquare, href: "/scheduling" },
                { label: "Brand requests", icon: Gem, href: "/brands" },
                { label: "Messages", icon: Inbox, href: "/messages" },
              ].map((q) => (
                <button
                  key={q.label}
                  onClick={() => navigate(q.href)}
                  className="flex items-center gap-2 rounded-[10px] border border-line px-3 py-2.5 text-left text-[13px] font-medium text-ink-2 hover:bg-soft cursor-pointer"
                >
                  <q.icon className="size-4 text-muted" /> {q.label}
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
