"use client";

import { useState } from "react";
import {
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  Check,
  CircleDashed,
  Clock,
  Copy,
  Film,
  Handshake,
  ImageIcon,
  Inbox,
  MessageSquare,
  Pencil,
  Send,
  Sparkles,
  Wallet,
} from "lucide-react";
import { Avatar, Button, Checkbox, CloseButton, Modal, Tooltip, cn, useToast } from "@/components/ui";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import { useAppState } from "@/lib/store";
import { inr } from "@/lib/bookings-data";

/* ------------------------------------------------------------------ */
/* Types + demo data                                                   */
/* ------------------------------------------------------------------ */

type DeliverableKind = "Reel" | "Story" | "Post";
type Deliverable = { kind: DeliverableKind; count: number };

type BrandRequest = {
  id: string;
  brand: string;
  color: string;
  category: string;
  deliverables: Deliverable[];
  budget: [number, number];
  timeline: string;
  due: string;
  respondIn: string;
  fit: number;
  summary: string;
  counter?: { amount: number; note: string };
};

type Task = { id: string; label: string; done: boolean };
type ActiveDeal = {
  id: string;
  brand: string;
  color: string;
  category: string;
  deliverables: Deliverable[];
  amount: number;
  due: string;
  tasks: Task[];
};
type CompletedDeal = {
  id: string;
  brand: string;
  color: string;
  category: string;
  deliverables: Deliverable[];
  paid: number;
  completedOn: string;
};
type Rates = { reel: number; story: number; post: number };
type BrandsState = { requests: BrandRequest[]; active: ActiveDeal[]; completed: CompletedDeal[]; rates: Rates };
type Tab = "requests" | "active" | "completed";

/** Demo "today" — never `new Date()` during render. */
const TODAY_LABEL = "Dec 16, 2026";

function tasksFor(id: string, deliverables: Deliverable[]): Task[] {
  const tasks: Task[] = [{ id: `${id}-brief`, label: "Share concept & script for approval", done: false }];
  deliverables.forEach((d) => {
    for (let i = 1; i <= d.count; i++) {
      tasks.push({ id: `${id}-${d.kind}-${i}`, label: `Publish ${d.kind}${d.count > 1 ? ` ${i}` : ""}`, done: false });
    }
  });
  tasks.push({ id: `${id}-report`, label: "Send insights report to the brand", done: false });
  return tasks;
}

const INITIAL: BrandsState = {
  requests: [
    {
      id: "zomato",
      brand: "Zomato",
      color: "#e23744",
      category: "Food delivery",
      deliverables: [
        { kind: "Reel", count: 2 },
        { kind: "Story", count: 1 },
      ],
      budget: [150000, 200000],
      timeline: "Go live Dec 22 – Jan 2",
      due: "Jan 2",
      respondIn: "Respond in 30h",
      fit: 92,
      summary:
        "New Year's Eve “party at home” campaign. First Reel by Dec 24, 3-month usage rights. Brief matches your food & lifestyle content — budget sits above your rate card.",
    },
    {
      id: "lenskart",
      brand: "Lenskart",
      color: "#1b2a6b",
      category: "Eyewear",
      deliverables: [
        { kind: "Reel", count: 1 },
        { kind: "Story", count: 2 },
      ],
      budget: [80000, 100000],
      timeline: "Go live by Jan 10",
      due: "Jan 10",
      respondIn: "Respond in 44h",
      fit: 86,
      summary: "Blue-light glasses for creators who work late. Product kit ships Dec 20, no exclusivity asked. Fair budget for the scope.",
    },
    {
      id: "mamaearth",
      brand: "Mamaearth",
      color: "#00a19b",
      category: "Skincare",
      deliverables: [
        { kind: "Reel", count: 1 },
        { kind: "Story", count: 1 },
      ],
      budget: [60000, 75000],
      timeline: "Go live Jan 5 – Jan 15",
      due: "Jan 15",
      respondIn: "Respond in 2 days",
      fit: 74,
      summary:
        "Winter skincare routine. They want 30 days of whitelisting (running your Reel as an ad) — the budget doesn't cover that. Worth a counter offer.",
    },
  ],
  active: [
    {
      id: "boat",
      brand: "boAt",
      color: "#111111",
      category: "Audio",
      deliverables: [
        { kind: "Reel", count: 1 },
        { kind: "Story", count: 1 },
      ],
      amount: 95000,
      due: "Dec 20",
      tasks: tasksFor("boat", [
        { kind: "Reel", count: 1 },
        { kind: "Story", count: 1 },
      ]).map((t, i) => ({ ...t, done: i < 2 })),
    },
  ],
  completed: [
    {
      id: "nykaa",
      brand: "Nykaa",
      color: "#fc2779",
      category: "Beauty",
      deliverables: [
        { kind: "Reel", count: 2 },
        { kind: "Story", count: 2 },
      ],
      paid: 120000,
      completedOn: "Nov 28, 2026",
    },
    {
      id: "myntra",
      brand: "Myntra",
      color: "#ff3f6c",
      category: "Fashion",
      deliverables: [{ kind: "Reel", count: 1 }, { kind: "Post", count: 1 }],
      paid: 85000,
      completedOn: "Nov 12, 2026",
    },
    {
      id: "instamart",
      brand: "Swiggy Instamart",
      color: "#fc8019",
      category: "Quick commerce",
      deliverables: [{ kind: "Story", count: 3 }],
      paid: 60000,
      completedOn: "Oct 30, 2026",
    },
  ],
  rates: { reel: 60000, story: 15000, post: 25000 },
};

