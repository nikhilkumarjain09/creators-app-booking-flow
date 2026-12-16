"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AtSign,
  CalendarCheck,
  Crown,
  Download,
  Eye,
  FileText,
  Globe,
  Link,
  MousePointerClick,
  Percent,
  Phone,
  SquarePlay,
  TrendingDown,
  TrendingUp,
  Video,
} from "lucide-react";
import { Button, cn, useToast } from "@/components/ui";
import { inr } from "@/lib/bookings-data";

/* ------------------------------------------------------------------ */
/* Deterministic sample data                                           */
/* ------------------------------------------------------------------ */

type Range = 7 | 30 | 90;
const RANGES: { value: Range; label: string }[] = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
];

type Day = { ts: number; iso: string; short: string; long: string; views: number; clicks: number; bookings: number };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_MS = 86_400_000;
/** Last day of sample data (fixed, so server and client render identically). */
const END_TS = Date.UTC(2026, 11, 15);
const TOTAL_DAYS = 180; // 90-day range + the 90 days before it, for deltas

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAYS: Day[] = (() => {
  const rand = mulberry32(20261215);
  const out: Day[] = [];
  for (let i = 0; i < TOTAL_DAYS; i++) {
    const ts = END_TS - (TOTAL_DAYS - 1 - i) * DAY_MS;
    const d = new Date(ts);
    const dow = d.getUTCDay();
    const weekly = dow === 0 || dow === 6 ? 1.2 : dow === 5 ? 1.08 : 1;
    // a couple of "a reel went viral" bumps
    const spike = i === 128 ? 1.9 : i === 129 ? 1.45 : i === 171 ? 1.65 : i === 172 ? 1.25 : 1;
    const views = Math.round((560 + i * 3.4) * weekly * spike * (0.86 + rand() * 0.28));
    const clicks = Math.round(views * (0.15 + rand() * 0.05));
    const bookings = Math.round(clicks * (0.05 + rand() * 0.03));
    const m = MONTHS[d.getUTCMonth()];
    out.push({
      ts,
      iso: d.toISOString().slice(0, 10),
      short: `${m} ${d.getUTCDate()}`,
      long: `${WEEKDAYS[dow]}, ${m} ${d.getUTCDate()}, ${d.getUTCFullYear()}`,
      views,
      clicks,
      bookings,
    });
  }
  return out;
})();

const SOURCE_META = [
  { key: "instagram", label: "Instagram", icon: AtSign, color: "#5b3df5" },
  { key: "youtube", label: "YouTube", icon: SquarePlay, color: "#7c64f7" },
  { key: "bio", label: "Link in bio", icon: Link, color: "#a594f9" },
  { key: "direct", label: "Direct", icon: Globe, color: "#cfc6fc" },
] as const;
const SOURCE_SHARES: Record<Range, number[]> = {
  7: [0.51, 0.21, 0.18, 0.1],
  30: [0.47, 0.24, 0.19, 0.1],
  90: [0.44, 0.26, 0.19, 0.11],
};

const OFFERINGS = [
  { name: "1:1 video call", sub: "30 min", icon: Video, price: 1500, viewShare: 0.38, bookShare: 0.4 },
  { name: "Voice call", sub: "15 min", icon: Phone, price: 800, viewShare: 0.21, bookShare: 0.31 },
  { name: "Inner Circle membership", sub: "Monthly", icon: Crown, price: 499, viewShare: 0.27, bookShare: 0.19 },
  { name: "Exclusive posts", sub: "Pay per post", icon: FileText, price: 199, viewShare: 0.14, bookShare: 0.1 },
];

/** Split an integer total by shares so the parts always add back up to the total. */
function split(total: number, shares: number[]) {
  const raw = shares.map((s) => total * s);
  const parts = raw.map(Math.floor);
  let left = total - parts.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) parts[order[k][1]]++;
  return parts;
}

const sum = (days: Day[], k: "views" | "clicks" | "bookings") => days.reduce((s, d) => s + d[k], 0);
const num = (n: number) => n.toLocaleString("en-IN");

