"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ImagePlus,
  List,
  PenLine,
  Play,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X as XIcon,
} from "lucide-react";
import { Button, CloseButton, Modal, Tooltip, cn, useToast } from "@/components/ui";

/* ------------------------------------------------------------------ */
/* Types, constants, demo data                                         */
/* ------------------------------------------------------------------ */

type Platform = "instagram" | "youtube" | "x";
type Status = "scheduled" | "published" | "draft";
type Post = {
  id: string;
  platform: Platform;
  caption: string;
  date: string; // YYYY-MM-DD
  time: number; // minutes from midnight
  status: Status;
  media?: string | null; // object URL
  mediaName?: string | null;
};

const PLATFORMS: Record<Platform, { label: string; limit: number; chip: string }> = {
  instagram: { label: "Instagram", limit: 2200, chip: "border-[#f6d3e4] bg-[#fdf2f8]" },
  youtube: { label: "YouTube", limit: 5000, chip: "border-[#fbd0d5] bg-[#fff1f2]" },
  x: { label: "X", limit: 280, chip: "border-[#e4e4e7] bg-[#f4f4f5]" },
};
const PLATFORM_IDS = Object.keys(PLATFORMS) as Platform[];

/** Fixed demo clock — never `new Date()` during render. */
const BASE_MONDAY = new Date(2026, 11, 14); // Mon 14 Dec 2026
const NOW_KEY = "2026-12-16"; // Wed
const NOW_MIN = 11 * 60; // 11:00 AM

const START_HOUR = 7;
const END_HOUR = 24;
const HOUR_H = 44;
const TIME_OPTIONS = Array.from({ length: (23 - START_HOUR) * 2 }, (_, i) => START_HOUR * 60 + i * 30); // 7:00 AM – 10:30 PM

const BEST = { weekday: 3, from: 19 * 60, to: 21 * 60 }; // Thu 7–9 PM (0 = Mon)
const ACTIVITY = [52, 48, 61, 100, 72, 66, 58]; // relative audience activity Mon–Sun

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const SEED: Post[] = [
  { id: "p12", platform: "instagram", caption: "Mumbai’s best vada pav, ranked by a very full creator 🥔", date: "2026-12-10", time: 19 * 60, status: "published" },
  { id: "p13", platform: "youtube", caption: "48 hours in Lucknow: kebabs, chaat and a lot of chai", date: "2026-12-12", time: 18 * 60, status: "published" },
  { id: "p1", platform: "instagram", caption: "Sunday brunch at Bandra’s newest café ☕ Full review in the comments.", date: "2026-12-14", time: 18 * 60, status: "published" },
  { id: "p2", platform: "x", caption: "Hot take: the best biryani in Mumbai isn’t in a restaurant. Thread 🧵", date: "2026-12-15", time: 9 * 60 + 30, status: "published" },
  { id: "p3", platform: "youtube", caption: "I tried every street food stall at Juhu beach (₹500 challenge)", date: "2026-12-16", time: 17 * 60, status: "scheduled" },
  { id: "p4", platform: "instagram", caption: "Winter Reel: 3 hot chocolate recipes in under 5 minutes ❄️", date: "2026-12-17", time: 19 * 60, status: "scheduled" },
  { id: "p5", platform: "x", caption: "Shooting something big with a brand this week. Any guesses? 👀", date: "2026-12-17", time: 19 * 60 + 30, status: "scheduled" },
  { id: "p6", platform: "instagram", caption: "Carousel: my favourite food spots of 2026 in Mumbai", date: "2026-12-18", time: 13 * 60, status: "draft" },
  { id: "p7", platform: "youtube", caption: "Weekend vlog: Goa food trail, part 1", date: "2026-12-19", time: 11 * 60, status: "scheduled" },
  { id: "p8", platform: "instagram", caption: "Story Q&A — ask me anything about food creator life", date: "2026-12-20", time: 20 * 60, status: "scheduled" },
  { id: "p9", platform: "instagram", caption: "Christmas plum cake taste test: ₹300 vs ₹3,000 🎄", date: "2026-12-22", time: 19 * 60, status: "scheduled" },
  { id: "p10", platform: "x", caption: "Merry Christmas eve! What’s on your table tonight?", date: "2026-12-24", time: 8 * 60, status: "draft" },
  { id: "p11", platform: "youtube", caption: "Goa food trail, part 2: the seafood episode", date: "2026-12-26", time: 18 * 60, status: "scheduled" },
];

/* Survives route changes within the session. */
let cache: Post[] | null = null;
let seq = 0;

