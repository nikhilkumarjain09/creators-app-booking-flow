"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, ChevronDown, Globe, IndianRupee, Phone, Video, X } from "lucide-react";
import { Button, Modal, cn, useToast } from "@/components/ui";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import { setState, useAppState } from "@/lib/store";
import { DEFAULT_WEEK, type Week } from "./time";
import { WeeklyHours } from "./WeeklyHours";
import { UnavailableModal, type Unavailable } from "./UnavailableModal";

type Rules = { gap: string; notice: string; ahead: string };
type Pricing = { video15: number; video30: number; voice15: number; voice30: number };

const RECOMMENDED: Rules = { gap: "15 min", notice: "24 hours", ahead: "30 days ahead" };
const RULE_OPTIONS = {
  gap: ["No break", "5 min", "10 min", "15 min", "30 min"],
  notice: ["2 hours", "6 hours", "12 hours", "24 hours", "48 hours"],
  ahead: ["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"],
};
const DEFAULT_PRICING: Pricing = { video15: 800, video30: 1500, voice15: 500, voice30: 900 };

const INITIAL_UNAVAILABLE: Unavailable[] = [
  { id: "trip", start: new Date(2026, 9, 15), end: new Date(2026, 9, 18), note: "Travelling" },
];

type Snapshot = { week: Week; rules: Rules; pricing: Pricing; unavailable: Unavailable[]; tz: string };

