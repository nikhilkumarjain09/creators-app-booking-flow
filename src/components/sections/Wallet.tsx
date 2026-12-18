"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Clock,
  Copy,
  Crown,
  Handshake,
  Hourglass,
  Inbox,
  Info,
  Landmark,
  Lock,
  Pencil,
  Phone,
  Receipt,
  Search,
  ShieldCheck,
  Video,
  Wallet,
} from "lucide-react";
import { Button, CloseButton, Modal, Portal, cn, useScrollLock, useToast } from "@/components/ui";
import { inr } from "@/lib/bookings-data";

/* ------------------------------------------------------------------ */
/* Sample data                                                         */
/* ------------------------------------------------------------------ */

type Source = "call" | "membership" | "brand";
type Status = "Completed" | "Processing" | "Pending";
type Txn = {
  id: string;
  kind: "earning" | "withdrawal";
  source?: Source;
  icon: "video" | "voice" | "membership" | "brand" | "bank";
  title: string;
  sub: string;
  date: string; // Dec 15, 2026
  time: string; // 4:42 PM
  thisMonth: boolean;
  gross: number;
  feeRate: number; // payment-gateway processing, e.g. 0.02 = 2% (no platform fee)
  status: Status;
};

type Bank = { holder: string; bank: string; last4: string };

const fee = (t: Txn) => Math.round(t.gross * t.feeRate);
const net = (t: Txn) => t.gross - fee(t);
const bankShort = (b: Bank) => `${b.bank.replace(/ Bank$/, "")} •••• ${b.last4}`;

const INITIAL_BANK: Bank = { holder: "Aarav Kapoor", bank: "HDFC Bank", last4: "4821" };
const INITIAL_AVAILABLE = 52_340;
const LAST_MONTH_NET = 1_08_450;

const INITIAL_TXNS: Txn[] = [
  { id: "TXN-8F21K4", kind: "earning", source: "call", icon: "video", title: "Video call · Kabir Singh", sub: "30 min · 1:1 call", date: "Dec 15, 2026", time: "4:42 PM", thisMonth: true, gross: 1500, feeRate: 0.02, status: "Completed" },
  { id: "TXN-7Q90LM", kind: "earning", source: "brand", icon: "brand", title: "Brand deal · Lenskart", sub: "Ambassador · milestone 1 of 2", date: "Dec 14, 2026", time: "11:05 AM", thisMonth: true, gross: 40_000, feeRate: 0.02, status: "Pending" },
  { id: "TXN-7M33CA", kind: "earning", source: "call", icon: "voice", title: "Voice call · Ananya Rao", sub: "15 min · 1:1 call", date: "Dec 13, 2026", time: "6:20 PM", thisMonth: true, gross: 800, feeRate: 0.02, status: "Completed" },
  { id: "WDL-5B12XP", kind: "withdrawal", icon: "bank", title: "Withdrawal", sub: "To HDFC •••• 4821", date: "Dec 12, 2026", time: "9:30 AM", thisMonth: true, gross: 25_000, feeRate: 0, status: "Completed" },
  { id: "TXN-6T48RE", kind: "earning", source: "membership", icon: "membership", title: "Inner Circle · renewals", sub: "38 members × ₹499", date: "Dec 10, 2026", time: "12:00 AM", thisMonth: true, gross: 18_962, feeRate: 0.02, status: "Completed" },
  { id: "TXN-6K02WN", kind: "earning", source: "call", icon: "video", title: "Video call · Meera Iyer", sub: "30 min · 1:1 call", date: "Dec 9, 2026", time: "12:35 PM", thisMonth: true, gross: 1500, feeRate: 0.02, status: "Completed" },
  { id: "TXN-5Z71HD", kind: "earning", source: "brand", icon: "brand", title: "Brand deal · Zomato", sub: "Diwali campaign · 2 Reels + 1 Story", date: "Dec 8, 2026", time: "3:15 PM", thisMonth: true, gross: 60_000, feeRate: 0.02, status: "Completed" },
  { id: "TXN-5D19PQ", kind: "earning", source: "call", icon: "video", title: "Video call · Priya Sharma", sub: "30 min · 1:1 call", date: "Dec 6, 2026", time: "4:30 PM", thisMonth: true, gross: 1500, feeRate: 0.02, status: "Completed" },
  { id: "WDL-4H66TR", kind: "withdrawal", icon: "bank", title: "Withdrawal", sub: "To HDFC •••• 4821", date: "Dec 5, 2026", time: "10:12 AM", thisMonth: true, gross: 40_000, feeRate: 0, status: "Completed" },
  { id: "TXN-4C85VB", kind: "earning", source: "call", icon: "voice", title: "Voice call · Rohan Mehta", sub: "15 min · 1:1 call", date: "Dec 3, 2026", time: "11:15 AM", thisMonth: true, gross: 800, feeRate: 0.02, status: "Completed" },
  { id: "TXN-3S40JK", kind: "earning", source: "membership", icon: "membership", title: "Inner Circle · new members", sub: "12 members × ₹499", date: "Dec 2, 2026", time: "8:48 PM", thisMonth: true, gross: 5_988, feeRate: 0.02, status: "Completed" },
  { id: "TXN-3A07FG", kind: "earning", source: "call", icon: "video", title: "Video call · Arjun Nair", sub: "30 min · 1:1 call", date: "Dec 1, 2026", time: "7:00 PM", thisMonth: true, gross: 1500, feeRate: 0.02, status: "Completed" },
  { id: "WDL-2P58ZS", kind: "withdrawal", icon: "bank", title: "Withdrawal", sub: "To HDFC •••• 4821", date: "Nov 30, 2026", time: "9:02 AM", thisMonth: false, gross: 30_000, feeRate: 0, status: "Completed" },
  { id: "TXN-2L93ED", kind: "earning", source: "brand", icon: "brand", title: "Brand deal · boAt", sub: "Product launch · 1 Reel", date: "Nov 28, 2026", time: "2:40 PM", thisMonth: false, gross: 35_000, feeRate: 0.02, status: "Completed" },
];

