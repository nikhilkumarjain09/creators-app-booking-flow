"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  Clock,
  Copy,
  Gift,
  Handshake,
  IndianRupee,
  Mail,
  PlayCircle,
  RotateCcw,
  Rocket,
  Send,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { Button, CloseButton, Modal, cn, useToast } from "@/components/ui";
import { useAppState } from "@/lib/store";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Category = "start" | "pricing" | "brands" | "growth";

const CATEGORIES: { id: Category; label: string }[] = [
  { id: "start", label: "Getting started" },
  { id: "pricing", label: "Pricing your calls" },
  { id: "brands", label: "Brand deals" },
  { id: "growth", label: "Growing your audience" },
];

type Lesson = { id: string; title: string; minutes: number; summary: string };
type Course = {
  id: string;
  category: Category;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
  lessons: Lesson[];
};

const COURSES: Course[] = [
  {
    id: "launch",
    category: "start",
    title: "Launch your page in a weekend",
    description: "Set up your profile, first offering and bio link so fans can book you by Monday.",
    icon: Rocket,
    tint: "bg-[linear-gradient(135deg,#ece8ff_0%,#d9d1ff_100%)] text-brand",
    lessons: [
      { id: "launch-1", title: "Pick a username fans remember", minutes: 4, summary: "Short, matches your handle elsewhere, no numbers unless they're part of your brand." },
      { id: "launch-2", title: "Write a bio that sells the call", minutes: 6, summary: "Lead with the outcome a fan gets from 30 minutes with you, not your résumé." },
      { id: "launch-3", title: "Your first offering", minutes: 7, summary: "Start with one call type and one price. You can add more once requests come in." },
      { id: "launch-4", title: "Put the link everywhere", minutes: 5, summary: "Bio link, pinned post, story highlight and the last line of every caption." },
    ],
  },
  {
    id: "availability",
    category: "start",
    title: "Availability that protects your time",
    description: "Open hours, buffers and approval rules that keep calls from taking over your week.",
    icon: Clock,
    tint: "bg-[linear-gradient(135deg,#e6f6ff_0%,#cdeafe_100%)] text-[#0b74b8]",
    lessons: [
      { id: "avail-1", title: "Batch your calls", minutes: 5, summary: "Two or three fixed windows a week beat scattered slots every day." },
      { id: "avail-2", title: "Buffers and notice periods", minutes: 4, summary: "Add 10-minute buffers and require 24h notice to avoid back-to-back burnout." },
      { id: "avail-3", title: "When to decline", minutes: 6, summary: "Decline kindly and share your booking link so the fan can pick another time." },
    ],
  },
  {
    id: "pricing",
    category: "pricing",
    title: "Price your 1:1 calls with confidence",
    description: "Find a starting price, test it, and raise it without losing your regulars.",
    icon: IndianRupee,
    tint: "bg-[linear-gradient(135deg,#e9f8ef_0%,#c9efd8_100%)] text-success",
    lessons: [
      { id: "price-1", title: "The follower-count myth", minutes: 5, summary: "Price on the value of your expertise, not audience size. Niche beats reach." },
      { id: "price-2", title: "Anchor with two call lengths", minutes: 6, summary: "A 15-minute voice call next to a 30-minute video call makes both feel fair." },
      { id: "price-3", title: "Raising prices gracefully", minutes: 5, summary: "When you're booked out 2 weeks ahead, raise 20% and give regulars a heads-up." },
      { id: "price-4", title: "Bundles and memberships", minutes: 8, summary: "Turn repeat bookers into members with a monthly tier that includes one call." },
      { id: "price-5", title: "Handling discount requests", minutes: 4, summary: "Offer a shorter call instead of a lower rate to protect your pricing." },
    ],
  },
  {
    id: "brands",
    category: "brands",
    title: "Land your first brand deal",
    description: "Build a media kit, answer brand inquiries and negotiate a rate you're happy with.",
    icon: Handshake,
    tint: "bg-[linear-gradient(135deg,#fff4e8_0%,#ffe1c2_100%)] text-warn",
    lessons: [
      { id: "brand-1", title: "A one-page media kit", minutes: 7, summary: "Audience, engagement, three best posts and starting rates. That's all brands need." },
      { id: "brand-2", title: "Let the AI agent qualify leads", minutes: 5, summary: "Your agent collects budget, timeline and deliverables before you take the call." },
      { id: "brand-3", title: "Negotiating usage rights", minutes: 8, summary: "Paid usage and exclusivity are separate line items. Price them that way." },
      { id: "brand-4", title: "Contracts and invoicing", minutes: 6, summary: "Get 50% upfront, put deadlines in writing and invoice the day you deliver." },
    ],
  },
  {
    id: "growth",
    category: "growth",
    title: "Grow an audience that books",
    description: "Content that turns followers into paying fans, without posting more.",
    icon: TrendingUp,
    tint: "bg-[linear-gradient(135deg,#ffeef4_0%,#ffd3e2_100%)] text-[#c2185b]",
    lessons: [
      { id: "grow-1", title: "The 3-post booking loop", minutes: 6, summary: "Teach something, show a result from a call, then invite people to book." },
      { id: "grow-2", title: "Lives that sell calls", minutes: 7, summary: "Answer one question live, then offer the deeper version as a 1:1." },
      { id: "grow-3", title: "Collabs with other creators", minutes: 5, summary: "Swap audiences with creators in adjacent niches, not direct competitors." },
    ],
  },
];

