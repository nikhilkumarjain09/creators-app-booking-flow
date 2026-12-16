"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, CheckCheck, Inbox, MailOpen, MessageSquare, Search, SearchX, SendHorizontal, Sparkles, X } from "lucide-react";
import { Avatar, Button, Tooltip, cn, useToast } from "@/components/ui";

/* ------------------------------------------------------------------ */
/* Sample data (fixed timestamps — nothing time-based runs in render)  */
/* ------------------------------------------------------------------ */

type Kind = "fan" | "brand";
type Msg = { id: string; from: "me" | "them"; text: string; time: string; day: string };
type Conversation = {
  id: string;
  name: string;
  handle: string;
  kind: Kind;
  context: string;
  verified?: boolean;
  unread: number;
  lastTime: string;
  messages: Msg[];
};

const m = (id: string, from: Msg["from"], text: string, time: string, day = "Today"): Msg => ({ id, from, text, time, day });

const INITIAL: Conversation[] = [
  {
    id: "priya",
    name: "Priya Sharma",
    handle: "@priya.sharma",
    kind: "fan",
    context: "Booked a 15 min video call · Oct 12",
    unread: 2,
    lastTime: "2:14 PM",
    messages: [
      m("p1", "them", "Hi! I just booked a call for Monday 😊", "Yesterday", "Yesterday"),
      m("p2", "me", "Yay, see you then Priya! Anything specific you want to cover?", "Yesterday", "Yesterday"),
      m("p3", "them", "Yes! I want to start a skincare page and I'm so confused about where to begin.", "2:12 PM"),
      m("p4", "them", "Also is it okay if my sister joins the call for 2 minutes? She's a huge fan 🙈", "2:14 PM"),
    ],
  },
  {
    id: "zomato",
    name: "Zomato",
    handle: "@zomato · Food delivery",
    kind: "brand",
    context: "Diwali campaign · ₹1.5L – ₹2L",
    verified: true,
    unread: 1,
    lastTime: "1:40 PM",
    messages: [
      m("z1", "them", "Hi! This is Neha from the Zomato influencer team.", "11:02 AM"),
      m("z2", "them", "We loved your recent food-vlog Reels. We're planning a Diwali campaign — 2 Reels + 1 Story, first post by Oct 25.", "11:03 AM"),
      m("z3", "me", "Hi Neha, thanks for reaching out! Sounds fun. Could you share the brief and the usage-rights window?", "12:30 PM"),
      m("z4", "them", "Of course — brief attached in email. Usage rights are 3 months, paid ads included. Does ₹1.8L work for you?", "1:40 PM"),
    ],
  },
  {
    id: "kabir",
    name: "Kabir Singh",
    handle: "@kabir.makes",
    kind: "fan",
    context: "Video call today · 4:00 PM",
    unread: 0,
    lastTime: "12:05 PM",
    messages: [
      m("k1", "them", "Looking forward to our call today!", "11:58 AM"),
      m("k2", "them", "I'll have my portfolio ready to screen-share.", "11:59 AM"),
      m("k3", "me", "Perfect, see you at 4!", "12:05 PM"),
    ],
  },
  {
    id: "lenskart",
    name: "Lenskart",
    handle: "@lenskart · Eyewear",
    kind: "brand",
    context: "Ambassador intro · ₹80K – ₹1L / month",
    verified: true,
    unread: 3,
    lastTime: "Yesterday",
    messages: [
      m("l1", "them", "Hey! We're looking for long-term ambassadors for our new Air range.", "Yesterday", "Yesterday"),
      m("l2", "them", "It's 1 Reel a month for 6 months. We'd ship the product kit before filming.", "Yesterday", "Yesterday"),
      m("l3", "them", "Would you be open to a 15 min intro call this week?", "Yesterday", "Yesterday"),
    ],
  },
  {
    id: "rohan",
    name: "Rohan Mehta",
    handle: "@rohanmehta",
    kind: "fan",
    context: "Follower since 2023",
    unread: 0,
    lastTime: "Yesterday",
    messages: [
      m("r1", "them", "Your editing tutorial changed my life honestly. What app do you use for captions?", "Yesterday", "Yesterday"),
      m("r2", "me", "Haha thank you Rohan! I use CapCut for captions and Lightroom for the colour grade.", "Yesterday", "Yesterday"),
      m("r3", "them", "Legend. Thank you!! 🙏", "Yesterday", "Yesterday"),
    ],
  },
  {
    id: "nykaa",
    name: "Nykaa",
    handle: "@nykaa · Beauty",
    kind: "brand",
    context: "Barter collab · Product exchange",
    verified: true,
    unread: 0,
    lastTime: "Mon",
    messages: [
      m("n1", "them", "Hi! We'd love to send you our festive PR box. Would you be open to an unpaid story mention?", "Mon", "Monday"),
      m("n2", "me", "Thanks for thinking of me! I'm only taking paid collabs this month, but happy to talk in November.", "Mon", "Monday"),
    ],
  },
  {
    id: "ananya",
    name: "Ananya Iyer",
    handle: "@ananya.draws",
    kind: "fan",
    context: "Booked a 30 min voice call · Oct 14",
    unread: 1,
    lastTime: "Mon",
    messages: [m("a1", "them", "Hi! Could we move our call to 6 PM instead? Something came up at work 😅", "Mon", "Monday")],
  },
  {
    id: "arjun",
    name: "Arjun Kapoor",
    handle: "@arjun.k",
    kind: "fan",
    context: "Follower since 2024",
    unread: 0,
    lastTime: "Sun",
    messages: [
      m("j1", "them", "Bro when is the next Q&A live?", "Sun", "Sunday"),
      m("j2", "me", "This Saturday at 7 PM! 🔥", "Sun", "Sunday"),
    ],
  },
];

