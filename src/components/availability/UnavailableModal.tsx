"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button, CloseButton, Modal, cn } from "@/components/ui";

export type Unavailable = { id: string; start: Date; end: Date; note: string };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WD = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const SHORT_WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const fmtShort = (d: Date) => `${SHORT_WD[d.getDay()]}, ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;

/* Booked calls that would clash (demo data) */
const BOOKED = [
  { name: "Ananya Rao", date: new Date(2026, 9, 21, 18), label: "Wed, Oct 21 · 6:00 PM · Voice" },
  { name: "Mamaearth", date: new Date(2026, 9, 22, 14), label: "Thu, Oct 22 · 2:00 PM · Video" },
];

/* C27 — Availability: Add unavailable days (Modal) */
export function UnavailableModal({
  existing,
  onClose,
  onAdd,
}: {
  existing: Unavailable[];
  onClose: () => void;
  onAdd: (u: Unavailable) => void;
}) {
  const [month, setMonth] = useState(new Date(2026, 9, 1));
  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  const [note, setNote] = useState("");

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return Array.from({ length: Math.ceil((offset + daysIn) / 7) * 7 }, (_, i) => {
      const d = i - offset + 1;
      return d >= 1 && d <= daysIn ? new Date(month.getFullYear(), month.getMonth(), d) : null;
    });
  }, [month]);

  const today = dayStart(new Date(2026, 9, 5)); // demo "today": Mon Oct 5, 2026
  const isBlocked = (d: Date) => existing.some((u) => d >= dayStart(u.start) && d <= dayStart(u.end));
  const inRange = (d: Date) => start && end && d > start && d < end;

  const pick = (d: Date) => {
    if (!start || (start && end)) {
      setStart(d);
      setEnd(null);
    } else if (d < start) {
      setStart(d);
    } else {
      setEnd(d);
    }
  };

  const rangeEnd = end ?? start;
  const count = start && rangeEnd ? Math.round((rangeEnd.getTime() - start.getTime()) / 86400000) + 1 : 0;
  const clashes = start && rangeEnd ? BOOKED.filter((b) => dayStart(b.date) >= start && dayStart(b.date) <= rangeEnd) : [];
  const blockedNote = existing[0];

  return (
    <Modal open onClose={onClose} className="max-w-[440px]">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[17px] font-semibold text-ink">Add unavailable days</h2>
            <p className="mt-1 text-[13px] text-muted">Pick the days you&apos;re not available. No one can book you on these days.</p>
          </div>
          <CloseButton onClick={onClose} className="-mr-1" />
        </div>

        <div className="mt-4 rounded-[12px] border border-line p-3">
          <div className="flex items-center justify-between px-1">
            <button aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="grid size-7 place-items-center rounded-md text-muted hover:bg-soft cursor-pointer">
              <ChevronLeft className="size-4" />
            </button>
            <p className="text-[13px] font-semibold text-ink">
              {MONTHS[month.getMonth()]} {month.getFullYear()}
            </p>
            <button aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="grid size-7 place-items-center rounded-md text-muted hover:bg-soft cursor-pointer">
              <ChevronRight className="size-4" />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-7 text-center text-[11px] text-subtle">
            {WD.map((w) => (
              <span key={w} className="py-1">
                {w}
              </span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-y-1">
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const past = d < today;
              const blocked = isBlocked(d);
              const isStart = start && sameDay(d, start);
              const isEnd = end && sameDay(d, end);
              const mid = inRange(d);
              return (
                <div key={i} className={cn("flex justify-center", mid && "bg-[#e4e4e7]", isStart && end && "rounded-l-lg bg-[#e4e4e7]", isEnd && "rounded-r-lg bg-[#e4e4e7]")}>
                  <button
                    disabled={past || blocked}
                    onClick={() => pick(d)}
                    className={cn(
                      "h-9 w-full max-w-[44px] rounded-lg text-[13px] tabular-nums transition-colors cursor-pointer disabled:cursor-not-allowed",
                      isStart || isEnd
                        ? "bg-ink font-semibold text-white"
                        : past
                          ? "text-[#d4d4d8]"
                          : blocked
                            ? "text-subtle line-through"
                            : mid
                              ? "text-ink"
                              : "text-ink-2 hover:bg-soft",
                    )}
                  >
                    {d.getDate()}
                  </button>
                </div>
              );
            })}
          </div>
          {blockedNote && (
            <p className="mt-2 px-1 text-[11px] text-subtle">
              {MONTHS[blockedNote.start.getMonth()].slice(0, 3)} {blockedNote.start.getDate()}–{blockedNote.end.getDate()} is already unavailable ({blockedNote.note || "Unavailable"})
            </p>
          )}
        </div>

        {start && (
          <p className="mt-3 flex items-center gap-2 rounded-[10px] bg-[#f4f4f5] px-3.5 py-2.5 text-[13px] font-medium text-ink">
            <CalendarDays className="size-3.5 text-muted" />
            {fmtShort(start)}
            {end && !sameDay(start, end) ? ` – ${fmtShort(end)}` : ""} · {count} day{count > 1 ? "s" : ""} unavailable
          </p>
        )}

        <label className="mt-4 block text-[13px] font-medium text-ink-2" htmlFor="note">
          Note for yourself <span className="font-normal text-subtle">(optional)</span>
        </label>
        <input
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Goa shoot"
          className="mt-2 h-11 w-full rounded-[10px] border border-line px-3.5 text-[14px] outline-none placeholder:text-subtle focus:border-ink"
        />

        {clashes.length > 0 && (
          <div className="mt-4 rounded-[10px] border border-[#fde3c4] bg-warn-soft p-3.5">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-warn">
              <AlertTriangle className="size-3.5" /> {clashes.length} booked call{clashes.length > 1 ? "s" : ""} fall on these days
            </p>
            <ul className="mt-2 space-y-1">
              {clashes.map((c) => (
                <li key={c.name} className="text-[12px] text-ink-2">
                  <span className="font-semibold text-ink">{c.name}</span> <span className="text-muted">{c.label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[12px] leading-[18px] text-warn">
              These calls stay booked. If you can&apos;t make one, cancel it from Upcoming — they&apos;ll get your booking link to pick another time.
            </p>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!start}
            onClick={() => start && onAdd({ id: String(Date.now()), start, end: end ?? start, note: note.trim() })}
          >
            Add unavailable days
          </Button>
        </div>
      </div>
    </Modal>
  );
}
