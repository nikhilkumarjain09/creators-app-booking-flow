"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Info,
  MessageSquare,
  MoreHorizontal,
  Phone,
  Radio,
  Sparkles,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";
import { Avatar, Button, cn, useToast } from "@/components/ui";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import {
  INITIAL_REQUESTS,
  INITIAL_UPCOMING,
  inr,
  type BookingRequest,
  type CallKind,
  type UpcomingCall,
} from "@/lib/bookings-data";
import { RequestPanel } from "./RequestPanel";
import { CancelCallsModal, DeclineModal, PastCallsModal } from "./BookingModals";

export function KindIcon({ kind, className }: { kind: CallKind; className?: string }) {
  return kind === "video" ? <Video className={cn("size-3.5", className)} /> : <Phone className={cn("size-3.5", className)} />;
}

export function SectionLabel({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
      {children}
      {count !== undefined && (
        <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-soft px-1 text-[10px] font-semibold text-ink-2">
          {count}
        </span>
      )}
    </p>
  );
}

export function BookingsDashboard() {
  const toast = useToast();
  const { navigate } = useDashboard();
  const [requests, setRequests] = useState<BookingRequest[]>(INITIAL_REQUESTS);
  const [upcoming, setUpcoming] = useState<UpcomingCall[]>(INITIAL_UPCOMING);
  const [panel, setPanel] = useState<BookingRequest | null>(null);
  const [declining, setDeclining] = useState<BookingRequest | null>(null);
  const [cancel, setCancel] = useState<{ ids: string[] } | null>(null);
  const [audience, setAudience] = useState<"brands" | "fans">("fans");
  const [pastOpen, setPastOpen] = useState(false);

  const accept = (r: BookingRequest) => {
    setRequests((rs) => rs.filter((x) => x.id !== r.id));
    const [wd, rest] = r.dateLabel.split(", ");
    const day = Number(rest.split(" ")[1]);
    setUpcoming((u) =>
      [...u, { id: "u-" + r.id, name: r.name, weekday: wd.toUpperCase(), day, time: r.time, kind: r.kind, minutes: r.minutes, price: r.price }].sort(
        (a, b) => a.day - b.day,
      ),
    );
    setPanel(null);
    toast(`Request accepted · ${r.name.split(" ")[0]}'s call is on your calendar`);
  };

  const declined = (r: BookingRequest) => {
    setRequests((rs) => rs.filter((x) => x.id !== r.id));
    setDeclining(null);
    setPanel(null);
    toast(`Request declined · ${r.name.split(" ")[0]} refunded ${inr(r.price)}`);
  };

  return (
    <div className="px-8 pb-12 pt-9">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">Bookings</h1>
          <p className="mt-1 text-[13px] text-muted">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <Button variant="secondary" size="md" onClick={() => navigate("/bookings/availability")}>
          <CalendarDays className="size-4" /> Manage availability &amp; Pricing
        </Button>
      </div>

      {/* stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 border-b border-line pb-6 min-[1200px]:grid-cols-4">
        {[
          { label: "Total live streams", icon: Radio },
          { label: "Total video calls", icon: Video },
          { label: "Total audio calls", icon: Phone },
          { label: "Total bookings", icon: CalendarCheck },
        ].map((s) => (
          <div key={s.label} className="rounded-[14px] border border-line p-2.5">
            <div className="rounded-[10px] bg-[#f4f4f5] px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-[13px] text-muted">
                <s.icon className="size-3.5 text-brand" /> {s.label}
              </p>
              <p className="mt-1 text-[18px] font-semibold text-ink">1,000</p>
            </div>
            <p className="mt-3 flex items-center gap-1.5 px-1 pb-0.5 text-[13px] text-muted">
              <TrendingUp className="size-3.5 text-success" />
              <span className="font-medium text-success">+12</span> from last week
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          {/* Brands / Fans switch (C23, C36) */}
          <div className="flex items-center justify-between">
            <div className="inline-flex gap-1 rounded-[10px] border border-line p-1" role="tablist" aria-label="Request type">
              {(["brands", "fans"] as const).map((a) => (
                <button
                  key={a}
                  role="tab"
                  aria-selected={audience === a}
                  onClick={() => setAudience(a)}
                  className={cn(
                    "h-7 rounded-[7px] px-3 text-[13px] font-medium capitalize transition-colors cursor-pointer",
                    audience === a ? "bg-ink text-white" : "text-muted hover:text-ink",
                  )}
                >
                  {a}
                </button>
              ))}
            </div>
            <button
              onClick={() => setPastOpen(true)}
              className="flex items-center gap-1 text-[13px] font-medium text-ink-2 hover:text-ink cursor-pointer"
            >
              Past calls <ChevronRight className="size-3.5" />
            </button>
          </div>

          {/* Needs your response */}
          {audience === "brands" ? (
            <BrandRequests />
          ) : (
          <>
          <div className="mt-5 flex items-center justify-between">
            <SectionLabel count={requests.length}>Needs your response</SectionLabel>
            <p className="text-[12px] text-subtle">Unanswered requests expire after 48h, or 2h before the call.</p>
          </div>
          <div className="mt-3 space-y-3">
            {requests.length === 0 && (
              <div className="grid h-[120px] place-items-center rounded-[14px] border border-dashed border-line text-[13px] text-muted">
                You&apos;re all caught up — no requests waiting.
              </div>
            )}
            {requests.map((r) => (
              <RequestCard
                key={r.id}
                r={r}
                selected={panel?.id === r.id}
                onView={() => setPanel(r)}
                onAccept={() => accept(r)}
                onDecline={() => setDeclining(r)}
              />
            ))}
          </div>
          </>
          )}

          {/* Upcoming */}
          <div className="mt-8">
            <SectionLabel count={upcoming.length}>Upcoming</SectionLabel>
          </div>
          <UpcomingList upcoming={upcoming} onCancel={(id) => setCancel({ ids: [id] })} />
          {upcoming.length > 0 && (
            <div className="mt-6 flex justify-center">
              <Button variant="danger" size="md" onClick={() => setCancel({ ids: upcoming.map((u) => u.id) })}>
                Cancel all upcoming calls
              </Button>
            </div>
          )}
        </div>

        {/* right column (shown first on narrower screens) */}
        <div className="order-first grid grid-cols-2 items-start gap-3 min-[1200px]:order-none min-[1200px]:block min-[1200px]:space-y-3">
          <NextCallCard hasNext={upcoming.some((u) => u.isNext)} />
          <button
            onClick={() => {
              setAudience("brands");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex w-full items-center gap-3 rounded-[12px] border border-line bg-white p-3.5 text-left hover:bg-[#fafafa] cursor-pointer"
          >
            <Sparkles className="size-4 shrink-0 text-ink-2" />
            <span className="flex-1 text-[13px] leading-[18px] text-ink-2">
              Your AI agent spoke with 2 brands — Zomato and Lenskart
            </span>
            <span className="flex shrink-0 items-center gap-0.5 text-[13px] font-medium text-ink">
              View all <ChevronRight className="size-3.5" />
            </span>
          </button>
        </div>
      </div>

      {panel && (
        <RequestPanel
          r={panel}
          onClose={() => setPanel(null)}
          onAccept={() => accept(panel)}
          onDecline={() => setDeclining(panel)}
        />
      )}
      {pastOpen && <PastCallsModal onClose={() => setPastOpen(false)} />}
      {declining && <DeclineModal r={declining} onClose={() => setDeclining(null)} onConfirm={() => declined(declining)} />}
      {cancel && (
        <CancelCallsModal
          calls={upcoming.filter((u) => cancel.ids.includes(u.id))}
          all={cancel.ids.length > 1}
          onClose={() => setCancel(null)}
          onConfirm={() => {
            const n = cancel.ids.length;
            setUpcoming((u) => u.filter((x) => !cancel.ids.includes(x.id)));
            setCancel(null);
            toast(n > 1 ? `${n} calls cancelled · everyone has been refunded` : "Call cancelled · the fan has been refunded");
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function RequestCard({
  r,
  selected,
  onView,
  onAccept,
  onDecline,
}: {
  r: BookingRequest;
  selected: boolean;
  onView: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <div className={cn("rounded-[14px] border bg-white p-4 transition-colors", selected ? "border-ink" : "border-line")}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Avatar name={r.name.split(" ")[0]} size={22} />
            <span className="text-[14px] font-semibold text-ink">{r.name}</span>
            <span className="flex items-center gap-1 text-[12px] text-muted">
              <KindIcon kind={r.kind} className="size-3" /> {r.kind === "video" ? "Video" : "Voice"} · {r.minutes} min
            </span>
          </div>
          <p className="mt-1 pl-[30px] text-[12px] text-muted">
            {r.handle} · {r.context}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className="text-[15px] font-semibold text-ink">{inr(r.price)}</span>
          <span className="flex h-[26px] items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium bg-warn-soft text-warn">
            <Clock className="size-3.5" strokeWidth={2} /> {r.respondIn}
          </span>
        </div>
      </div>

      <p className="mt-2.5 flex items-center gap-2 text-[13px] text-ink-2">
        <CalendarDays className="size-3.5 text-muted" /> {r.dateLabel} · {r.time}
      </p>
      {r.conflict && (
        <p className="mt-1.5 flex items-center gap-2 text-[12px] text-muted">
          <Users className="size-3.5" /> {r.conflict}
        </p>
      )}
      <p className="mt-2 text-[13px] text-ink-2">&ldquo;{r.message.split("!")[0]}{r.message.includes("!") ? "!" : ""}&rdquo;</p>

      <div className="mt-3.5 flex items-center justify-between">
        <button onClick={onView} className="flex items-center gap-1 text-[13px] font-medium text-ink-2 hover:text-ink cursor-pointer">
          View details <ChevronRight className="size-3.5" />
        </button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onDecline}>
            Decline
          </Button>
          <Button size="sm" onClick={onAccept}>
            <Check className="size-3.5" strokeWidth={2.5} /> Accept
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function UpcomingList({ upcoming, onCancel }: { upcoming: UpcomingCall[]; onCancel: (id: string) => void }) {
  const { callPhase, navigate } = useDashboard();
  const toast = useToast();

  if (upcoming.length === 0)
    return (
      <div className="mt-3 grid h-[120px] place-items-center rounded-[14px] border border-dashed border-line text-[13px] text-muted">
        No upcoming calls.
      </div>
    );

  return (
    <div className="mt-3 divide-y divide-line rounded-[14px] border border-line">
      {upcoming.map((u) => (
        <div key={u.id} className="flex items-center gap-4 px-4 py-3.5">
          <div
            className={cn(
              "flex w-[46px] shrink-0 flex-col items-center rounded-[10px] py-1.5",
              u.weekday === "TODAY" ? "bg-ink text-white" : "bg-[#f4f4f5] text-ink",
            )}
          >
            <span className={cn("text-[9px] font-medium tracking-[0.06em]", u.weekday === "TODAY" ? "text-white/70" : "text-muted")}>
              {u.weekday}
            </span>
            <span className="text-[17px] font-semibold leading-6">{u.day}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
              <Avatar name={u.name.split(" ")[0]} size={20} /> {u.name}
            </p>
            <p className="mt-1 flex items-center gap-1.5 pl-7 text-[12px] text-muted">
              <KindIcon kind={u.kind} className="size-3" /> {u.time} · {u.kind === "video" ? "Video" : "Voice"} · {u.minutes} min · {inr(u.price)}
            </p>
          </div>

          {u.isNext ? (
            callPhase === "later" ? (
              <span className="flex items-center gap-1.5 text-[12px] text-muted">
                <Clock className="size-3.5" /> Starts in 2h 15m
              </span>
            ) : callPhase === "soon" ? (
              <div className="flex items-center gap-2">
                <span className="flex h-[26px] items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium bg-success-soft text-success">
                  <Clock className="size-3.5" strokeWidth={2} /> Starts in 8 min
                </span>
                <Button size="sm" onClick={() => toast("Opening the call lobby…", "dark")}>
                  <Video className="size-3.5" /> Join
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="flex h-[26px] items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium bg-danger-soft text-danger">
                  <span className="size-1.5 rounded-full bg-danger" /> Live
                </span>
                <Button variant="danger" size="sm" onClick={() => toast("Joining your call with Kabir…", "dark")}>
                  <Video className="size-3.5" /> Join now
                </Button>
              </div>
            )
          ) : (
            <Button variant="secondary" size="sm" onClick={() => toast(`Call with ${u.name} · ${u.time}`, "dark")}>
              Details
            </Button>
          )}
          <MoreMenu
            onMessage={() => navigate(`/messages?c=${u.name.split(" ")[0].toLowerCase()}`)}
            onReschedule={() => toast(`Reschedule request sent to ${u.name.split(" ")[0]}`)}
            onCancel={() => onCancel(u.id)}
          />
        </div>
      ))}
    </div>
  );
}

function MoreMenu({ onMessage, onReschedule, onCancel }: { onMessage: () => void; onReschedule: () => void; onCancel: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const item = "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-soft cursor-pointer";
  return (
    <div ref={ref} className="relative">
      <button
        aria-label="More actions"
        onClick={() => setOpen((o) => !o)}
        className="grid size-8 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink cursor-pointer"
      >
        <MoreHorizontal className="size-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-9 z-20 w-[180px] rounded-[10px] border border-line bg-white p-1 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.18)] animate-pop-in">
          <button className={item} onClick={() => (setOpen(false), onMessage())}>
            <MessageSquare className="size-3.5 text-muted" /> Message
          </button>
          <button className={item} onClick={() => (setOpen(false), onReschedule())}>
            <CalendarDays className="size-3.5 text-muted" /> Request reschedule
          </button>
          <div className="my-1 h-px bg-line" />
          <button className={cn(item, "text-danger hover:bg-danger-soft")} onClick={() => (setOpen(false), onCancel())}>
            <Info className="size-3.5" /> Cancel call
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Next call card (C48 / C50 / C49 states)                             */
/* ------------------------------------------------------------------ */

function NextCallCard({ hasNext }: { hasNext: boolean }) {
  const { callPhase, setCallPhase } = useDashboard();
  const toast = useToast();
  if (!hasNext)
    return (
      <div className="rounded-[14px] border border-line p-4 text-[13px] text-muted">No calls scheduled. New bookings will show here.</div>
    );

  return (
    <div className="rounded-[14px] bg-[#141416] p-4 text-white">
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
          <p className="text-[15px] font-semibold">Kabir Singh</p>
          <p className="text-[12px] text-white/60">Today · 4:00 PM · Video · 30 min</p>
        </div>
      </div>
      {callPhase === "later" && (
        <button
          onClick={() => setCallPhase("soon")}
          title="Demo: jump to the join window"
          className="mt-4 h-10 w-full rounded-[10px] bg-white/10 text-[13px] font-medium text-white/80 cursor-pointer"
        >
          Opens at 3:50 PM
        </button>
      )}
      {callPhase === "soon" && (
        <button
          onClick={() => toast("Opening the call lobby…", "dark")}
          className="mt-4 h-10 w-full rounded-[10px] bg-white text-[13px] font-medium text-ink hover:bg-white/90 cursor-pointer"
        >
          Join call
        </button>
      )}
      {callPhase === "live" && (
        <button
          onClick={() => toast("Joining your call with Kabir…", "dark")}
          className="mt-4 h-10 w-full rounded-[10px] bg-danger text-[13px] font-medium text-white hover:bg-[#d73f44] cursor-pointer"
        >
          Join now
        </button>
      )}
      <p className="mt-3 text-[11px] text-white/45">
        {callPhase === "live" ? "Kabir is waiting for you." : "You can join 10 minutes before the call. Kabir joins the lobby before you."}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Brands tab: collab-call requests your AI agent already spoke to     */
/* ------------------------------------------------------------------ */

const BRAND_REQUESTS = [
  {
    id: "b1",
    name: "Zomato",
    handle: "@zomato · Food delivery",
    minutes: 30,
    when: "Mon, Oct 12 · 3:00 – 3:30 PM",
    budget: "₹1.5L – ₹2L",
    respondIn: "Respond in 30h",
    summary: "Wants 2 Reels + 1 Story for their Diwali campaign. First post by Oct 25; usage rights for 3 months.",
  },
  {
    id: "b2",
    name: "Lenskart",
    handle: "@lenskart · Eyewear",
    minutes: 15,
    when: "Wed, Oct 14 · 11:00 – 11:15 AM",
    budget: "₹80K – ₹1L",
    respondIn: "Respond in 44h",
    summary: "Long-term ambassador intro call. 1 Reel a month for 6 months; product kit shipped before filming.",
  },
];

function BrandRequests() {
  const toast = useToast();
  const [items, setItems] = useState(BRAND_REQUESTS);
  const resolve = (id: string, msg: string) => {
    setItems((list) => list.filter((x) => x.id !== id));
    toast(msg);
  };
  return (
    <>
      <div className="mt-5 flex items-center justify-between">
        <SectionLabel count={items.length}>Needs your response</SectionLabel>
        <p className="text-[12px] text-subtle">Your AI agent spoke with these brands and collected the details.</p>
      </div>
      <div className="mt-3 space-y-3">
        {items.length === 0 && (
          <div className="grid h-[120px] place-items-center rounded-[14px] border border-dashed border-line text-[13px] text-muted">
            No brand requests right now.
          </div>
        )}
        {items.map((b) => (
          <div key={b.id} className="rounded-[14px] border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Avatar name={b.name} size={22} dark />
                  <span className="text-[14px] font-semibold text-ink">{b.name}</span>
                  <span className="flex items-center gap-1 text-[12px] text-muted">
                    <Video className="size-3" /> Collab call · {b.minutes} min
                  </span>
                </div>
                <p className="mt-1 pl-[30px] text-[12px] text-muted">{b.handle}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className="text-[15px] font-semibold text-ink">{b.budget}</span>
                <span className="flex h-[26px] items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium bg-warn-soft text-warn">
                  <Clock className="size-3.5" strokeWidth={2} /> {b.respondIn}
                </span>
              </div>
            </div>
            <p className="mt-2.5 flex items-center gap-2 text-[13px] text-ink-2">
              <CalendarDays className="size-3.5 text-muted" /> {b.when}
            </p>
            <div className="mt-2.5 flex gap-2 rounded-[10px] bg-[#f7f5ff] px-3 py-2.5 text-[12px] leading-[18px] text-ink-2">
              <Sparkles className="mt-[2px] size-3.5 shrink-0 text-brand" />
              <p>
                <span className="font-medium text-ink">AI summary · </span>
                {b.summary}
              </p>
            </div>
            <div className="mt-3.5 flex items-center justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => resolve(b.id, `Declined · ${b.name} has been notified`)}>
                Decline
              </Button>
              <Button size="sm" onClick={() => resolve(b.id, `Accepted · ${b.name}'s call is on your calendar`)}>
                <Check className="size-3.5" strokeWidth={2.5} /> Accept
              </Button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