const AUTO_REPLIES: Record<Kind, string[]> = {
  fan: [
    "Omg thank you so much!! 🥹",
    "That makes total sense, thank you!",
    "Perfect, see you soon 🙌",
    "You're the best, honestly 💜",
  ],
  brand: [
    "Thanks! I'll check with the team and get back to you today.",
    "Sounds good — I'll send over the contract shortly.",
    "Great, noted. Let's lock this in on the call.",
  ],
};

const QUICK_REPLIES: Record<Kind, string[]> = {
  fan: ["Thank you so much! 💜", "Sure, that works!", "Let me check and get back to you"],
  brand: ["Thanks for reaching out!", "Could you share the brief?", "Let's set up a quick call"],
};

type Filter = "all" | "fans" | "brands" | "unread";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "fans", label: "Fans" },
  { id: "brands", label: "Brands" },
  { id: "unread", label: "Unread" },
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function MessagesPage() {
  // useSearchParams needs a Suspense boundary under cacheComponents; the fallback is the same inbox with nothing selected.
  return (
    <Suspense fallback={<MessagesView initialId={null} />}>
      <MessagesFromParams />
    </Suspense>
  );
}

function MessagesFromParams() {
  const c = useSearchParams().get("c");
  return <MessagesView initialId={c && INITIAL.some((x) => x.id === c) ? c : null} />;
}