const LESSON_COUNT = COURSES.reduce((n, c) => n + c.lessons.length, 0);
const courseMinutes = (c: Course) => c.lessons.reduce((n, l) => n + l.minutes, 0);

const REFERRAL_REWARD = 500;
const JOINED_REFERRALS = 3;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ------------------------------------------------------------------ */
/* Persisted progress (localStorage, read via useSyncExternalStore)    */
/* ------------------------------------------------------------------ */

type LearnState = { done: string[]; invites: string[] };

const KEY = "creators-app-learn-v1";
const DEFAULT_LEARN: LearnState = { done: ["launch-1", "launch-2", "price-1"], invites: ["rohan@studiorohan.in"] };

let learn: LearnState = DEFAULT_LEARN;
let learnLoaded = false;
const learnListeners = new Set<() => void>();

function readLearn(): LearnState {
  if (!learnLoaded && typeof window !== "undefined") {
    learnLoaded = true;
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) learn = { ...DEFAULT_LEARN, ...JSON.parse(raw) };
    } catch {
      /* ignore */
    }
  }
  return learn;
}

function writeLearn(update: (s: LearnState) => LearnState) {
  learn = update(readLearn());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(learn));
  } catch {
    /* ignore */
  }
  learnListeners.forEach((l) => l());
}

function subscribeLearn(cb: () => void) {
  learnListeners.add(cb);
  return () => learnListeners.delete(cb);
}