function pctDelta(cur: number, prev: number) {
  if (!prev) return 0;
  return ((cur - prev) / prev) * 100;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function AnalyticsPage() {
  const toast = useToast();
  const [range, setRange] = useState<Range>(30);

  const data = useMemo(() => {
    const current = DAYS.slice(-range);
    const previous = DAYS.slice(-range * 2, -range);
    const views = sum(current, "views");
    const clicks = sum(current, "clicks");
    const bookings = sum(current, "bookings");
    const pViews = sum(previous, "views");
    const pClicks = sum(previous, "clicks");
    const pBookings = sum(previous, "bookings");
    const conv = (bookings / views) * 100;
    const pConv = (pBookings / pViews) * 100;

    const sourceVisits = split(views, SOURCE_SHARES[range]);
    const offerViews = split(clicks, OFFERINGS.map((o) => o.viewShare));
    const offerBookings = split(bookings, OFFERINGS.map((o) => o.bookShare));
    const offerings = OFFERINGS.map((o, i) => ({
      ...o,
      views: offerViews[i],
      bookings: offerBookings[i],
      revenue: offerBookings[i] * o.price,
    })).sort((a, b) => b.revenue - a.revenue);

    return {
      current,
      previous,
      stats: [
        { label: "Page views", icon: Eye, value: num(views), delta: pctDelta(views, pViews), unit: "%" as const },
        { label: "Profile clicks", icon: MousePointerClick, value: num(clicks), delta: pctDelta(clicks, pClicks), unit: "%" as const },
        { label: "Bookings", icon: CalendarCheck, value: num(bookings), delta: pctDelta(bookings, pBookings), unit: "%" as const },
        { label: "Conversion rate", icon: Percent, value: conv.toFixed(2) + "%", delta: conv - pConv, unit: "pts" as const },
      ],
      sources: SOURCE_META.map((s, i) => ({ ...s, visits: sourceVisits[i], share: sourceVisits[i] / views })),
      offerings,
    };
  }, [range]);

  const rangeLabel = `${data.current[0].short} – ${data.current[data.current.length - 1].short}, 2026`;

  const exportCsv = () => {
    const rows = [
      ["Date", "Page views", "Profile clicks", "Bookings", "Conversion rate (%)"],
      ...data.current.map((d) => [d.iso, d.views, d.clicks, d.bookings, ((d.bookings / d.views) * 100).toFixed(2)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const filename = `analytics_${range}d_${data.current[0].iso}_to_${data.current[data.current.length - 1].iso}.csv`;
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`Exported ${range} days of analytics · ${filename}`);
  };

  return (
    <div className="px-8 pb-10 pt-9">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">Analytics</h1>
          <p className="mt-1 text-[14px] text-muted">How people find your page, and what they book.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex gap-1 rounded-[10px] border border-line p-1" role="tablist" aria-label="Date range">
            {RANGES.map((r) => (
              <button
                key={r.value}
                role="tab"
                aria-selected={range === r.value}
                onClick={() => setRange(r.value)}
                className={cn(
                  "h-8 rounded-[7px] px-3 text-[13px] font-medium transition-colors cursor-pointer",
                  range === r.value ? "bg-ink text-white" : "text-muted hover:text-ink",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
          <Button variant="secondary" onClick={exportCsv}>
            <Download className="size-4" /> Export CSV
          </Button>
        </div>
      </div>

      {/* stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 min-[1200px]:grid-cols-4">
        {data.stats.map((s) => {
          const up = s.delta >= 0;
          const Trend = up ? TrendingUp : TrendingDown;
          return (
            <div key={s.label} className="rounded-[14px] border border-line p-2.5">
              <div className="rounded-[10px] bg-[#f4f4f5] px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[13px] text-muted">
                  <s.icon className="size-3.5 text-brand" /> {s.label}
                </p>
                <p className="mt-1 text-[20px] font-semibold tabular-nums tracking-[-0.01em] text-ink">{s.value}</p>
              </div>
              <p className="mt-3 flex items-center gap-1.5 px-1 pb-0.5 text-[13px] text-muted">
                <Trend className={cn("size-3.5", up ? "text-success" : "text-danger")} />
                <span className={cn("font-medium tabular-nums", up ? "text-success" : "text-danger")}>
                  {up ? "+" : "−"}
                  {Math.abs(s.delta).toFixed(s.unit === "pts" ? 2 : 1)}
                  {s.unit === "pts" ? " pts" : "%"}
                </span>
                vs previous {range} days
              </p>
            </div>
          );
        })}
      </div>

      {/* chart */}
      <div className="mt-6 rounded-[14px] border border-line p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">Daily page views</h2>
            <p className="mt-0.5 text-[13px] text-muted">{rangeLabel}</p>
          </div>
          <div className="flex items-center gap-4 text-[12px] text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-[3px] w-3.5 rounded-full bg-brand" /> This period
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 border-t-2 border-dashed border-[#c4c4cc]" /> Previous {range} days
            </span>
          </div>
        </div>
        <ViewsChart days={data.current} prev={data.previous} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        {/* sources */}
        <div className="rounded-[14px] border border-line p-5">
          <h2 className="text-[15px] font-semibold text-ink">Top sources</h2>
          <p className="mt-0.5 text-[13px] text-muted">Where your page views came from</p>
          <ul className="mt-5 space-y-4">
            {data.sources.map((s) => (
              <li key={s.key}>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="flex items-center gap-2 font-medium text-ink">
                    <span className="grid size-6 place-items-center rounded-md border border-line text-ink-2">
                      <s.icon className="size-3.5" />
                    </span>
                    {s.label}
                  </span>
                  <span className="tabular-nums text-muted">
                    <span className="font-medium text-ink">{num(s.visits)}</span> · {(s.share * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-soft">
                  <div
                    className="h-full rounded-full transition-[width] duration-500 ease-out"
                    style={{ width: `${(s.share / data.sources[0].share) * 100}%`, background: s.color }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* offerings */}
        <div className="rounded-[14px] border border-line p-5">
          <h2 className="text-[15px] font-semibold text-ink">Top offerings</h2>
          <p className="mt-0.5 text-[13px] text-muted">Sorted by revenue in the last {range} days</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-[12px] text-muted">
                  <th className="pb-2.5 font-medium">Offering</th>
                  <th className="pb-2.5 text-right font-medium">Views</th>
                  <th className="pb-2.5 text-right font-medium">Bookings</th>
                  <th className="pb-2.5 text-right font-medium">Conv.</th>
                  <th className="pb-2.5 text-right font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.offerings.map((o) => (
                  <tr key={o.name}>
                    <td className="py-3 pr-3">
                      <span className="flex items-center gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f7f5ff] text-brand">
                          <o.icon className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-ink">{o.name}</span>
                          <span className="block text-[12px] text-muted">
                            {inr(o.price)} · {o.sub}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="py-3 text-right tabular-nums text-ink-2">{num(o.views)}</td>
                    <td className="py-3 text-right tabular-nums text-ink-2">{num(o.bookings)}</td>
                    <td className="py-3 text-right tabular-nums text-muted">{((o.bookings / o.views) * 100).toFixed(1)}%</td>
                    <td className="py-3 text-right font-semibold tabular-nums text-ink">{inr(o.revenue)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-line">
                  <td className="pt-3 font-medium text-ink">Total</td>
                  <td className="pt-3 text-right tabular-nums text-ink-2">{num(data.offerings.reduce((s, o) => s + o.views, 0))}</td>
                  <td className="pt-3 text-right tabular-nums text-ink-2">{num(data.offerings.reduce((s, o) => s + o.bookings, 0))}</td>
                  <td />
                  <td className="pt-3 text-right font-semibold tabular-nums text-ink">
                    {inr(data.offerings.reduce((s, o) => s + o.revenue, 0))}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hand-built SVG area chart with hover guide + tooltip                */
/* ------------------------------------------------------------------ */

const CHART_H = 260;
const PAD = { l: 44, r: 12, t: 14, b: 30 };

function niceMax(v: number) {
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
}

function ViewsChart({ days, prev }: { days: Day[]; prev: Day[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [rawHover, setHover] = useState<number | null>(null);
  const gradId = "views-grad-" + useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(320, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = days.length;
  const hover = rawHover !== null && rawHover < n ? rawHover : null; // range may have shrunk
  const innerW = width - PAD.l - PAD.r;
  const innerH = CHART_H - PAD.t - PAD.b;
  const max = niceMax(Math.max(...days.map((d) => d.views), ...prev.map((d) => d.views)) * 1.08);
  const x = (i: number) => PAD.l + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const y = (v: number) => PAD.t + innerH - (v / max) * innerH;

  const line = (arr: Day[]) => arr.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.views).toFixed(1)}`).join("");
  const curPath = line(days);
  const prevPath = line(prev);
  const areaPath = `${curPath}L${x(n - 1).toFixed(1)},${PAD.t + innerH}L${x(0).toFixed(1)},${PAD.t + innerH}Z`;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const labelCount = n <= 7 ? n : width < 640 ? 4 : 6;
  const labelIdx = Array.from({ length: labelCount }, (_, k) => Math.round((k / (labelCount - 1)) * (n - 1)));

  const indexFromClientX = (clientX: number, rect: DOMRect) => {
    const px = ((clientX - rect.left) / rect.width) * width;
    return Math.min(n - 1, Math.max(0, Math.round(((px - PAD.l) / innerW) * (n - 1))));
  };

  const h = hover !== null ? days[hover] : null;
  const hp = hover !== null ? prev[hover] : null;
  const tipLeft = hover !== null ? x(hover) : 0;
  const flip = tipLeft > width - 200;

  return (
    <div ref={wrapRef} className="relative mt-4">
      <svg
        width={width}
        height={CHART_H}
        viewBox={`0 0 ${width} ${CHART_H}`}
        className="block w-full touch-none select-none outline-none"
        role="img"
        aria-label={`Daily page views, ${days[0].short} to ${days[n - 1].short}`}
        tabIndex={0}
        onPointerMove={(e) => setHover(indexFromClientX(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onPointerLeave={() => setHover(null)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setHover((v) => Math.min(n - 1, (v ?? -1) + 1));
          else if (e.key === "ArrowLeft") setHover((v) => Math.max(0, Math.min(n, v ?? n) - 1));
          else return;
          e.preventDefault();
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#5b3df5" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#5b3df5" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} stroke="#f0f0f2" />
            <text x={PAD.l - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-[#a1a1aa] text-[11px] tabular-nums">
              {t >= 1000 ? `${(t / 1000).toFixed(t % 1000 ? 1 : 0)}k` : t}
            </text>
          </g>
        ))}
        {labelIdx.map((i, k) => (
          <text
            key={i}
            x={x(i)}
            y={CHART_H - 8}
            textAnchor={k === 0 && n > 7 ? "start" : k === labelIdx.length - 1 && n > 7 ? "end" : "middle"}
            className="fill-[#a1a1aa] text-[11px]"
          >
            {days[i].short}
          </text>
        ))}

        <g key={n} className="animate-fade-in">
          <path d={prevPath} fill="none" stroke="#c4c4cc" strokeWidth={1.5} strokeDasharray="4 4" strokeLinejoin="round" />
          <path d={areaPath} fill={`url(#${gradId})`} />
          <path d={curPath} fill="none" stroke="#5b3df5" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {n <= 7 && days.map((d, i) => <circle key={d.iso} cx={x(i)} cy={y(d.views)} r={3} fill="#5b3df5" />)}
        </g>

        {hover !== null && h && hp && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + innerH} stroke="#0f0f10" strokeOpacity={0.25} strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(hp.views)} r={3.5} fill="#fff" stroke="#c4c4cc" strokeWidth={1.5} />
            <circle cx={x(hover)} cy={y(h.views)} r={4.5} fill="#5b3df5" stroke="#fff" strokeWidth={2} />
          </g>
        )}
      </svg>

      {h && hp && (
        <div
          className="pointer-events-none absolute top-2 z-10 w-[184px] rounded-[10px] border border-line bg-white px-3 py-2.5 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.18)]"
          style={{ left: flip ? tipLeft - 196 : tipLeft + 12 }}
        >
          <p className="text-[12px] text-muted">{h.long}</p>
          <p className="mt-1 flex items-baseline justify-between text-[13px]">
            <span className="flex items-center gap-1.5 text-ink-2">
              <span className="size-2 rounded-full bg-brand" /> Page views
            </span>
            <span className="font-semibold tabular-nums text-ink">{num(h.views)}</span>
          </p>
          <p className="mt-1 flex items-baseline justify-between text-[12px] text-muted">
            <span>{hp.short} (prev.)</span>
            <span className="tabular-nums">{num(hp.views)}</span>
          </p>
        </div>
      )}
    </div>
  );
}