function MessagesView({ initialId }: { initialId: string | null }) {
  const toast = useToast();
  const [convos, setConvos] = useState<Conversation[]>(() =>
    INITIAL.map((c) => (c.id === initialId ? { ...c, unread: 0 } : c)),
  );
  const [selectedId, setSelectedId] = useState<string | null>(initialId);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [typing, setTyping] = useState<Record<string, boolean>>({});
  const selectedRef = useRef(selectedId);
  const timers = useRef<number[]>([]);
  const replyCount = useRef(0);

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((id) => window.clearTimeout(id));
  }, []);

  const totalUnread = convos.reduce((s, c) => s + (c.unread > 0 ? 1 : 0), 0);
  const counts: Record<Filter, number> = {
    all: convos.length,
    fans: convos.filter((c) => c.kind === "fan").length,
    brands: convos.filter((c) => c.kind === "brand").length,
    unread: totalUnread,
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return convos.filter((c) => {
      if (filter === "fans" && c.kind !== "fan") return false;
      if (filter === "brands" && c.kind !== "brand") return false;
      if (filter === "unread" && c.unread === 0) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.messages.some((x) => x.text.toLowerCase().includes(q))
      );
    });
  }, [convos, filter, query]);

  const selected = convos.find((c) => c.id === selectedId) ?? null;

  const select = (id: string) => {
    setSelectedId(id);
    setConvos((cs) => cs.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
    window.history.replaceState(null, "", `?c=${id}`);
  };

  const markUnread = (id: string) => {
    setConvos((cs) => cs.map((c) => (c.id === id ? { ...c, unread: Math.max(1, c.unread) } : c)));
    setSelectedId(null);
    window.history.replaceState(null, "", window.location.pathname);
    toast("Marked as unread", "dark");
  };

  const send = (id: string, raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const convo = convos.find((c) => c.id === id);
    if (!convo) return;
    const now = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const sentAt = now();
    const seq = replyCount.current++;
    const mineId = `${id}-me-${seq}`;
    const replyId = `${id}-them-${seq}`;
    const pool = AUTO_REPLIES[convo.kind];
    const reply = pool[seq % pool.length];

    setConvos((cs) => {
      const target = cs.find((c) => c.id === id);
      if (!target) return cs;
      const updated = { ...target, lastTime: sentAt, messages: [...target.messages, m(mineId, "me", text, sentAt)] };
      return [updated, ...cs.filter((c) => c.id !== id)];
    });
    setDrafts((d) => ({ ...d, [id]: "" }));

    // simulated reply: typing indicator, then the message lands ~1.5s later
    timers.current.push(
      window.setTimeout(() => setTyping((t) => ({ ...t, [id]: true })), 400),
      window.setTimeout(() => {
        const at = now();
        const isOpen = selectedRef.current === id;
        setTyping((t) => ({ ...t, [id]: false }));
        setConvos((cs) => {
          const target = cs.find((c) => c.id === id);
          if (!target) return cs;
          const updated = {
            ...target,
            lastTime: at,
            unread: isOpen ? 0 : target.unread + 1,
            messages: [...target.messages, m(replyId, "them", reply, at)],
          };
          return [updated, ...cs.filter((c) => c.id !== id)];
        });
      }, 1900),
    );
  };

  return (
    <div className="px-8 pb-10 pt-9">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">Messages</h1>
          <p className="mt-1 text-[14px] text-muted">
            {totalUnread > 0
              ? `${totalUnread} unread conversation${totalUnread === 1 ? "" : "s"} from fans and brands.`
              : "You're all caught up with fans and brands."}
          </p>
        </div>
      </div>

      <div className="mt-6 grid h-[calc(100dvh-164px)] min-h-[540px] grid-cols-[280px_minmax(0,1fr)] overflow-hidden rounded-[14px] border border-line min-[1200px]:grid-cols-[320px_minmax(0,1fr)]">
        {/* ---------------- list ---------------- */}
        <aside className="flex min-h-0 flex-col border-r border-line bg-[#fcfcfc]">
          <div className="border-b border-line p-3">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 size-3.5 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setQuery("")}
                placeholder="Search messages"
                aria-label="Search messages"
                className="h-9 w-full rounded-[10px] border border-line bg-white pl-8 pr-8 text-[13px] text-ink outline-none transition-[border,box-shadow] placeholder:text-subtle focus:border-ink focus:shadow-[0_0_0_3px_rgba(15,15,16,0.06)]"
              />
              {query && (
                <button
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="absolute right-1.5 grid size-6 place-items-center rounded-md text-subtle hover:bg-soft hover:text-ink cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </label>
            <div className="mt-2.5 flex gap-1" role="tablist" aria-label="Filter conversations">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    "flex h-7 items-center gap-1 rounded-[7px] px-2.5 text-[12px] font-medium transition-colors cursor-pointer",
                    filter === f.id ? "bg-ink text-white" : "text-muted hover:bg-soft hover:text-ink",
                  )}
                >
                  {f.label}
                  {f.id === "unread" && counts.unread > 0 && (
                    <span
                      className={cn(
                        "grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-semibold",
                        filter === f.id ? "bg-white/20 text-white" : "bg-brand text-white",
                      )}
                    >
                      {counts.unread}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <ul className="min-h-0 flex-1 overflow-y-auto p-1.5" aria-label="Conversations">
            {visible.length === 0 && (
              <li className="flex flex-col items-center px-6 pt-14 text-center">
                <span className="grid size-10 place-items-center rounded-full bg-soft text-muted">
                  {query ? <SearchX className="size-[18px]" /> : <Inbox className="size-[18px]" />}
                </span>
                <p className="mt-3 text-[13px] font-medium text-ink">
                  {query ? "No conversations found" : filter === "unread" ? "You're all caught up" : "Nothing here yet"}
                </p>
                <p className="mt-1 text-[12px] leading-[18px] text-muted">
                  {query ? (
                    <>Nothing matches &ldquo;{query.trim()}&rdquo;{filter !== "all" ? " in this filter" : ""}.</>
                  ) : filter === "unread" ? (
                    "No unread messages right now."
                  ) : (
                    "New conversations will show up here."
                  )}
                </p>
                {(query || filter !== "all") && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-4"
                    onClick={() => {
                      setQuery("");
                      setFilter("all");
                    }}
                  >
                    Show all conversations
                  </Button>
                )}
              </li>
            )}
            {visible.map((c) => (
              <li key={c.id}>
                <ConversationRow c={c} active={c.id === selectedId} typing={!!typing[c.id]} onClick={() => select(c.id)} />
              </li>
            ))}
          </ul>
        </aside>

        {/* ---------------- thread ---------------- */}
        {selected ? (
          <Thread
            key={selected.id}
            c={selected}
            typing={!!typing[selected.id]}
            draft={drafts[selected.id] ?? ""}
            onDraft={(v) => setDrafts((d) => ({ ...d, [selected.id]: v }))}
            onSend={(text) => send(selected.id, text)}
            onMarkUnread={() => markUnread(selected.id)}
          />
        ) : (
          <div className="grid place-items-center p-8 text-center">
            <div>
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-soft text-ink-2">
                <MessageSquare className="size-5" />
              </span>
              <p className="mt-4 text-[15px] font-semibold text-ink">Select a conversation</p>
              <p className="mx-auto mt-1 max-w-[280px] text-[13px] leading-5 text-muted">
                Pick a chat from the list to read and reply. Brand messages are marked with a badge.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function KindBadge({ kind }: { kind: Kind }) {
  return (
    <span
      className={cn(
        "rounded-[5px] px-1.5 py-px text-[10px] font-medium",
        kind === "brand" ? "bg-[#f1edff] text-brand" : "bg-soft text-muted",
      )}
    >
      {kind === "brand" ? "Brand" : "Fan"}
    </span>
  );
}

function ConversationRow({ c, active, typing, onClick }: { c: Conversation; active: boolean; typing: boolean; onClick: () => void }) {
  const last = c.messages[c.messages.length - 1];
  const unread = c.unread > 0;
  return (
    <button
      onClick={onClick}
      aria-current={active || undefined}
      className={cn(
        "flex w-full items-start gap-3 rounded-[10px] px-2.5 py-2.5 text-left transition-colors cursor-pointer",
        active ? "bg-white shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgba(0,0,0,0.04)]" : "hover:bg-soft",
      )}
    >
      <span className="relative">
        <Avatar name={c.name} size={36} dark={c.kind === "brand"} />
        {unread && <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-[#fcfcfc] bg-brand" aria-hidden />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className={cn("truncate text-[13px] text-ink", unread ? "font-semibold" : "font-medium")}>{c.name}</span>
          {c.verified && <BadgeCheck className="size-3.5 shrink-0 text-brand" aria-label="Verified brand" />}
          <span className={cn("ml-auto shrink-0 text-[11px]", unread ? "font-medium text-brand" : "text-subtle")}>{c.lastTime}</span>
        </span>
        <span className="mt-0.5 flex items-center gap-2">
          <span className={cn("min-w-0 flex-1 truncate text-[12px]", unread ? "text-ink-2" : "text-muted")}>
            {typing ? (
              <span className="text-brand">typing…</span>
            ) : (
              <>
                {last?.from === "me" && <span className="text-subtle">You: </span>}
                {last?.text}
              </>
            )}
          </span>
          {unread && (
            <span className="grid h-[18px] min-w-[18px] shrink-0 place-items-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">
              {c.unread}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */

function Thread({
  c,
  typing,
  draft,
  onDraft,
  onSend,
  onMarkUnread,
}: {
  c: Conversation;
  typing: boolean;
  draft: string;
  onDraft: (v: string) => void;
  onSend: (text: string) => void;
  onMarkUnread: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = draft.trim().length > 0;
  const lastMine = c.messages.reduce((idx, x, i) => (x.from === "me" ? i : idx), -1);

  // keep the newest message in view (jump on open, glide for new messages)
  const firstScroll = useRef(true);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: firstScroll.current ? "auto" : "smooth" });
    firstScroll.current = false;
  }, [c.messages.length, typing]);

  // auto-grow the composer up to ~5 lines
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }, [draft]);

  const submit = () => {
    if (!canSend) return;
    onSend(draft);
    inputRef.current?.focus();
  };

  return (
    <section className="flex min-h-0 min-w-0 flex-col" aria-label={`Conversation with ${c.name}`}>
      {/* header */}
      <header className="flex items-center gap-3 border-b border-line px-5 py-3">
        <Avatar name={c.name} size={36} dark={c.kind === "brand"} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[14px] font-semibold text-ink">
            <span className="truncate">{c.name}</span>
            {c.verified && <BadgeCheck className="size-3.5 shrink-0 text-brand" />}
            <KindBadge kind={c.kind} />
          </p>
          <p className="truncate text-[12px] text-muted">
            {c.handle} · {c.context}
          </p>
        </div>
        <Tooltip label="Mark as unread">
          <button
            aria-label="Mark as unread"
            onClick={onMarkUnread}
            className="grid size-8 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink cursor-pointer"
          >
            <MailOpen className="size-4" />
          </button>
        </Tooltip>
      </header>

      {/* messages */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        {c.kind === "brand" && (
          <div className="mx-auto mb-5 flex max-w-[460px] gap-2 rounded-[10px] bg-[#f7f5ff] px-3 py-2.5 text-[12px] leading-[18px] text-ink-2">
            <Sparkles className="mt-[2px] size-3.5 shrink-0 text-brand" />
            <p>
              <span className="font-medium text-ink">Brand deal · </span>
              {c.context}. Keep pricing and deliverables in writing here so they&apos;re easy to find later.
            </p>
          </div>
        )}
        <div className="space-y-1.5">
          {c.messages.map((msg, i) => {
            const prev = c.messages[i - 1];
            const next = c.messages[i + 1];
            const newDay = !prev || prev.day !== msg.day;
            const groupEnd = !next || next.from !== msg.from || next.day !== msg.day;
            const mine = msg.from === "me";
            return (
              <div key={msg.id}>
                {newDay && (
                  <div className={cn("flex items-center gap-3", i === 0 ? "mb-4" : "my-4")}>
                    <span className="h-px flex-1 bg-line" />
                    <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-subtle">{msg.day}</span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                )}
                <div className={cn("flex flex-col animate-fade-in", mine ? "items-end" : "items-start", groupEnd && "mb-3")}>
                  <p
                    className={cn(
                      "max-w-[min(72%,520px)] whitespace-pre-wrap break-words rounded-[16px] px-3.5 py-2 text-[14px] leading-5",
                      mine ? "bg-ink text-white" : "bg-soft text-ink",
                      groupEnd && (mine ? "rounded-br-[5px]" : "rounded-bl-[5px]"),
                    )}
                  >
                    {msg.text}
                  </p>
                  {groupEnd && (
                    <span className="mt-1 flex items-center gap-1 px-1 text-[11px] text-subtle">
                      {msg.time}
                      {mine && i === lastMine && (
                        <>
                          {" · "}
                          <CheckCheck className="size-3 text-brand" /> Seen
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {typing && (
            <div className="flex items-end gap-2 animate-fade-in" aria-live="polite">
              <span className="sr-only">{c.name} is typing</span>
              <span className="flex h-9 items-center gap-1 rounded-[16px] rounded-bl-[5px] bg-soft px-3.5">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />
                ))}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* composer */}
      <div className="border-t border-line px-5 pb-4 pt-3">
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {QUICK_REPLIES[c.kind].map((q) => (
            <button
              key={q}
              onClick={() => {
                onDraft(q);
                inputRef.current?.focus();
              }}
              className="h-7 rounded-full border border-line px-2.5 text-[12px] text-ink-2 transition-colors hover:bg-soft cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-2 rounded-[12px] border border-line bg-white py-1.5 pl-3.5 pr-1.5 transition-[border,box-shadow] focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgba(15,15,16,0.06)]">
          <textarea
            ref={inputRef}
            rows={1}
            value={draft}
            autoFocus
            onChange={(e) => onDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={`Message ${c.name.split(" ")[0]}…`}
            aria-label={`Message ${c.name}`}
            className="max-h-[120px] min-h-[24px] flex-1 resize-none self-center bg-transparent py-1 text-[14px] leading-5 text-ink outline-none placeholder:text-subtle"
          />
          <Button variant="brand" size="sm" disabled={!canSend} onClick={submit} aria-label="Send message" className="shrink-0">
            <SendHorizontal className="size-3.5" /> Send
          </Button>
        </div>
        <p className="mt-1.5 text-[11px] text-subtle">
          <kbd className="font-sans font-medium text-muted">Enter</kbd> to send · <kbd className="font-sans font-medium text-muted">Shift + Enter</kbd> for a new line
        </p>
      </div>
    </section>
  );
}