export function AvailabilityPage() {
  const toast = useToast();
  const { navigate, setGuard } = useDashboard();
  const username = useAppState((s) => s.profile.username);

  const [tab, setTab] = useState<"availability" | "pricing">("availability");
  const [week, setWeek] = useState<Week>(DEFAULT_WEEK);
  const [rules, setRules] = useState<Rules>(RECOMMENDED);
  const [pricing, setPricing] = useState<Pricing>(DEFAULT_PRICING);
  const [unavailable, setUnavailable] = useState<Unavailable[]>(INITIAL_UNAVAILABLE);
  const [tz, setTz] = useState("Asia/Kolkata (IST)");
  const [saved, setSaved] = useState<Snapshot>(() => ({ week: DEFAULT_WEEK, rules: RECOMMENDED, pricing: DEFAULT_PRICING, unavailable: INITIAL_UNAVAILABLE, tz: "Asia/Kolkata (IST)" }));
  const [saving, setSaving] = useState(false);
  const [showUnavailable, setShowUnavailable] = useState(false);
  const [pending, setPending] = useState<{ kind: "nav"; href: string } | { kind: "tab"; tab: "availability" | "pricing" } | null>(null);

  const current: Snapshot = useMemo(() => ({ week, rules, pricing, unavailable, tz }), [week, rules, pricing, unavailable, tz]);
  const dirty = useMemo(() => JSON.stringify(current) !== JSON.stringify(saved), [current, saved]);

  // block navigation (sidebar / back link) while there are unsaved changes
  useEffect(() => {
    setGuard(dirty ? (href) => (setPending({ kind: "nav", href }), true) : null);
    return () => setGuard(null);
  }, [dirty, setGuard]);

  useEffect(() => {
    if (!dirty) return;
    const fn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", fn);
    return () => window.removeEventListener("beforeunload", fn);
  }, [dirty]);

  const save = useCallback(async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1100));
    setSaved(current);
    setSaving(false);
    setState({ bookingsSetUp: true });
    toast("Availability saved · Your booked calls stay as they are");
  }, [current, toast]);

  const discard = () => {
    setWeek(saved.week);
    setRules(saved.rules);
    setPricing(saved.pricing);
    setUnavailable(saved.unavailable);
    setTz(saved.tz);
  };

  const resolvePending = () => {
    const p = pending;
    setPending(null);
    if (!p) return;
    if (p.kind === "tab") setTab(p.tab);
    else {
      setGuard(null);
      navigate(p.href);
    }
  };

  const switchTab = (t: "availability" | "pricing") => {
    if (t === tab) return;
    if (dirty) setPending({ kind: "tab", tab: t });
    else setTab(t);
  };

  return (
    <div className="px-8 pb-28 pt-6">
      <button onClick={() => navigate("/bookings")} className="flex items-center gap-1.5 text-[13px] text-muted hover:text-ink cursor-pointer">
        <ArrowLeft className="size-3.5" /> Bookings
      </button>

      <div className="mt-3 flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">Availability &amp; pricing</h1>
          <p className="mt-1 text-[13px] text-muted">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="relative flex h-10 items-center gap-2 rounded-[10px] border border-line pl-3 pr-8 text-[13px] text-ink-2">
            <Globe className="size-3.5 text-muted" />
            <select value={tz} onChange={(e) => setTz(e.target.value)} className="appearance-none bg-transparent outline-none cursor-pointer" aria-label="Time zone">
              {["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "Europe/London (GMT)", "America/New_York (ET)"].map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5 text-muted" />
          </label>
          {/* Figma C40: "Saving…" on slate, no spinner */}
          <Button
            onClick={save}
            disabled={!dirty && !saving}
            aria-busy={saving || undefined}
            className={saving ? "pointer-events-none bg-[#353241] hover:bg-[#353241]" : undefined}
          >
            {saving ? "Saving…" : "Save availability"}
          </Button>
        </div>
      </div>

      <div className="mt-5 inline-flex gap-1 rounded-[10px] border border-line p-1">
        {(["availability", "pricing"] as const).map((t) => (
          <button
            key={t}
            onClick={() => switchTab(t)}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-[7px] px-3 text-[13px] font-medium capitalize transition-colors cursor-pointer",
              tab === t ? "bg-ink text-white" : "text-muted hover:text-ink",
            )}
          >
            {t === "availability" ? <CalendarDays className="size-3.5" /> : <IndianRupee className="size-3.5" />}
            {t}
          </button>
        ))}
      </div>

      {tab === "availability" ? (
        <div className="mt-5 grid grid-cols-1 items-start gap-5 min-[1200px]:grid-cols-[minmax(0,1fr)_300px] min-[1400px]:grid-cols-[minmax(0,1fr)_360px] min-[1400px]:gap-6">
          <WeeklyHours week={week} onChange={setWeek} />

          <div className="grid grid-cols-2 items-start gap-4 min-[1200px]:block min-[1200px]:space-y-4">
            {/* Unavailable days */}
            <section className="rounded-[14px] border border-line p-4">
              <h2 className="text-[14px] font-semibold text-ink">Unavailable days</h2>
              <p className="mt-1 text-[12px] leading-[18px] text-muted">
                No one can book you on these days. If your AI agent is on, it still takes brand calls.
              </p>
              <div className="mt-3 space-y-2">
                {unavailable.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 rounded-[10px] bg-[#f4f4f5] px-3 py-2.5">
                    <div className="w-[52px] text-center leading-tight">
                      <p className="text-[9px] font-medium uppercase tracking-[0.06em] text-muted">
                        {u.start.toLocaleString("en", { month: "short" })}
                      </p>
                      <p className="text-[14px] font-semibold tabular-nums text-ink">
                        {u.start.getDate()}
                        {u.end.getTime() !== u.start.getTime() ? `–${u.end.getDate()}` : ""}
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{u.note || "Unavailable"}</p>
                      <p className="text-[11px] text-muted">Unavailable all day</p>
                    </div>
                    <button
                      aria-label="Remove unavailable days"
                      onClick={() => setUnavailable((list) => list.filter((x) => x.id !== u.id))}
                      className="grid size-6 place-items-center rounded-md text-subtle hover:bg-white hover:text-ink cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <Button variant="secondary" size="sm" className="mt-3 h-9 w-full" onClick={() => setShowUnavailable(true)}>
                Add unavailable days
              </Button>
            </section>

            {/* Booking rules */}
            <section className="rounded-[14px] border border-line p-4">
              <h2 className="text-[14px] font-semibold text-ink">Booking rules</h2>
              <p className="mt-1 text-[12px] text-muted">Recommended settings — most creators keep these.</p>
              <div className="mt-3 space-y-2.5">
                <RuleRow label="Break between calls" value={rules.gap} options={RULE_OPTIONS.gap} onChange={(v) => setRules({ ...rules, gap: v })} />
                <RuleRow label="Notice before a booking" value={rules.notice} options={RULE_OPTIONS.notice} onChange={(v) => setRules({ ...rules, notice: v })} />
                <RuleRow label="Book up to" value={rules.ahead} options={RULE_OPTIONS.ahead} onChange={(v) => setRules({ ...rules, ahead: v })} />
              </div>
              <button
                onClick={() => setRules(RECOMMENDED)}
                disabled={JSON.stringify(rules) === JSON.stringify(RECOMMENDED)}
                className="mt-3 text-[12px] font-medium text-ink-2 hover:underline disabled:text-subtle disabled:no-underline cursor-pointer disabled:cursor-default"
              >
                Reset to recommended
              </button>
            </section>

            {/* Barter */}
            <section className="rounded-[14px] border border-line p-4">
              <h2 className="text-[14px] font-semibold text-ink">Barter collaborations</h2>
              <p className="mt-1 text-[12px] leading-[18px] text-muted">
                Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
              </p>
              <p className="mt-3 flex items-center gap-2 text-[12px] font-medium text-ink">
                <span className="size-2 rounded-[2px] bg-ink" /> Available to you — under 10,000 Instagram followers
              </p>
              <p className="mt-2 text-[12px] leading-[18px] text-muted">
                AI never takes a barter call, even if your AI agent is on. You&apos;ll handle those yourself.
              </p>
            </section>
          </div>
        </div>
      ) : (
        <PricingTab pricing={pricing} onChange={setPricing} />
      )}

      {/* floating booking-page pill */}
      <div className="fixed bottom-6 right-6 z-30 flex items-center gap-3 rounded-[12px] border border-line bg-white py-2 pl-3.5 pr-2 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.2)]">
        <Globe className="size-4 text-muted" />
        <div className="leading-tight">
          <p className="text-[11px] text-muted">Your booking page</p>
          <p className="text-[13px] font-medium text-ink">creator.link/{username}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            navigator.clipboard?.writeText(`https://creator.link/${username}`).catch(() => {});
            toast("Link copied", "dark");
          }}
        >
          Copy
        </Button>
        <Button size="sm" onClick={() => navigate("/onboarding/website")}>
          <ArrowUpRight className="size-3.5" /> Open
        </Button>
      </div>

      {showUnavailable && (
        <UnavailableModal
          existing={unavailable}
          onClose={() => setShowUnavailable(false)}
          onAdd={(u) => {
            setUnavailable((list) => [...list, u].sort((a, b) => a.start.getTime() - b.start.getTime()));
            setShowUnavailable(false);
          }}
        />
      )}

      {/* C41 / C42 — Unsaved changes */}
      <Modal open={!!pending} onClose={() => setPending(null)} className="max-w-[400px]">
        <div className="p-6">
          <h2 className="text-[17px] font-semibold text-ink">Save changes to availability?</h2>
          <p className="mt-1.5 text-[13px] leading-5 text-muted">
            {pending?.kind === "tab"
              ? "You have unsaved changes on this tab. Save them before switching, or they'll be lost."
              : "You changed your hours. Save them before you leave, or they'll be lost."}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                discard();
                resolvePending();
              }}
            >
              Discard
            </Button>
            <Button
              loading={saving}
              onClick={async () => {
                await save();
                resolvePending();
              }}
            >
              {pending?.kind === "tab" ? "Save & switch" : "Save and leave"}
            </Button>
          </div>
          <button onClick={() => setPending(null)} className="mt-3 w-full text-center text-[13px] font-medium text-ink-2 hover:underline cursor-pointer">
            Keep editing
          </button>
        </div>
      </Modal>
    </div>
  );
}