/* ------------------------------------------------------------------ */
/* Date helpers (all from fixed values)                                */
/* ------------------------------------------------------------------ */

const pad = (n: number) => String(n).padStart(2, "0");
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const fmtDay = (k: string) => {
  const d = fromKey(k);
  return `${WD[(d.getDay() + 6) % 7]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
};
const fmtTime = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  return `${h % 12 || 12}:${pad(m % 60)} ${h < 12 ? "AM" : "PM"}`;
};
const isPast = (date: string, time: number) => date < NOW_KEY || (date === NOW_KEY && time <= NOW_MIN);
const weekLabel = (mon: Date) => {
  const sun = addDays(mon, 6);
  if (mon.getMonth() === sun.getMonth()) return `${MONTHS[mon.getMonth()]} ${mon.getDate()} – ${sun.getDate()}, ${sun.getFullYear()}`;
  const y = mon.getFullYear() !== sun.getFullYear() ? `, ${mon.getFullYear()}` : "";
  return `${MONTHS[mon.getMonth()]} ${mon.getDate()}${y} – ${MONTHS[sun.getMonth()]} ${sun.getDate()}, ${sun.getFullYear()}`;
};

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function PlatformMark({ platform, size = 16 }: { platform: Platform; size?: number }) {
  const icon = Math.round(size * 0.6);
  const style: React.CSSProperties = { width: size, height: size, borderRadius: Math.max(4, size * 0.28) };
  if (platform === "instagram")
    return (
      <span className="grid shrink-0 place-items-center text-white" style={{ ...style, background: "linear-gradient(135deg,#f58529,#dd2a7b 55%,#8134af)" }} aria-hidden>
        <Camera style={{ width: icon, height: icon }} strokeWidth={2.4} />
      </span>
    );
  if (platform === "youtube")
    return (
      <span className="grid shrink-0 place-items-center bg-[#ff0033] text-white" style={style} aria-hidden>
        <Play style={{ width: icon, height: icon }} fill="currentColor" strokeWidth={0} />
      </span>
    );
  return (
    <span className="grid shrink-0 place-items-center bg-ink font-bold leading-none text-white" style={{ ...style, fontSize: Math.round(size * 0.58) }} aria-hidden>
      X
    </span>
  );
}

const STATUS: Record<Status, { label: string; cls: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = {
  scheduled: { label: "Scheduled", cls: "bg-[#f1edff] text-brand", Icon: Clock },
  published: { label: "Published", cls: "bg-success-soft text-success", Icon: Check },
  draft: { label: "Draft", cls: "bg-soft text-muted", Icon: PenLine },
};

function StatusChip({ status, count }: { status: Status; count?: number }) {
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-medium", s.cls)}>
      <s.Icon className="size-3" strokeWidth={2.5} /> {s.label}
      {count !== undefined && <span className="tabular-nums opacity-80">· {count}</span>}
    </span>
  );
}

function SelectBox({
  value,
  onChange,
  children,
  label,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <label className={cn("relative flex h-10 items-center rounded-[10px] border border-line focus-within:border-ink", disabled && "bg-panel")}>
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-full w-full appearance-none bg-transparent pl-3 pr-8 text-[14px] text-ink outline-none cursor-pointer disabled:cursor-not-allowed disabled:text-muted"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5 text-muted" />
    </label>
  );
}

/** Side-by-side lanes for posts whose 1-hour chips overlap. */
function layoutDay(posts: Post[]) {
  const out: { post: Post; lane: number; lanes: number }[] = [];
  let cluster: Post[] = [];
  let clusterEnd = -1;
  const flush = () => {
    const laneEnds: number[] = [];
    const placed = cluster.map((p) => {
      let lane = laneEnds.findIndex((end) => end <= p.time);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(0);
      }
      laneEnds[lane] = p.time + 60;
      return { post: p, lane };
    });
    placed.forEach((x) => out.push({ ...x, lanes: laneEnds.length }));
    cluster = [];
  };
  [...posts]
    .sort((a, b) => a.time - b.time)
    .forEach((p) => {
      if (cluster.length && p.time >= clusterEnd) flush();
      cluster.push(p);
      clusterEnd = Math.max(cluster.length === 1 ? 0 : clusterEnd, p.time + 60);
    });
  if (cluster.length) flush();
  return out;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

type ModalState = { mode: "new"; initial: Post } | { mode: "edit"; post: Post } | null;

export function SchedulingPage() {
  const toast = useToast();
  const [posts, setPostsRaw] = useState<Post[]>(() => cache ?? SEED);
  const [weekOffset, setWeekOffset] = useState(0);
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const [filter, setFilter] = useState<Platform | "all">("all");
  const [modal, setModal] = useState<ModalState>(null);

  const setPosts = (fn: (p: Post[]) => Post[]) =>
    setPostsRaw((prev) => {
      const next = fn(prev);
      cache = next;
      return next;
    });

  const monday = addDays(BASE_MONDAY, weekOffset * 7);
  const days = Array.from({ length: 7 }, (_, i) => keyOf(addDays(monday, i)));
  const visible = posts.filter((p) => days.includes(p.date) && (filter === "all" || p.platform === filter));
  const counts = { scheduled: 0, published: 0, draft: 0 } as Record<Status, number>;
  visible.forEach((p) => counts[p.status]++);

  const openNew = (date?: string, time?: number) => {
    const fallback = days.includes(NOW_KEY) || days[6] < NOW_KEY ? NOW_KEY : days[0];
    setModal({
      mode: "new",
      initial: {
        id: `new-${++seq}`,
        platform: filter === "all" ? "instagram" : filter,
        caption: "",
        date: date ?? fallback,
        time: time ?? 19 * 60,
        status: "scheduled",
        media: null,
        mediaName: null,
      },
    });
  };

  const scheduleBest = () => {
    const thu = days[BEST.weekday];
    openNew(isPast(thu, BEST.from) ? "2026-12-17" : thu, BEST.from);
  };

  const save = (p: Post, isNew: boolean) => {
    setPosts((list) => (isNew ? [...list, p] : list.map((x) => (x.id === p.id ? p : x))));
    setModal(null);
    const when = `${fmtDay(p.date)} · ${fmtTime(p.time)}`;
    toast(
      p.status === "draft"
        ? "Draft saved"
        : p.status === "published"
          ? "Post updated"
          : `${isNew ? "Scheduled" : "Updated"} · ${PLATFORMS[p.platform].label}, ${when}`,
    );
    if (!days.includes(p.date)) {
      const diff = Math.round((fromKey(p.date).getTime() - BASE_MONDAY.getTime()) / 86400000);
      setWeekOffset(Math.floor(diff / 7));
    }
  };

  const remove = (p: Post) => {
    setPosts((list) => list.filter((x) => x.id !== p.id));
    if (p.media?.startsWith("blob:")) URL.revokeObjectURL(p.media);
    setModal(null);
    toast("Post deleted", "dark");
  };

  const postNow = (p: Post) => {
    const published = { ...p, status: "published" as const, date: NOW_KEY, time: NOW_MIN };
    setPosts((list) => (list.some((x) => x.id === p.id) ? list.map((x) => (x.id === p.id ? published : x)) : [...list, published]));
    setModal(null);
    setWeekOffset(0);
    toast(`Published to ${PLATFORMS[p.platform].label}`);
  };

  return (
    <div className="px-8 pb-12 pt-9">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">Scheduling Posts</h1>
          <p className="mt-1 text-[14px] text-muted">Plan your content across Instagram, YouTube and X — we&apos;ll publish it on time.</p>
        </div>
        <Button variant="brand" onClick={() => openNew()} className="shrink-0">
          <Plus className="size-4" /> New post
        </Button>
      </div>

      <BestTimeCard onSchedule={scheduleBest} />

      {/* toolbar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-[10px] border border-line">
            <Tooltip label="Previous week">
              <button
                aria-label="Previous week"
                onClick={() => setWeekOffset((w) => w - 1)}
                className="grid size-9 place-items-center rounded-l-[10px] text-muted hover:bg-soft hover:text-ink cursor-pointer"
              >
                <ChevronLeft className="size-4" />
              </button>
            </Tooltip>
            <button
              onClick={() => setWeekOffset(0)}
              disabled={weekOffset === 0}
              className="h-9 border-x border-line px-3 text-[13px] font-medium text-ink hover:bg-soft cursor-pointer disabled:cursor-default disabled:text-subtle disabled:hover:bg-transparent"
            >
              Today
            </button>
            <Tooltip label="Next week">
              <button
                aria-label="Next week"
                onClick={() => setWeekOffset((w) => w + 1)}
                className="grid size-9 place-items-center rounded-r-[10px] text-muted hover:bg-soft hover:text-ink cursor-pointer"
              >
                <ChevronRight className="size-4" />
              </button>
            </Tooltip>
          </div>
          <p className="text-[15px] font-semibold text-ink tabular-nums">{weekLabel(monday)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex gap-1 rounded-[10px] border border-line p-1" role="tablist" aria-label="Platform filter">
            {(["all", ...PLATFORM_IDS] as const).map((p) => (
              <button
                key={p}
                role="tab"
                aria-selected={filter === p}
                onClick={() => setFilter(p)}
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[13px] font-medium transition-colors cursor-pointer",
                  filter === p ? "bg-ink text-white" : "text-muted hover:text-ink",
                )}
              >
                {p !== "all" && <PlatformMark platform={p} size={14} />}
                {p === "all" ? "All" : PLATFORMS[p].label}
              </button>
            ))}
          </div>
          <div className="inline-flex gap-1 rounded-[10px] border border-line p-1" role="tablist" aria-label="View">
            {(
              [
                ["calendar", CalendarDays, "Calendar view"],
                ["list", List, "List view"],
              ] as const
            ).map(([v, Icon, label]) => (
              <Tooltip key={v} label={label}>
                <button
                  role="tab"
                  aria-label={label}
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={cn(
                    "grid h-7 w-8 place-items-center rounded-[7px] transition-colors cursor-pointer",
                    view === v ? "bg-ink text-white" : "text-muted hover:text-ink",
                  )}
                >
                  <Icon className="size-4" />
                </button>
              </Tooltip>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(["scheduled", "published", "draft"] as const).map((s) => (
            <StatusChip key={s} status={s} count={counts[s]} />
          ))}
        </div>
        {view === "calendar" && <p className="text-[12px] text-subtle">Click an empty slot to schedule a post there.</p>}
      </div>

      <div className="mt-3">
        {view === "calendar" ? (
          <WeekCalendar
            days={days}
            posts={visible}
            onOpen={(p) => setModal({ mode: "edit", post: p })}
            onSlot={(date, time) => openNew(date, time)}
          />
        ) : (
          <WeekList days={days} posts={visible} onOpen={(p) => setModal({ mode: "edit", post: p })} onNew={() => openNew()} />
        )}
      </div>

      {modal && (
        <PostModal
          key={modal.mode === "edit" ? modal.post.id : modal.initial.id}
          mode={modal.mode}
          post={modal.mode === "edit" ? modal.post : modal.initial}
          weekStart={days[0]}
          onClose={() => setModal(null)}
          onSave={(p) => save(p, modal.mode === "new")}
          onDelete={remove}
          onPostNow={postNow}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Best time                                                           */
/* ------------------------------------------------------------------ */

function BestTimeCard({ onSchedule }: { onSchedule: () => void }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-4 rounded-[14px] border border-line p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#f1edff]">
        <Sparkles className="size-4 text-brand" />
      </span>
      <div className="min-w-[220px] flex-1">
        <p className="text-[14px] font-semibold text-ink">Your audience is most active Thu 7–9 PM</p>
        <p className="mt-0.5 text-[13px] text-muted">Posts in this window reached 2.3× more people over the last 30 days.</p>
      </div>
      <div className="flex items-end gap-1.5" aria-hidden>
        {ACTIVITY.map((v, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className="flex h-8 w-3.5 items-end overflow-hidden rounded-[4px] bg-soft">
              <div className={cn("w-full rounded-[4px]", i === BEST.weekday ? "bg-brand" : "bg-[#d4d4d8]")} style={{ height: `${v}%` }} />
            </div>
            <span className={cn("text-[10px]", i === BEST.weekday ? "font-semibold text-brand" : "text-subtle")}>{WD[i][0]}</span>
          </div>
        ))}
      </div>
      <Button variant="secondary" size="sm" onClick={onSchedule}>
        <Clock className="size-3.5" /> Schedule for Thu 7 PM
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar                                                            */
/* ------------------------------------------------------------------ */

function WeekCalendar({
  days,
  posts,
  onOpen,
  onSlot,
}: {
  days: string[];
  posts: Post[];
  onOpen: (p: Post) => void;
  onSlot: (date: string, time: number) => void;
}) {
  const hours = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
  const height = hours.length * HOUR_H;
  const cols = "grid grid-cols-[52px_repeat(7,minmax(0,1fr))]";

  return (
    <div className="overflow-hidden rounded-[14px] border border-line">
      <div className={cn(cols, "border-b border-line bg-panel")}>
        <span />
        {days.map((k, i) => {
          const d = fromKey(k);
          const today = k === NOW_KEY;
          return (
            <div key={k} className="flex flex-col items-center gap-0.5 border-l border-line py-2">
              <span className={cn("text-[11px] font-medium uppercase tracking-[0.06em]", today ? "text-ink" : "text-muted")}>{WD[i]}</span>
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-full text-[14px] font-semibold tabular-nums",
                  today ? "bg-ink text-white" : k < NOW_KEY ? "text-subtle" : "text-ink",
                )}
              >
                {d.getDate()}
              </span>
            </div>
          );
        })}
      </div>

      <div className={cn(cols, "relative")} style={{ height }}>
        {/* hour lines */}
        {hours.map((h, i) =>
          i === 0 ? null : <div key={h} className="pointer-events-none absolute left-[52px] right-0 border-t border-line-2" style={{ top: i * HOUR_H }} />,
        )}
        {/* hour labels */}
        <div className="relative">
          {hours.map((h, i) =>
            i === 0 ? null : (
              <span key={h} className="absolute right-2 -translate-y-1/2 text-[10px] tabular-nums text-subtle" style={{ top: i * HOUR_H }}>
                {h % 12 || 12} {h < 12 ? "AM" : "PM"}
              </span>
            ),
          )}
        </div>

        {days.map((k, di) => {
          const dayPosts = layoutDay(posts.filter((p) => p.date === k));
          const pastDay = k < NOW_KEY;
          return (
            <div
              key={k}
              className={cn("relative border-l border-line cursor-pointer", pastDay && "bg-[#fcfcfc]")}
              onClick={(e) => {
                const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
                const slot = Math.floor((y / HOUR_H) * 2) * 30 + START_HOUR * 60;
                onSlot(k, Math.min(Math.max(slot, TIME_OPTIONS[0]), TIME_OPTIONS[TIME_OPTIONS.length - 1]));
              }}
            >
              {di === BEST.weekday && (
                <div
                  className="pointer-events-none absolute inset-x-0 bg-[#f7f5ff]"
                  style={{ top: ((BEST.from - START_HOUR * 60) / 60) * HOUR_H, height: ((BEST.to - BEST.from) / 60) * HOUR_H }}
                >
                  <span className="absolute bottom-1 right-1.5 flex items-center gap-0.5 text-[10px] font-medium text-brand/70">
                    <Sparkles className="size-2.5" /> Peak
                  </span>
                </div>
              )}
              {pastDay || k === NOW_KEY ? (
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 bg-[repeating-linear-gradient(135deg,transparent_0_6px,rgba(0,0,0,0.018)_6px_7px)]"
                  style={{ height: pastDay ? "100%" : ((NOW_MIN - START_HOUR * 60) / 60) * HOUR_H }}
                />
              ) : null}
              {k === NOW_KEY && (
                <div className="pointer-events-none absolute inset-x-0 z-10 flex items-center" style={{ top: ((NOW_MIN - START_HOUR * 60) / 60) * HOUR_H }}>
                  <span className="-ml-1 size-2 rounded-full bg-danger" />
                  <span className="h-px flex-1 bg-danger" />
                </div>
              )}

              {dayPosts.map(({ post: p, lane, lanes }) => (
                <button
                  key={p.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpen(p);
                  }}
                  title={`${PLATFORMS[p.platform].label} · ${fmtTime(p.time)} · ${STATUS[p.status].label}\n${p.caption}`}
                  className={cn(
                    "absolute z-[5] flex flex-col overflow-hidden rounded-[8px] border px-1.5 py-1 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-shadow hover:shadow-[0_4px_12px_-4px_rgba(0,0,0,0.18)] cursor-pointer animate-fade-in",
                    p.status === "scheduled" && PLATFORMS[p.platform].chip,
                    p.status === "published" && "border-line bg-white",
                    p.status === "draft" && "border-dashed border-[#d4d4d8] bg-white",
                  )}
                  style={{
                    top: ((p.time - START_HOUR * 60) / 60) * HOUR_H + 1,
                    height: HOUR_H - 2,
                    left: `calc(${(lane / lanes) * 100}% + 2px)`,
                    width: `calc(${100 / lanes}% - 4px)`,
                  }}
                >
                  <span className="flex min-w-0 items-center gap-1">
                    <PlatformMark platform={p.platform} size={13} />
                    <span className={cn("truncate text-[11px] font-semibold tabular-nums", p.status === "scheduled" ? "text-ink" : "text-muted")}>
                      {fmtTime(p.time).replace(":00", "")}
                    </span>
                    {p.status === "published" && <Check className="size-3 shrink-0 text-success" strokeWidth={3} />}
                    {p.status === "draft" && <PenLine className="size-3 shrink-0 text-subtle" />}
                  </span>
                  <span className={cn("mt-0.5 truncate text-[11px] leading-[14px]", p.status === "scheduled" ? "text-ink-2" : "text-muted")}>
                    {p.caption || "Untitled draft"}
                  </span>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* List                                                                */
/* ------------------------------------------------------------------ */

function WeekList({ days, posts, onOpen, onNew }: { days: string[]; posts: Post[]; onOpen: (p: Post) => void; onNew: () => void }) {
  const groups = days.map((k) => ({ k, items: posts.filter((p) => p.date === k).sort((a, b) => a.time - b.time) })).filter((g) => g.items.length);
  if (!groups.length)
    return (
      <div className="grid h-[220px] place-items-center rounded-[14px] border border-dashed border-line text-center">
        <div>
          <CalendarDays className="mx-auto size-5 text-subtle" />
          <p className="mt-2 text-[13px] text-muted">Nothing planned this week.</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={onNew}>
            <Plus className="size-3.5" /> New post
          </Button>
        </div>
      </div>
    );

  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <div key={g.k}>
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
            {fmtDay(g.k)}
            {g.k === NOW_KEY && <span className="rounded-full bg-ink px-1.5 py-px text-[10px] font-semibold tracking-normal text-white normal-case">Today</span>}
          </p>
          <ul className="mt-2 divide-y divide-line rounded-[14px] border border-line">
            {g.items.map((p) => (
              <li key={p.id}>
                <button onClick={() => onOpen(p)} className="flex w-full items-center gap-3.5 px-4 py-3 text-left hover:bg-panel cursor-pointer">
                  <span className="w-[64px] shrink-0 text-[13px] font-medium tabular-nums text-ink-2">{fmtTime(p.time)}</span>
                  <PlatformMark platform={p.platform} size={26} />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-[14px]", p.caption ? "text-ink" : "italic text-subtle")}>{p.caption || "Untitled draft"}</span>
                    <span className="mt-0.5 block text-[12px] text-muted">
                      {PLATFORMS[p.platform].label} · {p.caption.length} / {PLATFORMS[p.platform].limit} characters
                      {p.media ? " · 1 image" : ""}
                    </span>
                  </span>
                  {p.media && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.media} alt="" className="size-10 shrink-0 rounded-[8px] border border-line object-cover" />
                  )}
                  <StatusChip status={p.status} />
                  <ChevronRight className="size-4 shrink-0 text-subtle" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* New / edit post modal                                               */
/* ------------------------------------------------------------------ */

const MAX_MB = 10;

function PostModal({
  mode,
  post,
  weekStart,
  onClose,
  onSave,
  onDelete,
  onPostNow,
}: {
  mode: "new" | "edit";
  post: Post;
  weekStart: string;
  onClose: () => void;
  onSave: (p: Post) => void;
  onDelete: (p: Post) => void;
  onPostNow: (p: Post) => void;
}) {
  const [platform, setPlatform] = useState<Platform>(post.platform);
  const [caption, setCaption] = useState(post.caption);
  const [date, setDate] = useState(post.date);
  const [time, setTime] = useState(post.time);
  const [media, setMedia] = useState<string | null>(post.media ?? null);
  const [mediaName, setMediaName] = useState<string | null>(post.mediaName ?? null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [tried, setTried] = useState<null | "draft" | "schedule" | "now">(null);
  const [busy, setBusy] = useState<null | "draft" | "schedule" | "now" | "delete">(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const published = post.status === "published";
  const limit = PLATFORMS[platform].limit;
  const over = caption.length - limit;

  // 6 weeks of dates around the visible week (+ the post's own date if outside)
  const startDate = addDays(fromKey(weekStart), -7);
  const dateOptions = Array.from({ length: 42 }, (_, i) => keyOf(addDays(startDate, i)));
  if (!dateOptions.includes(date)) dateOptions.push(date);
  dateOptions.sort();

  const captionError = !caption.trim() ? "Write a caption" : over > 0 ? `${PLATFORMS[platform].label} allows ${limit.toLocaleString("en-IN")} characters — remove ${over}` : null;
  const timeError = isPast(date, time) ? `Pick a time after ${fmtDay(NOW_KEY)}, ${fmtTime(NOW_MIN)}` : null;
  const draftError = !caption.trim() && !media ? "Add a caption or an image to save a draft" : over > 0 ? captionError : null;

  const errors =
    tried === "draft"
      ? { caption: draftError, time: null }
      : tried === "now"
        ? { caption: captionError, time: null }
        : tried === "schedule"
          ? { caption: captionError, time: timeError }
          : { caption: null, time: null };

  const close = () => {
    if (media && media !== post.media && media.startsWith("blob:")) URL.revokeObjectURL(media);
    onClose();
  };

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setMediaError("Choose an image file (JPG, PNG or WebP)");
    if (file.size > MAX_MB * 1024 * 1024) return setMediaError(`Images must be under ${MAX_MB} MB`);
    if (media && media !== post.media && media.startsWith("blob:")) URL.revokeObjectURL(media);
    setMediaError(null);
    setMedia(URL.createObjectURL(file));
    setMediaName(file.name);
  };

  const removeMedia = () => {
    if (media && media !== post.media && media.startsWith("blob:")) URL.revokeObjectURL(media);
    setMedia(null);
    setMediaName(null);
  };

  const build = (status: Status): Post => ({ ...post, platform, caption: caption.trim(), date, time, status, media, mediaName });

  const submit = (kind: "draft" | "schedule" | "now") => {
    setTried(kind);
    const bad = kind === "draft" ? draftError : kind === "now" ? captionError : captionError || timeError;
    if (bad || mediaError) return;
    setBusy(kind);
    setTimeout(() => {
      if (kind === "now") onPostNow(build("published"));
      else onSave(build(kind === "draft" ? "draft" : "scheduled"));
    }, 600);
  };

  if (confirmDelete)
    return (
      <Modal open onClose={() => setConfirmDelete(false)} className="max-w-[420px]">
        <div className="p-6">
          <span className="grid size-10 place-items-center rounded-full bg-danger-soft text-danger">
            <AlertTriangle className="size-5" />
          </span>
          <h2 className="mt-4 text-[18px] font-semibold text-ink">Delete this post?</h2>
          <p className="mt-1.5 text-[13px] leading-5 text-muted">
            {post.status === "published"
              ? `It's removed from your planner. The live ${PLATFORMS[post.platform].label} post stays up.`
              : `“${post.caption.slice(0, 60) || "Untitled draft"}${post.caption.length > 60 ? "…" : ""}” won't be published. This can't be undone.`}
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Keep post
            </Button>
            <Button
              variant="danger"
              loading={busy === "delete"}
              onClick={() => {
                setBusy("delete");
                setTimeout(() => onDelete(post), 500);
              }}
            >
              Delete post
            </Button>
          </div>
        </div>
      </Modal>
    );

  const isDraftish = mode === "new" || post.status === "draft";

  return (
    <Modal open onClose={close} className="max-w-[560px]">
      <form
        className="p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!published) submit("schedule");
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-ink">{mode === "new" ? "New post" : published ? "Published post" : "Edit post"}</h2>
            <p className="mt-1 text-[13px] text-muted">
              {mode === "new"
                ? "Write it once, pick a time, and we'll publish it for you."
                : published
                  ? `Went live ${fmtDay(post.date)} at ${fmtTime(post.time)}.`
                  : `${STATUS[post.status].label} for ${fmtDay(post.date)} · ${fmtTime(post.time)}`}
            </p>
          </div>
          <CloseButton onClick={close} className="-mr-1" />
        </div>

        {/* platform */}
        <p className="mt-5 text-[13px] font-medium text-ink-2">Platform</p>
        <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Platform">
          {PLATFORM_IDS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={platform === p}
              disabled={published}
              onClick={() => setPlatform(p)}
              className={cn(
                "flex h-10 items-center justify-center gap-2 rounded-[10px] border text-[13px] font-medium transition-colors cursor-pointer disabled:cursor-not-allowed",
                platform === p ? "border-ink bg-white text-ink ring-1 ring-ink" : "border-line text-ink-2 hover:bg-soft disabled:hover:bg-transparent",
                published && platform !== p && "opacity-50",
              )}
            >
              <PlatformMark platform={p} size={16} /> {PLATFORMS[p].label}
            </button>
          ))}
        </div>

        {/* caption */}
        <div className="mt-5 flex items-baseline justify-between">
          <label htmlFor="post-caption" className="text-[13px] font-medium text-ink-2">
            {platform === "youtube" ? "Title & description" : "Caption"}
          </label>
          <span
            className={cn(
              "text-[12px] tabular-nums",
              over > 0 ? "font-medium text-danger" : caption.length > limit * 0.9 ? "text-warn" : "text-subtle",
            )}
          >
            {caption.length.toLocaleString("en-IN")} / {limit.toLocaleString("en-IN")}
          </span>
        </div>
        <textarea
          id="post-caption"
          value={caption}
          disabled={published}
          autoFocus={mode === "new"}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={platform === "x" ? "What's happening?" : "Write a caption… #food #mumbai"}
          aria-invalid={!!errors.caption}
          className={cn(
            "mt-2 h-[112px] w-full resize-none rounded-[10px] border px-3.5 py-3 text-[14px] leading-5 outline-none placeholder:text-subtle disabled:bg-panel disabled:text-muted",
            errors.caption || over > 0 ? "border-danger focus:border-danger" : "border-line focus:border-ink",
          )}
        />
        {errors.caption && <p className="mt-1 text-[12px] text-danger">{errors.caption}</p>}

        {/* date + time */}
        <div className="mt-4 grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-3">
          <div>
            <p className="text-[13px] font-medium text-ink-2">Date</p>
            <div className="mt-2">
              <SelectBox label="Date" value={date} onChange={setDate} disabled={published}>
                {dateOptions.map((k) => (
                  <option key={k} value={k}>
                    {fmtDay(k)}
                    {k === NOW_KEY ? " (today)" : ""}
                  </option>
                ))}
              </SelectBox>
            </div>
          </div>
          <div>
            <p className="text-[13px] font-medium text-ink-2">Time</p>
            <div className="mt-2">
              <SelectBox label="Time" value={String(time)} onChange={(v) => setTime(Number(v))} disabled={published}>
                {(TIME_OPTIONS.includes(time) ? TIME_OPTIONS : [...TIME_OPTIONS, time].sort((a, b) => a - b)).map((m) => (
                  <option key={m} value={m}>
                    {fmtTime(m)}
                  </option>
                ))}
              </SelectBox>
            </div>
          </div>
        </div>
        {errors.time ? (
          <p className="mt-1.5 text-[12px] text-danger">{errors.time}</p>
        ) : (
          !published &&
          fromKey(date).getDay() === 4 &&
          time >= BEST.from &&
          time < BEST.to && (
            <p className="mt-1.5 flex items-center gap-1 text-[12px] text-brand">
              <Sparkles className="size-3" /> Peak time — your audience is most active now.
            </p>
          )
        )}

        {/* media */}
        <p className="mt-5 text-[13px] font-medium text-ink-2">
          Media <span className="font-normal text-subtle">(optional)</span>
        </p>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickFile} />
        {media ? (
          <div className="mt-2 flex items-center gap-3 rounded-[10px] border border-line p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media} alt="Selected media" className="size-14 shrink-0 rounded-[8px] object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink">{mediaName || "Image"}</p>
              <p className="text-[12px] text-muted">Attached image</p>
            </div>
            {!published && (
              <>
                <Button type="button" variant="ghost" size="sm" onClick={() => fileRef.current?.click()}>
                  Replace
                </Button>
                <Tooltip label="Remove image">
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={removeMedia}
                    className="grid size-8 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink cursor-pointer"
                  >
                    <XIcon className="size-4" />
                  </button>
                </Tooltip>
              </>
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={published}
            onClick={() => fileRef.current?.click()}
            className="mt-2 flex h-[64px] w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#d4d4d8] text-[13px] text-muted transition-colors hover:border-[#a1a1aa] hover:bg-panel hover:text-ink cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ImagePlus className="size-4" /> Add an image <span className="text-subtle">· JPG, PNG or WebP up to {MAX_MB} MB</span>
          </button>
        )}
        {mediaError && <p className="mt-1.5 text-[12px] text-danger">{mediaError}</p>}

        {/* footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {mode === "edit" && (
              <Button type="button" variant="danger-outline" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="size-4" /> Delete
              </Button>
            )}
            {mode === "edit" && !published && (
              <Button type="button" variant="secondary" loading={busy === "now"} onClick={() => submit("now")}>
                {busy !== "now" && <Send className="size-4" />} Post now
              </Button>
            )}
          </div>
          <div className="ml-auto flex gap-2">
            {published ? (
              <Button type="button" variant="secondary" onClick={close}>
                Close
              </Button>
            ) : isDraftish ? (
              <>
                <Button type="button" variant="secondary" loading={busy === "draft"} onClick={() => submit("draft")}>
                  Save as draft
                </Button>
                <Button type="submit" variant="brand" loading={busy === "schedule"}>
                  Schedule post
                </Button>
              </>
            ) : (
              <>
                <Button type="button" variant="secondary" onClick={close}>
                  Cancel
                </Button>
                <Button type="submit" loading={busy === "schedule"}>
                  Save changes
                </Button>
              </>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