function useLearn() {
  return useSyncExternalStore(subscribeLearn, readLearn, () => DEFAULT_LEARN);
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function LearnPage() {
  const state = useLearn();
  const done = new Set(state.done);
  const [filter, setFilter] = useState<Category | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const openCourse = COURSES.find((c) => c.id === openId) ?? null;

  const completed = COURSES.reduce((n, c) => n + c.lessons.filter((l) => done.has(l.id)).length, 0);
  const visible = filter === "all" ? COURSES : COURSES.filter((c) => c.category === filter);

  return (
    <div className="px-8 pb-12 pt-9">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">Learn &amp; Earn</h1>
          <p className="mt-1 text-[13px] text-muted">Short, practical courses for growing your creator business, plus rewards for bringing friends.</p>
        </div>
        <div className="flex shrink-0 items-center gap-3 rounded-[12px] border border-line px-4 py-2.5">
          <ProgressRing value={completed / LESSON_COUNT} />
          <div>
            <p className="text-[13px] font-semibold text-ink">
              {completed} of {LESSON_COUNT} lessons
            </p>
            <p className="text-[12px] text-muted">completed across all courses</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {openCourse ? (
            <CourseView key={openCourse.id} course={openCourse} done={done} onBack={() => setOpenId(null)} />
          ) : (
            <>
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Course category">
                {[{ id: "all" as const, label: "All courses" }, ...CATEGORIES].map((c) => {
                  const count = c.id === "all" ? COURSES.length : COURSES.filter((x) => x.category === c.id).length;
                  return (
                    <button
                      key={c.id}
                      role="tab"
                      aria-selected={filter === c.id}
                      onClick={() => setFilter(c.id)}
                      className={cn(
                        "flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors cursor-pointer",
                        filter === c.id ? "border-ink bg-ink text-white" : "border-line text-ink-2 hover:bg-soft",
                      )}
                    >
                      {c.label}
                      <span className={cn("text-[11px]", filter === c.id ? "text-white/60" : "text-subtle")}>{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 min-[1100px]:grid-cols-2">
                {visible.map((c) => (
                  <CourseCard key={c.id} course={c} done={done} onOpen={() => setOpenId(c.id)} />
                ))}
              </div>
            </>
          )}
        </div>

        <ReferCard invites={state.invites} />
      </div>
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 36 36" className="size-9 -rotate-90" aria-hidden>
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--color-soft)" strokeWidth="4" />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke="var(--color-brand)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
        className="transition-[stroke-dashoffset] duration-500"
      />
    </svg>
  );
}

function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div
      className={cn("h-1.5 overflow-hidden rounded-full bg-soft", className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", value === 1 ? "bg-success" : "bg-brand")}
        style={{ width: `${value * 100}%` }}
      />
    </div>
  );
}

function courseProgress(course: Course, done: Set<string>) {
  const n = course.lessons.filter((l) => done.has(l.id)).length;
  return { n, total: course.lessons.length, value: n / course.lessons.length };
}

function CourseCard({ course, done, onOpen }: { course: Course; done: Set<string>; onOpen: () => void }) {
  const p = courseProgress(course, done);
  const cat = CATEGORIES.find((c) => c.id === course.category)!;
  return (
    <button
      onClick={onOpen}
      className="group flex flex-col rounded-[14px] border border-line p-2.5 text-left transition-[border-color,box-shadow] hover:border-[#d4d4d8] hover:shadow-[0_12px_30px_-18px_rgba(0,0,0,0.25)] cursor-pointer"
    >
      <div className={cn("flex h-[96px] items-start justify-between rounded-[10px] p-4", course.tint)}>
        <course.icon className="size-7" />
        {p.value === 1 ? (
          <span className="flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-success">
            <Check className="size-3" strokeWidth={3} /> Completed
          </span>
        ) : p.n > 0 ? (
          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-ink-2">In progress</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">{cat.label}</p>
        <h3 className="mt-1 text-[15px] font-semibold text-ink group-hover:text-brand">{course.title}</h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-[19px] text-muted">{course.description}</p>
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <BookOpen className="size-3.5" /> {p.total} lessons
              </span>
              <span className="flex items-center gap-1">
                <Clock className="size-3.5" /> {courseMinutes(course)} min
              </span>
            </span>
            <span className="font-medium text-ink-2">{p.n === 0 ? "Not started" : `${Math.round(p.value * 100)}%`}</span>
          </div>
          <ProgressBar value={p.value} className="mt-2" />
        </div>
      </div>
    </button>
  );
}

function CourseView({ course, done, onBack }: { course: Course; done: Set<string>; onBack: () => void }) {
  const toast = useToast();
  const p = courseProgress(course, done);
  const next = course.lessons.find((l) => !done.has(l.id)) ?? null;
  const [active, setActive] = useState<string | null>(null);
  const rows = useRef<Record<string, HTMLLIElement | null>>({});

  const complete = (l: Lesson) => {
    if (done.has(l.id)) return;
    writeLearn((s) => ({ ...s, done: [...s.done, l.id] }));
    const remaining = course.lessons.filter((x) => !done.has(x.id) && x.id !== l.id).length;
    toast(remaining === 0 ? `Course complete · ${course.title}` : `Lesson complete · ${remaining} to go`);
  };

  const focus = (id: string) => {
    setActive(id);
    rows.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const reset = () => {
    const ids = new Set(course.lessons.map((l) => l.id));
    writeLearn((s) => ({ ...s, done: s.done.filter((d) => !ids.has(d)) }));
    setActive(null);
    toast("Progress reset", "dark");
  };

  return (
    <div className="rounded-[14px] border border-line animate-fade-in">
      <div className="border-b border-line p-5">
        <button
          onClick={onBack}
          className="-ml-1 flex items-center gap-1.5 rounded-md px-1 py-0.5 text-[13px] font-medium text-muted transition-colors hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="size-3.5" /> All courses
        </button>
        <div className="mt-4 flex items-start gap-4">
          <span className={cn("grid size-14 shrink-0 place-items-center rounded-[12px]", course.tint)}>
            <course.icon className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[18px] font-semibold text-ink">{course.title}</h2>
            <p className="mt-1 text-[13px] text-muted">{course.description}</p>
            <div className="mt-4 flex items-center gap-4">
              <ProgressBar value={p.value} className="max-w-[260px] flex-1" />
              <span className="text-[12px] text-muted">
                {p.n} of {p.total} lessons · {courseMinutes(course)} min
              </span>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            {p.n > 0 && (
              <Button variant="ghost" size="sm" onClick={reset}>
                <RotateCcw className="size-3.5" /> Reset
              </Button>
            )}
            {next ? (
              <Button variant="brand" size="sm" onClick={() => focus(next.id)}>
                <PlayCircle className="size-3.5" /> {p.n === 0 ? "Start course" : "Continue"}
              </Button>
            ) : (
              <span className="flex h-8 items-center gap-1.5 rounded-lg bg-success-soft px-3 text-[13px] font-medium text-success">
                <Check className="size-3.5" strokeWidth={2.5} /> Completed
              </span>
            )}
          </div>
        </div>
      </div>

      <ol className="p-2">
        {course.lessons.map((l, i) => {
          const isDone = done.has(l.id);
          const isActive = active === l.id;
          const isNext = next?.id === l.id;
          return (
            <li
              key={l.id}
              ref={(el) => {
                rows.current[l.id] = el;
              }}
              className={cn("rounded-[10px] transition-colors", isActive && "bg-panel ring-1 ring-line")}
            >
              <button
                onClick={() => {
                  setActive(l.id);
                  complete(l);
                }}
                className="flex w-full items-center gap-3 rounded-[10px] px-3 py-3 text-left hover:bg-panel cursor-pointer"
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold transition-colors",
                    isDone ? "border-success bg-success text-white" : "border-[#d4d4d8] text-muted",
                  )}
                  aria-label={isDone ? "Completed" : "Not completed"}
                >
                  {isDone ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-[14px] font-medium", isDone ? "text-muted" : "text-ink")}>{l.title}</span>
                </span>
                {isNext && !isActive && (
                  <span className="rounded-full bg-[#f1eeff] px-2 py-0.5 text-[11px] font-medium text-brand">Up next</span>
                )}
                <span className="flex items-center gap-1 text-[12px] text-muted">
                  <Clock className="size-3" /> {l.minutes} min
                </span>
              </button>
              {isActive && (
                <div className="flex items-end justify-between gap-4 px-12 pb-4 animate-fade-in">
                  <p className="text-[13px] leading-[20px] text-ink-2">
                    <span className="font-medium text-ink">Key takeaway: </span>
                    {l.summary}
                  </p>
                  {!isDone ? (
                    <Button size="sm" className="shrink-0" onClick={() => complete(l)}>
                      <Check className="size-3.5" /> Mark complete
                    </Button>
                  ) : next ? (
                    <Button variant="secondary" size="sm" className="shrink-0" onClick={() => focus(next.id)}>
                      Next lesson
                    </Button>
                  ) : null}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Refer & earn                                                        */
/* ------------------------------------------------------------------ */

function ReferCard({ invites }: { invites: string[] }) {
  const toast = useToast();
  const username = useAppState((s) => s.profile.username);
  const [copied, setCopied] = useState(false);
  const [inviting, setInviting] = useState(false);
  const link = `creators.app/r/${username}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
      toast("Referral link copied");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("Couldn't access the clipboard — select the link to copy it", "dark");
    }
  };

  return (
    <aside className="space-y-4">
      <div className="rounded-[14px] border border-line p-5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-[10px] bg-[#f1eeff] text-brand">
            <Gift className="size-[18px]" />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold text-ink">Refer &amp; earn</h2>
            <p className="text-[12px] text-muted">₹{REFERRAL_REWARD} for every creator who makes a first sale</p>
          </div>
        </div>

        <p className="mt-5 text-[12px] font-medium text-ink-2">Your referral link</p>
        <div className="mt-1.5 flex items-center gap-1.5 rounded-[10px] border border-line bg-panel p-1 pl-3">
          <span className="min-w-0 flex-1 select-all truncate text-[13px] text-ink">{link}</span>
          <Button variant="secondary" size="sm" onClick={copy} aria-label="Copy referral link">
            {copied ? <Check className="size-3.5 text-success" strokeWidth={2.5} /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-[10px] bg-soft px-3 py-2.5">
            <p className="text-[12px] text-muted">Earned so far</p>
            <p className="mt-0.5 text-[18px] font-semibold text-ink">₹{(JOINED_REFERRALS * REFERRAL_REWARD).toLocaleString("en-IN")}</p>
          </div>
          <div className="rounded-[10px] bg-soft px-3 py-2.5">
            <p className="text-[12px] text-muted">Creators joined</p>
            <p className="mt-0.5 text-[18px] font-semibold text-ink">{JOINED_REFERRALS}</p>
          </div>
        </div>

        <Button variant="primary" className="mt-4 w-full" onClick={() => setInviting(true)}>
          <Mail className="size-4" /> Invite by email
        </Button>
      </div>

      <div className="rounded-[14px] border border-line p-5">
        <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
          Pending invites
          <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-soft px-1 text-[10px] font-semibold text-ink-2">
            {invites.length}
          </span>
        </p>
        {invites.length === 0 ? (
          <p className="mt-3 text-[13px] text-muted">No pending invites yet. Invite a creator friend to get started.</p>
        ) : (
          <ul className="mt-3 space-y-1">
            {[...invites].reverse().map((e) => (
              <li key={e} className="flex items-center gap-2.5 py-1.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-soft text-[11px] font-medium uppercase text-ink-2">
                  {e[0]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-ink">{e}</span>
                  <span className="text-[11px] text-warn">Pending · hasn&apos;t joined yet</span>
                </span>
                <button
                  onClick={() => toast(`Reminder sent to ${e}`)}
                  className="rounded-md px-2 py-1 text-[12px] font-medium text-muted transition-colors hover:bg-soft hover:text-ink cursor-pointer"
                >
                  Resend
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {inviting && <InviteModal invites={invites} onClose={() => setInviting(false)} />}
    </aside>
  );
}

function InviteModal({ invites, onClose }: { invites: string[]; onClose: () => void }) {
  const toast = useToast();
  const ownEmail = useAppState((s) => s.profile.email);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (v: string) => {
    const e = v.trim().toLowerCase();
    if (!e) return "Enter an email address";
    if (!EMAIL_RE.test(e)) return "That email doesn't look right";
    if (e === ownEmail.toLowerCase()) return "You can't invite yourself";
    if (invites.includes(e)) return "You've already invited this person";
    return null;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const err = validate(email);
    setError(err);
    if (err) return;
    const e = email.trim().toLowerCase();
    setLoading(true);
    setTimeout(() => {
      writeLearn((s) => ({ ...s, invites: [...s.invites, e] }));
      toast(`Invite sent to ${e}`);
      onClose();
    }, 600);
  };

  return (
    <Modal open onClose={onClose} className="max-w-[440px]">
      <form onSubmit={submit} noValidate className="p-6">
        <div className="flex items-start justify-between">
          <span className="grid size-10 place-items-center rounded-xl bg-[#f1eeff] text-brand">
            <UserPlus className="size-5" />
          </span>
          <CloseButton onClick={onClose} className="-mr-1" />
        </div>
        <h2 className="mt-4 text-[18px] font-semibold text-ink">Invite a creator</h2>
        <p className="mt-1 text-[13px] text-muted">
          We&apos;ll send them your referral link. You earn ₹{REFERRAL_REWARD} when they make their first sale.
        </p>
        <label className="mt-5 block">
          <span className="text-[13px] font-medium text-ink-2">Email address</span>
          <input
            autoFocus
            type="email"
            value={email}
            placeholder="friend@example.com"
            aria-invalid={!!error || undefined}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            className={cn(
              "mt-1.5 h-10 w-full rounded-[10px] border bg-white px-3.5 text-[14px] text-ink outline-none transition-[border,box-shadow] placeholder:text-subtle",
              error
                ? "border-danger focus:shadow-[0_0_0_3px_rgba(229,72,77,0.15)]"
                : "border-line focus:border-ink focus:shadow-[0_0_0_3px_rgba(15,15,16,0.06)]",
            )}
          />
        </label>
        {error && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-danger">
            <AlertTriangle className="size-3.5 shrink-0 text-danger" strokeWidth={1.75} /> {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {!loading && <Send className="size-3.5" />} Send invite
          </Button>
        </div>
      </form>
    </Modal>
  );
}