/* Survives route changes within the session (e.g. "Message brand" → back). */
let cache: BrandsState | null = null;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const inrShort = (n: number) => {
  if (n >= 100000) return `₹${+(n / 100000).toFixed(2)}L`;
  if (n >= 1000) return `₹${+(n / 1000).toFixed(1)}K`;
  return inr(n);
};

const KIND_ICON: Record<DeliverableKind, React.ComponentType<{ className?: string }>> = {
  Reel: Film,
  Story: CircleDashed,
  Post: ImageIcon,
};

const plural = (k: DeliverableKind, n: number) => (n === 1 ? k : k === "Story" ? "Stories" : `${k}s`);
const deliverableText = (d: Deliverable[]) => d.map((x) => `${x.count} ${plural(x.kind, x.count)}`).join(" + ");

const rateFor = (d: Deliverable[], r: Rates) => d.reduce((s, x) => s + x.count * r[x.kind.toLowerCase() as keyof Rates], 0);

function BrandLogo({ name, color, size = 22 }: { name: string; color: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[7px] font-semibold text-white"
      style={{ width: size, height: size, background: color, fontSize: Math.max(10, size * 0.42) }}
      aria-hidden
    >
      {name[0]}
    </span>
  );
}

function DeliverableChips({ items }: { items: Deliverable[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((d) => {
        const Icon = KIND_ICON[d.kind];
        return (
          <span key={d.kind} className="flex h-6 items-center gap-1 rounded-md bg-soft px-2 text-[12px] font-medium text-ink-2">
            <Icon className="size-3 text-muted" /> {deliverableText([d])}
          </span>
        );
      })}
    </div>
  );
}