function RuleRow({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[13px] text-ink-2">{label}</span>
      <label className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="h-8 appearance-none rounded-lg border border-line bg-white pl-2.5 pr-7 text-[12px] text-ink outline-none focus:border-ink cursor-pointer"
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
      </label>
    </div>
  );
}

function PricingTab({ pricing, onChange }: { pricing: Pricing; onChange: (p: Pricing) => void }) {
  const rows = [
    { icon: Video, title: "Video call", items: [["video15", "15 min"], ["video30", "30 min"]] as const },
    { icon: Phone, title: "Voice call", items: [["voice15", "15 min"], ["voice30", "30 min"]] as const },
  ];
  return (
    <div className="mt-5 max-w-[720px] rounded-[14px] border border-line p-5">
      <h2 className="text-[15px] font-semibold text-ink">Call prices</h2>
      <p className="mt-1 text-[13px] text-muted">Fans pay upfront. You only get paid for requests you accept.</p>
      <div className="mt-4 space-y-4">
        {rows.map((r) => (
          <div key={r.title} className="rounded-[12px] bg-[#fafafa] p-4">
            <p className="flex items-center gap-2 text-[14px] font-medium text-ink">
              <r.icon className="size-4 text-muted" /> {r.title}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {r.items.map(([key, label]) => (
                <label key={key} className="block">
                  <span className="text-[12px] text-muted">{label}</span>
                  <div className="mt-1 flex h-10 items-center rounded-[10px] border border-line bg-white px-3 focus-within:border-ink">
                    <span className="text-[14px] text-muted">₹</span>
                    <input
                      inputMode="numeric"
                      value={pricing[key]}
                      onChange={(e) => onChange({ ...pricing, [key]: Number(e.target.value.replace(/\D/g, "")) || 0 })}
                      className="ml-1 w-full bg-transparent text-[14px] tabular-nums text-ink outline-none"
                    />
                  </div>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