const SOURCES: { key: Source; label: string; icon: typeof Video; color: string }[] = [
  { key: "call", label: "Calls", icon: Video, color: "#5b3df5" },
  { key: "membership", label: "Memberships", icon: Crown, color: "#a594f9" },
  { key: "brand", label: "Brand deals", icon: Handshake, color: "#0f0f10" },
];

const SCHEDULES = {
  weekly: { label: "Weekly · every Monday", next: "Mon, Dec 21" },
  monthly: { label: "Monthly · 1st of the month", next: "Fri, Jan 1" },
} as const;
type Schedule = keyof typeof SCHEDULES;

const BANKS = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra Bank", "Yes Bank", "IDFC First Bank"];

const FILTERS = [
  { key: "all", label: "All" },
  { key: "earning", label: "Earnings" },
  { key: "withdrawal", label: "Withdrawals" },
] as const;
type Filter = (typeof FILTERS)[number]["key"];

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function TxnIcon({ t, className }: { t: Txn; className?: string }) {
  const Icon = { video: Video, voice: Phone, membership: Crown, brand: Handshake, bank: Landmark }[t.icon];
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-[10px]",
        t.kind === "withdrawal" ? "bg-soft text-ink-2" : "bg-[#f7f5ff] text-brand",
        className,
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    Completed: "bg-success-soft text-success",
    Processing: "bg-warn-soft text-warn",
    Pending: "bg-soft text-ink-2",
  };
  const Icon = status === "Completed" ? CircleCheck : status === "Processing" ? Hourglass : Clock;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", styles[status])}>
      <Icon className="size-3" /> {status}
    </span>
  );
}

function Amount({ t, className }: { t: Txn; className?: string }) {
  const out = t.kind === "withdrawal";
  return (
    <span className={cn("font-semibold tabular-nums", out ? "text-ink" : "text-success", className)}>
      {out ? "−" : "+"}
      {inr(out ? t.gross : net(t))}
    </span>
  );
}