function Empty({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <div className="grid h-[160px] place-items-center rounded-[14px] border border-dashed border-line text-center">
      <div>
        <Icon className="mx-auto size-5 text-subtle" />
        <p className="mt-2 text-[13px] text-muted">{children}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function BrandsPage() {
  const toast = useToast();
  const { navigate } = useDashboard();
  const [state, setStateRaw] = useState<BrandsState>(() => cache ?? INITIAL);
  const [tab, setTab] = useState<Tab>("requests");
  const [declining, setDeclining] = useState<BrandRequest | null>(null);
  const [countering, setCountering] = useState<BrandRequest | null>(null);
  const [editingRates, setEditingRates] = useState(false);

  const update = (fn: (s: BrandsState) => BrandsState) =>
    setStateRaw((prev) => {
      const next = fn(prev);
      cache = next;
      return next;
    });

  const { requests, active, completed, rates } = state;

  const accept = (r: BrandRequest) => {
    const amount = r.budget[1];
    update((s) => ({
      ...s,
      requests: s.requests.filter((x) => x.id !== r.id),
      active: [
        { id: r.id, brand: r.brand, color: r.color, category: r.category, deliverables: r.deliverables, amount, due: r.due, tasks: tasksFor(r.id, r.deliverables) },
        ...s.active,
      ],
    }));
    toast(`Deal accepted · ${r.brand} moved to Active deals`);
  };

  const decline = (r: BrandRequest) => {
    update((s) => ({ ...s, requests: s.requests.filter((x) => x.id !== r.id) }));
    setDeclining(null);
    toast(`Declined · your AI agent will let ${r.brand} know`);
  };

  const sendCounter = (r: BrandRequest, amount: number, note: string) => {
    update((s) => ({ ...s, requests: s.requests.map((x) => (x.id === r.id ? { ...x, counter: { amount, note } } : x)) }));
    setCountering(null);
    toast(`Counter offer of ${inr(amount)} sent to ${r.brand}`);
  };

  const toggleTask = (dealId: string, taskId: string, done: boolean) =>
    update((s) => ({
      ...s,
      active: s.active.map((d) => (d.id === dealId ? { ...d, tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, done } : t)) } : d)),
    }));

  const complete = (d: ActiveDeal) => {
    update((s) => ({
      ...s,
      active: s.active.filter((x) => x.id !== d.id),
      completed: [
        { id: d.id, brand: d.brand, color: d.color, category: d.category, deliverables: d.deliverables, paid: d.amount, completedOn: TODAY_LABEL },
        ...s.completed,
      ],
    }));
    toast(`${d.brand} deal completed · ${inr(d.amount)} added to your earnings`);
  };

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "requests", label: "Requests", count: requests.length },
    { id: "active", label: "Active deals", count: active.length },
    { id: "completed", label: "Completed", count: completed.length },
  ];

  return (
    <div className="px-8 pb-12 pt-9">
      <div>
        <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">Brands &amp; Work</h1>
        <p className="mt-1 text-[14px] text-muted">Review brand offers your AI agent screened, track deliverables, and share your media kit.</p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="inline-flex gap-1 rounded-[10px] border border-line p-1" role="tablist" aria-label="Deals">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-[7px] px-3 text-[13px] font-medium transition-colors cursor-pointer",
                  tab === t.id ? "bg-ink text-white" : "text-muted hover:text-ink",
                )}
              >
                {t.label}
                <span
                  className={cn(
                    "grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-semibold",
                    tab === t.id ? "bg-white/15 text-white" : "bg-soft text-ink-2",
                  )}
                >
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {tab === "requests" && (
            <>
              <p className="mt-4 text-[12px] text-subtle">Your AI agent spoke with these brands, checked the brief and collected budgets.</p>
              <div className="mt-3 space-y-3">
                {requests.length === 0 && <Empty icon={Inbox}>You&apos;re all caught up — no brand requests waiting.</Empty>}
                {requests.map((r) => (
                  <RequestCard
                    key={r.id}
                    r={r}
                    onAccept={() => accept(r)}
                    onDecline={() => setDeclining(r)}
                    onCounter={() => setCountering(r)}
                  />
                ))}
              </div>
            </>
          )}

          {tab === "active" && (
            <div className="mt-4 space-y-3">
              {active.length === 0 && <Empty icon={Handshake}>No active deals. Accept a request to start one.</Empty>}
              {active.map((d) => (
                <ActiveCard
                  key={d.id}
                  d={d}
                  onToggle={(taskId, done) => toggleTask(d.id, taskId, done)}
                  onMessage={() => navigate("/messages")}
                  onComplete={() => complete(d)}
                />
              ))}
            </div>
          )}

          {tab === "completed" && <CompletedList deals={completed} />}
        </div>

        <div className="order-first grid grid-cols-1 items-start gap-3 min-[880px]:grid-cols-2 min-[1200px]:order-none min-[1200px]:block min-[1200px]:space-y-3">
          <MediaKitCard rates={rates} onEditRates={() => setEditingRates(true)} />
          <PipelineCard state={state} onOpen={setTab} />
        </div>
      </div>

      {declining && <DeclineModal r={declining} onClose={() => setDeclining(null)} onConfirm={() => decline(declining)} />}
      {countering && (
        <CounterModal
          r={countering}
          rates={rates}
          onClose={() => setCountering(null)}
          onSend={(amount, note) => sendCounter(countering, amount, note)}
        />
      )}
      {editingRates && (
        <RatesModal
          rates={rates}
          onClose={() => setEditingRates(false)}
          onSave={(next) => {
            update((s) => ({ ...s, rates: next }));
            setEditingRates(false);
            toast("Rate card updated · your media kit shows the new prices");
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

function RequestCard({
  r,
  onAccept,
  onDecline,
  onCounter,
}: {
  r: BrandRequest;
  onAccept: () => void;
  onDecline: () => void;
  onCounter: () => void;
}) {
  return (
    <div className="rounded-[14px] border border-line bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BrandLogo name={r.brand} color={r.color} />
            <span className="text-[14px] font-semibold text-ink">{r.brand}</span>
            <span className="truncate text-[12px] text-muted">· {r.category}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-[15px] font-semibold text-ink">
            {inrShort(r.budget[0])} – {inrShort(r.budget[1])}
          </span>
          {r.counter ? (
            <span className="flex items-center gap-1 rounded-full bg-[#f1edff] px-2 py-0.5 text-[11px] font-medium text-brand">
              <Send className="size-3" /> Counter sent
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-warn-soft px-2 py-0.5 text-[11px] font-medium text-warn">
              <Clock className="size-3" /> {r.respondIn}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <DeliverableChips items={r.deliverables} />
        <span className="flex items-center gap-1.5 text-[13px] text-ink-2">
          <CalendarDays className="size-3.5 text-muted" /> {r.timeline}
        </span>
      </div>

      <div className="mt-3 flex gap-2 rounded-[10px] bg-[#f7f5ff] px-3 py-2.5 text-[12px] leading-[18px] text-ink-2">
        <Sparkles className="mt-[2px] size-3.5 shrink-0 text-brand" />
        <p className="min-w-0 flex-1">
          <span className="font-medium text-ink">AI summary · </span>
          {r.summary}
        </p>
        <Tooltip label="How well this brief matches your audience" align="end">
          <span
            className={cn(
              "h-fit shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold",
              r.fit >= 85 ? "bg-success-soft text-success" : "bg-warn-soft text-warn",
            )}
          >
            {r.fit}% fit
          </span>
        </Tooltip>
      </div>

      {r.counter && (
        <p className="mt-2.5 text-[12px] text-muted">
          You proposed <span className="font-semibold text-ink">{inr(r.counter.amount)}</span>
          {r.counter.note ? <> · &ldquo;{r.counter.note}&rdquo;</> : null} — waiting for {r.brand} to reply.
        </p>
      )}

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <button onClick={onCounter} className="flex items-center gap-1.5 text-[13px] font-medium text-ink-2 hover:text-ink cursor-pointer">
          <Handshake className="size-3.5" /> {r.counter ? "Edit counter offer" : "Counter offer"}
        </button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onDecline}>
            Decline
          </Button>
          <Button size="sm" onClick={onAccept}>
            <Check className="size-3.5" strokeWidth={2.5} /> Accept {inrShort(r.budget[1])}
          </Button>
        </div>
      </div>
    </div>
  );
}

function ActiveCard({
  d,
  onToggle,
  onMessage,
  onComplete,
}: {
  d: ActiveDeal;
  onToggle: (taskId: string, done: boolean) => void;
  onMessage: () => void;
  onComplete: () => void;
}) {
  const done = d.tasks.filter((t) => t.done).length;
  const pct = Math.round((done / d.tasks.length) * 100);
  const allDone = done === d.tasks.length;
  const completeBtn = (
    <Button size="sm" disabled={!allDone} onClick={onComplete}>
      <BadgeCheck className="size-3.5" /> Mark complete
    </Button>
  );

  return (
    <div className="rounded-[14px] border border-line bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BrandLogo name={d.brand} color={d.color} />
            <span className="text-[14px] font-semibold text-ink">{d.brand}</span>
            <span className="truncate text-[12px] text-muted">· {d.category}</span>
          </div>
          <div className="mt-2.5">
            <DeliverableChips items={d.deliverables} />
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-[15px] font-semibold text-ink">{inr(d.amount)}</span>
          <span className="flex items-center gap-1 rounded-full bg-soft px-2 py-0.5 text-[11px] font-medium text-ink-2">
            <CalendarClock className="size-3" /> Due {d.due}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-ink-2">Deliverables</span>
          <span className={cn("tabular-nums", allDone ? "font-medium text-success" : "text-muted")}>
            {done} of {d.tasks.length} done
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className={cn("h-full rounded-full transition-[width] duration-300", allDone ? "bg-success" : "bg-brand")} style={{ width: `${pct}%` }} />
        </div>
        <ul className="mt-3 divide-y divide-line rounded-[10px] border border-line">
          {d.tasks.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-3 py-2.5">
              <Checkbox checked={t.done} onChange={(v) => onToggle(t.id, v)} label={t.label} />
              <button
                type="button"
                onClick={() => onToggle(t.id, !t.done)}
                className={cn("flex-1 text-left text-[13px] cursor-pointer", t.done ? "text-subtle line-through" : "text-ink-2")}
              >
                {t.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] text-muted">
          {allDone ? "All set — mark it complete to request payment." : `Payment of ${inr(d.amount)} releases when every deliverable is done.`}
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onMessage}>
            <MessageSquare className="size-3.5" /> Message brand
          </Button>
          {allDone ? completeBtn : <Tooltip label="Check off every deliverable first">{completeBtn}</Tooltip>}
        </div>
      </div>
    </div>
  );
}

function CompletedList({ deals }: { deals: CompletedDeal[] }) {
  const total = deals.reduce((s, d) => s + d.paid, 0);
  return (
    <div className="mt-4">
      <div className="rounded-[14px] border border-line p-2.5">
        <div className="flex items-center justify-between rounded-[10px] bg-soft px-3.5 py-3">
          <div>
            <p className="flex items-center gap-1.5 text-[13px] text-muted">
              <Wallet className="size-3.5 text-brand" /> Earned from brand deals
            </p>
            <p className="mt-1 text-[20px] font-semibold tracking-[-0.01em] text-ink">{inr(total)}</p>
          </div>
          <p className="text-right text-[12px] text-muted">
            {deals.length} deal{deals.length === 1 ? "" : "s"} completed
            <br />
            Avg. {inr(deals.length ? Math.round(total / deals.length) : 0)} per deal
          </p>
        </div>
      </div>

      {deals.length === 0 ? (
        <div className="mt-3">
          <Empty icon={BadgeCheck}>Completed deals and payouts will show here.</Empty>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-[14px] border border-line">
          {deals.map((d) => (
            <li key={d.id} className="flex items-center gap-3 px-4 py-3.5">
              <BrandLogo name={d.brand} color={d.color} size={32} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-ink">{d.brand}</p>
                <p className="mt-0.5 truncate text-[12px] text-muted">
                  {deliverableText(d.deliverables)} · Completed {d.completedOn}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="text-[14px] font-semibold tabular-nums text-ink">{inr(d.paid)}</span>
                <span className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
                  <Check className="size-3" strokeWidth={2.5} /> Paid
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MediaKitCard({ rates, onEditRates }: { rates: Rates; onEditRates: () => void }) {
  const toast = useToast();
  const profile = useAppState((s) => s.profile);
  const name = `${profile.firstName} ${profile.lastName}`.trim() || "Creator";
  const link = `creators.app/${profile.username || "you"}/media-kit`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
      toast("Media kit link copied");
    } catch {
      toast(`Copy failed — your link is ${link}`, "dark");
    }
  };

  return (
    <div className="rounded-[14px] border border-line bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">Media kit</p>
        <span className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
          <span className="size-1.5 rounded-full bg-success" /> Public
        </span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <Avatar name={name} src={profile.avatar} size={40} dark />
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold text-ink">{name}</p>
          <p className="truncate text-[12px] text-muted">@{profile.username || "you"} · Food &amp; lifestyle</p>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-3 gap-2">
        {[
          { label: "Followers", value: "248K" },
          { label: "Avg. views", value: "1.2M" },
          { label: "Engagement", value: "6.8%" },
        ].map((s) => (
          <div key={s.label} className="rounded-[10px] bg-soft px-2.5 py-2">
            <p className="text-[15px] font-semibold text-ink">{s.value}</p>
            <p className="text-[11px] text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-3.5">
        <p className="text-[12px] font-medium text-ink-2">Rate card</p>
        <ul className="mt-1.5 divide-y divide-line rounded-[10px] border border-line">
          {(
            [
              ["Reel", rates.reel, Film],
              ["Story", rates.story, CircleDashed],
              ["Post", rates.post, ImageIcon],
            ] as const
          ).map(([label, price, Icon]) => (
            <li key={label} className="flex items-center justify-between px-3 py-2 text-[13px]">
              <span className="flex items-center gap-2 text-ink-2">
                <Icon className="size-3.5 text-muted" /> {label}
              </span>
              <span className="font-medium tabular-nums text-ink">{inr(price)}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-3.5 truncate rounded-[8px] border border-dashed border-line px-2.5 py-1.5 text-[12px] text-muted" title={link}>
        {link}
      </p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <Button variant="secondary" size="sm" onClick={copy}>
          <Copy className="size-3.5" /> Copy link
        </Button>
        <Button variant="secondary" size="sm" onClick={onEditRates}>
          <Pencil className="size-3.5" /> Edit rates
        </Button>
      </div>
    </div>
  );
}

function PipelineCard({ state, onOpen }: { state: BrandsState; onOpen: (t: Tab) => void }) {
  const rows: { tab: Tab; label: string; value: number; hint: string }[] = [
    {
      tab: "requests",
      label: "Open offers",
      value: state.requests.reduce((s, r) => s + r.budget[1], 0),
      hint: `${state.requests.length} request${state.requests.length === 1 ? "" : "s"}`,
    },
    {
      tab: "active",
      label: "In progress",
      value: state.active.reduce((s, d) => s + d.amount, 0),
      hint: `${state.active.length} active deal${state.active.length === 1 ? "" : "s"}`,
    },
    {
      tab: "completed",
      label: "Earned",
      value: state.completed.reduce((s, d) => s + d.paid, 0),
      hint: `${state.completed.length} completed`,
    },
  ];
  return (
    <div className="rounded-[14px] border border-line bg-white p-4">
      <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">Deal pipeline</p>
      <ul className="mt-2">
        {rows.map((r) => (
          <li key={r.tab}>
            <button
              onClick={() => onOpen(r.tab)}
              className="-mx-2 flex w-[calc(100%+16px)] items-center justify-between rounded-[8px] px-2 py-2 text-left hover:bg-soft cursor-pointer"
            >
              <span>
                <span className="block text-[13px] text-ink-2">{r.label}</span>
                <span className="block text-[11px] text-subtle">{r.hint}</span>
              </span>
              <span className="text-[14px] font-semibold tabular-nums text-ink">{inr(r.value)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modals                                                              */
/* ------------------------------------------------------------------ */

const DECLINE_REASONS = ["Budget too low", "Not the right fit", "Schedule is full", "Exclusivity conflict"];

function DeclineModal({ r, onClose, onConfirm }: { r: BrandRequest; onClose: () => void; onConfirm: () => void }) {
  const [reason, setReason] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  return (
    <Modal open onClose={onClose} className="max-w-[480px]">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-ink">Decline {r.brand}&apos;s request?</h2>
            <p className="mt-1 text-[13px] text-muted">
              {deliverableText(r.deliverables)} · {inrShort(r.budget[0])} – {inrShort(r.budget[1])}
            </p>
          </div>
          <CloseButton onClick={onClose} className="-mr-1" />
        </div>

        <p className="mt-5 text-[13px] font-medium text-ink-2">
          Reason <span className="font-normal text-subtle">(optional)</span>
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DECLINE_REASONS.map((x) => (
            <button
              key={x}
              aria-pressed={reason === x}
              onClick={() => setReason((cur) => (cur === x ? null : x))}
              className={cn(
                "h-8 rounded-full border px-3 text-[13px] transition-colors cursor-pointer",
                reason === x ? "border-ink bg-ink text-white" : "border-line text-ink-2 hover:bg-soft",
              )}
            >
              {x}
            </button>
          ))}
        </div>

        <div className="mt-5 flex gap-2 rounded-[10px] bg-[#f7f5ff] px-3.5 py-2.5 text-[12px] leading-[18px] text-ink-2">
          <Sparkles className="mt-[2px] size-3.5 shrink-0 text-brand" />
          Your AI agent will send {r.brand} a polite reply{reason ? ` mentioning “${reason.toLowerCase()}”` : ""} and keep the door open for future campaigns.
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(onConfirm, 600);
            }}
          >
            Decline request
          </Button>
        </div>
      </div>
    </Modal>
  );
}

const MIN_AMOUNT = 1000;
const MAX_AMOUNT = 5000000;
const fmtDigits = (digits: string) => (digits ? Number(digits).toLocaleString("en-IN") : "");

function CounterModal({
  r,
  rates,
  onClose,
  onSend,
}: {
  r: BrandRequest;
  rates: Rates;
  onClose: () => void;
  onSend: (amount: number, note: string) => void;
}) {
  const rateCard = rateFor(r.deliverables, rates);
  const [digits, setDigits] = useState(String(r.counter?.amount ?? Math.max(rateCard, Math.round((r.budget[1] * 1.15) / 1000) * 1000)));
  const [note, setNote] = useState(r.counter?.note ?? "");
  const [tried, setTried] = useState(false);
  const [loading, setLoading] = useState(false);

  const amount = Number(digits || 0);
  const error = !digits
    ? "Enter an amount"
    : amount < MIN_AMOUNT
      ? `Enter at least ${inr(MIN_AMOUNT)}`
      : amount > MAX_AMOUNT
        ? `That's above ${inr(MAX_AMOUNT)} — double-check the amount`
        : null;
  const hint =
    !error && amount <= r.budget[1] ? `That's within ${r.brand}'s budget — they'll likely accept.` : !error ? `${inr(amount - r.budget[1])} above their top budget.` : null;

  const suggestions = [
    { label: "Your rate card", value: rateCard },
    { label: "Top of their range", value: r.budget[1] },
    { label: "+15%", value: Math.round((r.budget[1] * 1.15) / 1000) * 1000 },
  ];

  const submit = () => {
    setTried(true);
    if (error) return;
    setLoading(true);
    setTimeout(() => onSend(amount, note.trim()), 600);
  };

  return (
    <Modal open onClose={onClose} className="max-w-[500px]">
      <form
        className="p-6"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <BrandLogo name={r.brand} color={r.color} size={36} />
            <div>
              <h2 className="text-[18px] font-semibold text-ink">Counter offer to {r.brand}</h2>
              <p className="mt-0.5 text-[13px] text-muted">
                Their budget {inrShort(r.budget[0])} – {inrShort(r.budget[1])} · {deliverableText(r.deliverables)}
              </p>
            </div>
          </div>
          <CloseButton onClick={onClose} className="-mr-1" />
        </div>

        <label htmlFor="counter-amount" className="mt-5 block text-[13px] font-medium text-ink-2">
          Your price
        </label>
        <div
          className={cn(
            "mt-2 flex h-11 items-center rounded-[10px] border px-3.5 focus-within:border-ink",
            tried && error ? "border-danger focus-within:border-danger" : "border-line",
          )}
        >
          <span className="text-[14px] text-muted">₹</span>
          <input
            id="counter-amount"
            inputMode="numeric"
            autoFocus
            value={fmtDigits(digits)}
            onChange={(e) => setDigits(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 9))}
            className="ml-1.5 h-full flex-1 bg-transparent text-[15px] font-medium tabular-nums text-ink outline-none"
            aria-invalid={tried && !!error}
          />
        </div>
        {tried && error ? (
          <p className="mt-1.5 text-[12px] text-danger">{error}</p>
        ) : hint ? (
          <p className="mt-1.5 text-[12px] text-muted">{hint}</p>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setDigits(String(s.value))}
              className={cn(
                "h-8 rounded-full border px-3 text-[12px] transition-colors cursor-pointer",
                amount === s.value ? "border-ink bg-ink text-white" : "border-line text-ink-2 hover:bg-soft",
              )}
            >
              {s.label} · {inrShort(s.value)}
            </button>
          ))}
        </div>

        <label htmlFor="counter-note" className="mt-5 block text-[13px] font-medium text-ink-2">
          Note for {r.brand} <span className="font-normal text-subtle">(optional)</span>
        </label>
        <div className="relative mt-2">
          <textarea
            id="counter-note"
            value={note}
            maxLength={300}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Happy to do this — my rate includes 30 days of whitelisting and one round of edits."
            className="h-[96px] w-full resize-none rounded-[10px] border border-line px-3.5 py-3 text-[14px] outline-none placeholder:text-subtle focus:border-ink"
          />
          <span className="absolute bottom-2.5 right-3 text-[11px] text-subtle">{note.length} / 300</span>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="brand" loading={loading}>
            <Send className="size-3.5" /> {r.counter ? "Update counter" : "Send counter"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function RatesModal({ rates, onClose, onSave }: { rates: Rates; onClose: () => void; onSave: (r: Rates) => void }) {
  const [draft, setDraft] = useState<Record<keyof Rates, string>>({
    reel: String(rates.reel),
    story: String(rates.story),
    post: String(rates.post),
  });
  const [tried, setTried] = useState(false);
  const [loading, setLoading] = useState(false);

  const fields: { key: keyof Rates; label: string; hint: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "reel", label: "Reel", hint: "Up to 90s, one round of edits", Icon: Film },
    { key: "story", label: "Story", hint: "Single frame with link sticker", Icon: CircleDashed },
    { key: "post", label: "Post", hint: "Feed photo or carousel", Icon: ImageIcon },
  ];
  const errorFor = (k: keyof Rates) => {
    const n = Number(draft[k] || 0);
    if (!draft[k]) return "Required";
    if (n < 500) return `Minimum ${inr(500)}`;
    if (n > 1000000) return `Maximum ${inr(1000000)}`;
    return null;
  };
  const hasError = fields.some((f) => errorFor(f.key));
  const dirty = fields.some((f) => Number(draft[f.key]) !== rates[f.key]);

  return (
    <Modal open onClose={onClose} className="max-w-[440px]">
      <form
        className="p-6"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (hasError) return;
          setLoading(true);
          setTimeout(() => onSave({ reel: Number(draft.reel), story: Number(draft.story), post: Number(draft.post) }), 600);
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-ink">Edit rate card</h2>
            <p className="mt-1 text-[13px] text-muted">Brands see these prices on your media kit. Your AI agent uses them to negotiate.</p>
          </div>
          <CloseButton onClick={onClose} className="-mr-1" />
        </div>

        <div className="mt-5 space-y-3">
          {fields.map(({ key, label, hint, Icon }) => {
            const err = tried ? errorFor(key) : null;
            return (
              <div key={key}>
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-soft">
                    <Icon className="size-4 text-ink-2" />
                  </span>
                  <label htmlFor={`rate-${key}`} className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium text-ink">{label}</span>
                    <span className="block truncate text-[12px] text-muted">{hint}</span>
                  </label>
                  <div
                    className={cn(
                      "flex h-10 w-[140px] items-center rounded-[10px] border px-3 focus-within:border-ink",
                      err ? "border-danger focus-within:border-danger" : "border-line",
                    )}
                  >
                    <span className="text-[13px] text-muted">₹</span>
                    <input
                      id={`rate-${key}`}
                      inputMode="numeric"
                      value={fmtDigits(draft[key])}
                      onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 8) }))}
                      className="ml-1 h-full w-full bg-transparent text-right text-[14px] font-medium tabular-nums text-ink outline-none"
                      aria-invalid={!!err}
                    />
                  </div>
                </div>
                {err && <p className="mt-1 text-right text-[12px] text-danger">{err}</p>}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!dirty} loading={loading}>
            Save rates
          </Button>
        </div>
      </form>
    </Modal>
  );
}