const inputCls =
  "h-10 w-full rounded-[10px] border border-line bg-white px-3 text-[14px] text-ink outline-none placeholder:text-subtle focus:border-ink";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function WalletPage() {
  const toast = useToast();
  const [available, setAvailable] = useState(INITIAL_AVAILABLE);
  const [txns, setTxns] = useState<Txn[]>(INITIAL_TXNS);
  const [bank, setBank] = useState<Bank>(INITIAL_BANK);
  const [schedule, setSchedule] = useState<Schedule>("weekly");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Txn | null>(null);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [bankOpen, setBankOpen] = useState(false);

  const pending = txns.filter((t) => t.kind === "earning" && t.status === "Pending").reduce((s, t) => s + net(t), 0);
  const processing = txns.filter((t) => t.kind === "withdrawal" && t.status === "Processing").reduce((s, t) => s + t.gross, 0);

  const breakdown = useMemo(() => {
    const month = txns.filter((t) => t.kind === "earning" && t.thisMonth);
    const rows = SOURCES.map((s) => {
      const items = month.filter((t) => t.source === s.key);
      return { ...s, amount: items.reduce((sum, t) => sum + net(t), 0), count: items.length };
    });
    const total = rows.reduce((sum, r) => sum + r.amount, 0);
    return { rows, total };
  }, [txns]);
  const monthDelta = ((breakdown.total - LAST_MONTH_NET) / LAST_MONTH_NET) * 100;

  const counts = {
    all: txns.length,
    earning: txns.filter((t) => t.kind === "earning").length,
    withdrawal: txns.filter((t) => t.kind === "withdrawal").length,
  };
  const q = query.trim().toLowerCase();
  const visible = txns.filter(
    (t) =>
      (filter === "all" || t.kind === filter) &&
      (!q || [t.title, t.sub, t.id, t.date, t.status].some((f) => f.toLowerCase().includes(q))),
  );

  const confirmWithdraw = (amount: number) => {
    const d = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const hh = d.getHours();
    const row: Txn = {
      id: "WDL-" + d.getTime().toString(36).slice(-6).toUpperCase(),
      kind: "withdrawal",
      icon: "bank",
      title: "Withdrawal",
      sub: `To ${bankShort(bank)}`,
      date: `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`,
      time: `${hh % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`,
      thisMonth: true,
      gross: amount,
      feeRate: 0,
      status: "Processing",
    };
    setAvailable((a) => a - amount);
    setTxns((ts) => [row, ...ts]);
    setFilter((f) => (f === "earning" ? "all" : f));
    setWithdrawOpen(false);
    toast(`Withdrawal of ${inr(amount)} started · arrives in 1–2 business days`);
  };

  return (
    <div className="px-8 pb-10 pt-9">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">Wallet &amp; Earnings</h1>
          <p className="mt-1 text-[14px] text-muted">Your balance, what you earned, and where your money goes.</p>
        </div>
      </div>

      {/* balance + breakdown */}
      <div className="mt-6 grid grid-cols-1 gap-4 min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="flex flex-col rounded-[14px] bg-[#141416] p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-1 text-[11px] font-medium text-white/80">
              <Wallet className="size-3" /> Available balance
            </span>
            <span className="text-[12px] text-white/60">Withdraw anytime</span>
          </div>
          <p className="mt-4 text-[34px] font-semibold leading-none tracking-[-0.02em] tabular-nums">{inr(available)}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-[10px] bg-white/[0.07] px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-[12px] text-white/60">
                <Clock className="size-3" /> Pending
              </p>
              <p className="mt-1 text-[15px] font-semibold tabular-nums">{inr(pending)}</p>
              <p className="mt-0.5 text-[11px] text-white/45">Clears after the brand approves</p>
            </div>
            <div className="rounded-[10px] bg-white/[0.07] px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-[12px] text-white/60">
                <CalendarDays className="size-3" /> Next payout
              </p>
              <p className="mt-1 text-[15px] font-semibold">{SCHEDULES[schedule].next}</p>
              <p className="mt-0.5 truncate text-[11px] text-white/45">Auto-payout to {bankShort(bank)}</p>
            </div>
          </div>
          {processing > 0 && (
            <p className="mt-3 flex items-center gap-1.5 text-[12px] text-white/60">
              <Hourglass className="size-3" /> {inr(processing)} on its way to your bank
            </p>
          )}
          <div className="mt-auto pt-5">
            <button
              onClick={() => setWithdrawOpen(true)}
              disabled={available <= 0}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-white text-[14px] font-medium text-ink hover:bg-white/90 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50 cursor-pointer"
            >
              <ArrowUpRight className="size-4" /> Withdraw
            </button>
          </div>
        </div>

        <div className="rounded-[14px] border border-line p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-ink">Earnings this month</h2>
              <p className="mt-0.5 text-[13px] text-muted">December 2026 · after payment processing</p>
            </div>
            <div className="text-right">
              <p className="text-[22px] font-semibold leading-7 tracking-[-0.01em] tabular-nums text-ink">{inr(breakdown.total)}</p>
              <p className="mt-0.5 text-[12px] text-muted">
                <span className={cn("font-medium", monthDelta >= 0 ? "text-success" : "text-danger")}>
                  {monthDelta >= 0 ? "+" : "−"}
                  {Math.abs(monthDelta).toFixed(1)}%
                </span>{" "}
                vs November
              </p>
            </div>
          </div>

          <div className="mt-5 flex h-2.5 gap-[3px] overflow-hidden rounded-full">
            {breakdown.rows.map((r) => (
              <div key={r.key} style={{ flexGrow: r.amount, background: r.color }} className="h-full first:rounded-l-full last:rounded-r-full" />
            ))}
          </div>

          <ul className="mt-5 divide-y divide-line">
            {breakdown.rows.map((r) => (
              <li key={r.key} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: r.color }} />
                <span className="flex flex-1 items-center gap-2 text-[13px] font-medium text-ink">
                  <r.icon className="size-3.5 text-muted" /> {r.label}
                  <span className="font-normal text-muted">
                    · {r.count} {r.count === 1 ? "payment" : "payments"}
                  </span>
                </span>
                <span className="w-12 text-right text-[12px] tabular-nums text-muted">
                  {breakdown.total ? Math.round((r.amount / breakdown.total) * 100) : 0}%
                </span>
                <span className="w-[92px] text-right text-[13px] font-semibold tabular-nums text-ink">{inr(r.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* transactions + payout settings */}
      <div className="mt-6 grid grid-cols-1 gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 rounded-[14px] border border-line">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5">
            <h2 className="text-[15px] font-semibold text-ink">Transactions</h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex gap-1 rounded-[10px] border border-line p-1" role="tablist" aria-label="Transaction type">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    role="tab"
                    aria-selected={filter === f.key}
                    onClick={() => setFilter(f.key)}
                    className={cn(
                      "flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[13px] font-medium transition-colors cursor-pointer",
                      filter === f.key ? "bg-ink text-white" : "text-muted hover:text-ink",
                    )}
                  >
                    {f.label}
                    <span className={cn("text-[11px] tabular-nums", filter === f.key ? "text-white/60" : "text-subtle")}>{counts[f.key]}</span>
                  </button>
                ))}
              </div>
              <label className="flex h-9 w-[220px] items-center gap-2 rounded-[10px] border border-line px-3 focus-within:border-ink">
                <Search className="size-3.5 shrink-0 text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, ID, status…"
                  aria-label="Search transactions"
                  className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-subtle"
                />
                {query && (
                  <button onClick={() => setQuery("")} className="text-[12px] text-muted hover:text-ink cursor-pointer" aria-label="Clear search">
                    Clear
                  </button>
                )}
              </label>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="mx-5 mb-5 grid h-[160px] place-items-center rounded-[12px] border border-dashed border-line text-center">
              <div>
                <Inbox className="mx-auto size-5 text-subtle" />
                <p className="mt-2 text-[13px] text-muted">No transactions match{q ? ` “${query.trim()}”` : ""}.</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-[13px]">
                <thead>
                  <tr className="border-y border-line bg-[#fafafa] text-left text-[12px] text-muted">
                    <th className="px-5 py-2.5 font-medium">Transaction</th>
                    <th className="px-3 py-2.5 font-medium">Date</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {visible.map((t) => (
                    <tr
                      key={t.id}
                      tabIndex={0}
                      onClick={() => setSelected(t)}
                      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSelected(t))}
                      className={cn(
                        "group cursor-pointer outline-none transition-colors hover:bg-[#fafafa] focus-visible:bg-[#fafafa]",
                        selected?.id === t.id && "bg-[#fafafa]",
                      )}
                    >
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-3">
                          <TxnIcon t={t} />
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-ink">{t.title}</span>
                            <span className="block truncate text-[12px] text-muted">{t.sub}</span>
                          </span>
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-ink-2">
                        {t.date.replace(", 2026", "")}
                        <span className="block text-[12px] text-muted">{t.time}</span>
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="inline-flex items-center gap-1.5">
                          <Amount t={t} />
                          <ChevronRight className="size-3.5 text-subtle transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* payout settings */}
        <div className="space-y-4 self-start">
          <div className="rounded-[14px] border border-line p-5">
            <h2 className="text-[15px] font-semibold text-ink">Payout settings</h2>
            <p className="mt-0.5 text-[13px] text-muted">Where and when we send your money.</p>

            <p className="mt-5 text-[12px] font-medium text-ink-2">Bank account</p>
            <div className="mt-2 flex items-center gap-3 rounded-[12px] border border-line p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-soft text-ink-2">
                <Landmark className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-ink">
                  {bank.bank} <span className="tracking-[0.06em]">•••• {bank.last4}</span>
                </p>
                <p className="truncate text-[12px] text-muted">{bank.holder} · Sample account</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" className="mt-2.5 w-full" onClick={() => setBankOpen(true)}>
              <Pencil className="size-3.5" /> Change bank account
            </Button>

            <p className="mt-5 text-[12px] font-medium text-ink-2">Payout schedule</p>
            <label className="relative mt-2 block">
              <select
                value={schedule}
                onChange={(e) => {
                  const v = e.target.value as Schedule;
                  setSchedule(v);
                  toast(`Payout schedule updated · next payout ${SCHEDULES[v].next}`);
                }}
                aria-label="Payout schedule"
                className="h-10 w-full appearance-none rounded-[10px] border border-line bg-white pl-3 pr-8 text-[13px] text-ink outline-none focus:border-ink cursor-pointer"
              >
                {(Object.keys(SCHEDULES) as Schedule[]).map((k) => (
                  <option key={k} value={k}>
                    {SCHEDULES[k].label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
            </label>

            <ul className="mt-5 space-y-2.5 border-t border-line pt-4 text-[12px] leading-[18px] text-muted">
              <li className="flex gap-2">
                <Receipt className="mt-[2px] size-3.5 shrink-0" /> No platform fee. The payment gateway charges 2% to process each payment.
              </li>
              <li className="flex gap-2">
                <ShieldCheck className="mt-[2px] size-3.5 shrink-0" /> Withdrawals are free and usually arrive in 1–2 business days.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {selected && <TxnPanel t={selected} bank={bank} onClose={() => setSelected(null)} />}
      {withdrawOpen && (
        <WithdrawModal available={available} bank={bank} onClose={() => setWithdrawOpen(false)} onConfirm={confirmWithdraw} />
      )}
      {bankOpen && (
        <BankModal
          bank={bank}
          onClose={() => setBankOpen(false)}
          onSave={(b) => {
            setBank(b);
            setBankOpen(false);
            toast(`Payout account updated · ${bankShort(b)}`);
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Transaction details — side panel                                    */
/* ------------------------------------------------------------------ */

function TxnPanel({ t, bank, onClose }: { t: Txn; bank: Bank; onClose: () => void }) {
  const toast = useToast();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  useScrollLock();

  const out = t.kind === "withdrawal";
  const rows: [string, React.ReactNode][] = [
    ["Transaction ID", <span key="id" className="font-mono text-[12px]">{t.id}</span>],
    ["Date", `${t.date} · ${t.time} IST`],
    ["Type", out ? "Withdrawal" : SOURCES.find((s) => s.key === t.source)?.label.replace(/s$/, "")],
    [out ? "Amount" : "Gross amount", inr(t.gross)],
    [out ? "Transfer fee" : `Payment processing (${Math.round(t.feeRate * 100)}%)`, fee(t) ? `−${inr(fee(t))}` : "Free"],
  ];

  return (
    <Portal>
      <div className="fixed inset-0 z-40 bg-black/25 animate-fade-in" onMouseDown={onClose} />
      <aside
        role="dialog"
        aria-label={`Transaction ${t.id}`}
        className="fixed right-0 top-0 z-50 flex h-screen w-[440px] max-w-full flex-col bg-white shadow-[-16px_0_40px_-12px_rgba(0,0,0,0.2)] animate-slide-in-right"
      >
        <div className="flex items-start gap-3 border-b border-line px-6 pb-5 pt-6">
          <TxnIcon t={t} className="size-10" />
          <div className="min-w-0 flex-1">
            <p className="text-[17px] font-semibold text-ink">{t.title}</p>
            <p className="mt-0.5 text-[12px] text-muted">{t.sub}</p>
          </div>
          <CloseButton onClick={onClose} />
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="rounded-[12px] bg-[#f4f4f5] p-4">
            <p className="text-[12px] text-muted">{out ? "Sent to your bank" : "You received"}</p>
            <div className="mt-1 flex items-center justify-between gap-3">
              <Amount t={t} className="text-[26px] tracking-[-0.01em]" />
              <StatusBadge status={t.status} />
            </div>
          </div>

          <dl className="mt-5 divide-y divide-line rounded-[12px] border border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-[13px]">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right tabular-nums text-ink">{v}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 bg-[#fafafa] px-4 py-3 text-[13px]">
              <dt className="font-medium text-ink">{out ? "Total debited" : "Net to wallet"}</dt>
              <dd className="font-semibold tabular-nums text-ink">{inr(out ? t.gross : net(t))}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-[13px]">
              <dt className="text-muted">Status</dt>
              <dd>
                <StatusBadge status={t.status} />
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex gap-2 rounded-[10px] bg-[#f7f5ff] px-3.5 py-3 text-[12px] leading-[18px] text-ink-2">
            <Info className="mt-[2px] size-3.5 shrink-0 text-brand" />
            <p>
              {t.status === "Processing"
                ? `On its way to ${bankShort(bank)}. Usually arrives within 1–2 business days.`
                : t.status === "Pending"
                  ? "Moves to your available balance once the brand approves the deliverable."
                  : out
                    ? "Transferred successfully. It should show in your bank statement."
                    : "Added to your available balance."}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <Button
            variant="secondary"
            onClick={() =>
              navigator.clipboard
                ?.writeText(t.id)
                .then(() => toast("Transaction ID copied"))
                .catch(() => toast("Couldn't copy — select the ID instead", "dark"))
            }
          >
            <Copy className="size-4" /> Copy ID
          </Button>
          <Button onClick={onClose}>Done</Button>
        </div>
      </aside>
    </Portal>
  );
}

/* ------------------------------------------------------------------ */
/* Withdraw modal                                                      */
/* ------------------------------------------------------------------ */

function WithdrawModal({
  available,
  bank,
  onClose,
  onConfirm,
}: {
  available: number;
  bank: Bank;
  onClose: () => void;
  onConfirm: (amount: number) => void;
}) {
  const [raw, setRaw] = useState("");
  const [loading, setLoading] = useState(false);
  const amount = Number(raw) || 0;
  const error = raw === "" ? null : amount <= 0 ? "Enter an amount greater than ₹0." : amount > available ? `You can withdraw up to ${inr(available)}.` : null;
  const valid = raw !== "" && !error;
  const quick = [5000, 10000, 25000].filter((v) => v < available);

  const submit = () => {
    if (!valid || loading) return;
    setLoading(true);
    setTimeout(() => onConfirm(amount), 1200);
  };

  return (
    <Modal open onClose={loading ? () => {} : onClose} className="max-w-[460px]">
      <form
        className="p-6"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-ink">Withdraw to bank</h2>
            <p className="mt-1 text-[13px] text-muted">
              Available: <span className="font-medium tabular-nums text-ink">{inr(available)}</span>
            </p>
          </div>
          <CloseButton onClick={loading ? () => {} : onClose} className="-mr-1" />
        </div>

        <label className="mt-5 block">
          <span className="text-[13px] font-medium text-ink-2">Amount</span>
          <div
            className={cn(
              "mt-2 flex h-12 items-center rounded-[10px] border bg-white px-3.5",
              error ? "border-danger" : "border-line focus-within:border-ink",
            )}
          >
            <span className="text-[18px] text-muted">₹</span>
            <input
              autoFocus
              inputMode="numeric"
              value={raw ? Number(raw).toLocaleString("en-IN") : ""}
              onChange={(e) => setRaw(e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 9))}
              placeholder="0"
              aria-invalid={!!error}
              aria-describedby="withdraw-hint"
              className="ml-1.5 w-full bg-transparent text-[18px] font-semibold tabular-nums text-ink outline-none placeholder:font-normal placeholder:text-subtle"
            />
            <button
              type="button"
              onClick={() => setRaw(String(available))}
              className="shrink-0 rounded-md bg-soft px-2 py-1 text-[12px] font-medium text-ink-2 hover:bg-[#e9e9ec] cursor-pointer"
            >
              Max
            </button>
          </div>
        </label>
        <p id="withdraw-hint" className={cn("mt-1.5 text-[12px]", error ? "text-danger" : "text-muted")}>
          {error ?? "Withdrawals are free. No minimum amount."}
        </p>

        {quick.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {quick.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setRaw(String(v))}
                className={cn(
                  "h-8 rounded-full border px-3 text-[13px] tabular-nums transition-colors cursor-pointer",
                  amount === v ? "border-ink bg-ink text-white" : "border-line text-ink-2 hover:bg-soft",
                )}
              >
                {inr(v)}
              </button>
            ))}
          </div>
        )}

        <p className="mt-5 text-[13px] font-medium text-ink-2">To</p>
        <div className="mt-2 flex items-center gap-3 rounded-[12px] border border-line p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-soft text-ink-2">
            <Landmark className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-ink">
              {bank.bank} <span className="tracking-[0.06em]">•••• {bank.last4}</span>
            </p>
            <p className="text-[12px] text-muted">{bank.holder} · Sample account</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-[10px] bg-[#f4f4f5] px-3.5 py-2.5 text-[12px] text-ink-2">
          <ArrowDownLeft className="size-3.5 text-muted" />
          {valid ? (
            <span>
              You&apos;ll receive <span className="font-semibold tabular-nums">{inr(amount)}</span> in 1–2 business days.
            </span>
          ) : (
            <span>Money usually arrives in 1–2 business days.</span>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={!valid} loading={loading} className="min-w-[150px]">
            {loading ? "Processing…" : valid ? `Withdraw ${inr(amount)}` : "Withdraw"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Change bank account modal                                           */
/* ------------------------------------------------------------------ */

function BankModal({ bank, onClose, onSave }: { bank: Bank; onClose: () => void; onSave: (b: Bank) => void }) {
  const [holder, setHolder] = useState(bank.holder);
  const [name, setName] = useState(bank.bank);
  const [last4, setLast4] = useState("");
  const [tried, setTried] = useState(false);
  const [loading, setLoading] = useState(false);

  const errors = {
    holder: holder.trim().length < 2 ? "Enter the name on the account." : null,
    last4: !/^\d{4}$/.test(last4) ? "Enter exactly 4 digits." : null,
  };
  const valid = !errors.holder && !errors.last4;

  return (
    <Modal open onClose={loading ? () => {} : onClose} className="max-w-[460px]">
      <form
        className="p-6"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (!valid || loading) return;
          setLoading(true);
          setTimeout(() => onSave({ holder: holder.trim(), bank: name, last4 }), 800);
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-ink">Change bank account</h2>
            <p className="mt-1 text-[13px] text-muted">Future payouts and withdrawals go to this account.</p>
          </div>
          <CloseButton onClick={loading ? () => {} : onClose} className="-mr-1" />
        </div>

        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="text-[13px] font-medium text-ink-2">Account holder name</span>
            <input
              autoFocus
              value={holder}
              onChange={(e) => setHolder(e.target.value)}
              placeholder="As shown on your bank account"
              className={cn(inputCls, "mt-2", tried && errors.holder && "border-danger focus:border-danger")}
            />
            {tried && errors.holder && <p className="mt-1.5 text-[12px] text-danger">{errors.holder}</p>}
          </label>

          <label className="block">
            <span className="text-[13px] font-medium text-ink-2">Bank</span>
            <span className="relative mt-2 block">
              <select
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={cn(inputCls, "appearance-none pr-8 cursor-pointer")}
              >
                {BANKS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
            </span>
          </label>

          <label className="block">
            <span className="text-[13px] font-medium text-ink-2">Last 4 digits of account number</span>
            <div
              className={cn(
                "mt-2 flex h-10 items-center rounded-[10px] border bg-white px-3",
                tried && errors.last4 ? "border-danger" : "border-line focus-within:border-ink",
              )}
            >
              <span className="text-[14px] tracking-[0.12em] text-subtle">•••• </span>
              <input
                inputMode="numeric"
                autoComplete="off"
                value={last4}
                maxLength={4}
                onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="1234"
                className="ml-1.5 w-full bg-transparent text-[14px] tracking-[0.12em] tabular-nums text-ink outline-none placeholder:text-subtle"
              />
            </div>
            {tried && errors.last4 && <p className="mt-1.5 text-[12px] text-danger">{errors.last4}</p>}
          </label>
        </div>

        <div className="mt-4 flex gap-2 rounded-[10px] bg-[#f4f4f5] px-3.5 py-2.5 text-[12px] leading-[18px] text-ink-2">
          <Lock className="mt-[2px] size-3.5 shrink-0 text-muted" />
          We only need the last 4 digits to label this account. Never share your full account number, PIN or OTP here.
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading} className="min-w-[132px]">
            {loading ? "Saving…" : "Save account"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
