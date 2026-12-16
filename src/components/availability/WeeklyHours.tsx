"use client";

import { useEffect, useRef, useState } from "react";
import { Info, Plus, Trash2, X } from "lucide-react";
import { Button, Checkbox, cn } from "@/components/ui";
import { DAYS, TIME_OPTIONS, fmt, fmtSlot, sameSlots, type DayKey, type Slot, type Week } from "./time";

function useOutside(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const fn = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && onClose();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", fn);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", fn);
      document.removeEventListener("keydown", key);
    };
  }, [open, onClose]);
  return ref;
}

export function WeeklyHours({ week, onChange }: { week: Week; onChange: (w: Week) => void }) {
  const [editing, setEditing] = useState<{ day: DayKey; index: number } | null>(null);
  const [copyFrom, setCopyFrom] = useState<DayKey | null>(null);

  const setDay = (day: DayKey, patch: Partial<Week[DayKey]>) => onChange({ ...week, [day]: { ...week[day], ...patch } });

  const addSlot = (day: DayKey) => {
    const slots = week[day].slots;
    const last = slots[slots.length - 1];
    const start = last ? Math.min(last.end + 60, 22 * 60) : 10 * 60;
    const end = Math.min(start + 120, 23 * 60 + 30);
    setDay(day, { enabled: true, slots: [...slots, { start, end }] });
    setEditing({ day, index: slots.length });
  };

  return (
    <section className="rounded-[14px] border border-line p-5">
      <h2 className="text-[15px] font-semibold text-ink">Weekly hours</h2>
      <p className="mt-1 max-w-[640px] text-[13px] leading-5 text-muted">
        Set when you&apos;re free. Fans and brands book from these hours — you approve every request. Brand calls follow
        your AI agent&apos;s hours while it&apos;s on.
      </p>

      <div className="mt-3 divide-y divide-line-2">
        {DAYS.map((day) => {
          const d = week[day];
          return (
            <div key={day} className="flex min-h-[58px] items-center gap-3 py-2.5">
              <Checkbox
                label={day}
                checked={d.enabled}
                onChange={(v) =>
                  setDay(day, { enabled: v, slots: v && d.slots.length === 0 ? [{ start: 600, end: 1080 }] : d.slots })
                }
              />
              <span className={cn("w-[96px] text-[14px] font-medium min-[1400px]:w-[108px]", d.enabled ? "text-ink" : "text-subtle")}>{day}</span>

              <div className="flex flex-1 flex-wrap items-center gap-2">
                {d.enabled ? (
                  <>
                    {d.slots.map((s, i) => (
                      <SlotPill
                        key={i}
                        slot={s}
                        open={editing?.day === day && editing.index === i}
                        onOpen={() => setEditing({ day, index: i })}
                        onClose={() => setEditing(null)}
                        onChange={(ns) => setDay(day, { slots: d.slots.map((x, j) => (j === i ? ns : x)) })}
                        onRemove={() => {
                          const slots = d.slots.filter((_, j) => j !== i);
                          setDay(day, { slots, enabled: slots.length > 0 });
                          setEditing(null);
                        }}
                      />
                    ))}
                    <button
                      aria-label={`Add hours on ${day}`}
                      onClick={() => addSlot(day)}
                      className="grid size-8 place-items-center rounded-lg border border-line text-ink-2 hover:bg-soft cursor-pointer"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </>
                ) : (
                  <span className="text-[13px] text-subtle">Unavailable</span>
                )}
              </div>

              <div className="relative">
                <button
                  disabled={!d.enabled}
                  onClick={() => setCopyFrom(copyFrom === day ? null : day)}
                  className="rounded-md px-2 py-1 text-[12px] text-muted hover:bg-soft hover:text-ink disabled:pointer-events-none disabled:text-[#d4d4d8] cursor-pointer"
                >
                  Copy
                </button>
                {copyFrom === day && (
                  <CopyPopover
                    from={day}
                    week={week}
                    onClose={() => setCopyFrom(null)}
                    onCopy={(targets) => {
                      const next = { ...week };
                      targets.forEach((t) => (next[t] = { enabled: true, slots: week[day].slots.map((s) => ({ ...s })) }));
                      onChange(next);
                      setCopyFrom(null);
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex gap-2.5 rounded-[10px] bg-[#f4f4f5] px-3.5 py-3 text-[12px] leading-[18px] text-ink-2">
        <Info className="mt-[1px] size-3.5 shrink-0 text-muted" />
        <p>
          Changes to your hours only apply to new bookings — calls already booked won&apos;t change. Every request needs
          your approval, and unanswered requests expire after 48h or 2h before the call.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* C25 — + Add hours (inline edit)                                      */
/* ------------------------------------------------------------------ */

function SlotPill({
  slot,
  open,
  onOpen,
  onClose,
  onChange,
  onRemove,
}: {
  slot: Slot;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChange: (s: Slot) => void;
  onRemove: () => void;
}) {
  const ref = useOutside(open, onClose);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={open ? onClose : onOpen}
        className={cn(
          "flex h-8 items-center rounded-lg border px-3 text-[13px] tabular-nums text-ink-2 transition-colors cursor-pointer",
          open ? "border-ink bg-white shadow-[0_0_0_3px_rgba(15,15,16,0.06)]" : "border-line hover:border-[#d4d4d8]",
        )}
      >
        {fmtSlot(slot)}
      </button>
      {open && (
        <div className="absolute left-0 top-10 z-30 w-[280px] rounded-[12px] border border-line bg-white p-3 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.22)] animate-pop-in">
          <div className="grid grid-cols-2 gap-2">
            <TimeList label="From" value={slot.start} onPick={(v) => onChange({ start: v, end: Math.max(slot.end, v + 30) })} />
            <TimeList label="To" value={slot.end} min={slot.start + 30} onPick={(v) => onChange({ ...slot, end: v })} />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <button onClick={onRemove} className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] text-danger hover:bg-danger-soft cursor-pointer">
              <Trash2 className="size-3.5" /> Remove
            </button>
            <Button size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function TimeList({ label, value, min = 0, onPick }: { label: string; value: number; min?: number; onPick: (v: number) => void }) {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector("[data-active=true]") as HTMLElement | null;
    if (list && el) list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2;
  }, []);
  return (
    <div>
      <p className="mb-1.5 px-1 text-[11px] font-medium uppercase tracking-[0.06em] text-subtle">{label}</p>
      <div ref={listRef} className="relative h-[180px] overflow-y-auto rounded-lg border border-line p-1">
        {TIME_OPTIONS.filter((t) => t >= min).map((t) => (
          <button
            key={t}
            data-active={t === value}
            onClick={() => onPick(t)}
            className={cn(
              "block w-full rounded-md px-2 py-1.5 text-left text-[12px] tabular-nums cursor-pointer",
              t === value ? "bg-ink text-white" : "text-ink-2 hover:bg-soft",
            )}
          >
            {fmt(t)}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* C26 / C26b — Copy hours (Popover)                                    */
/* ------------------------------------------------------------------ */

function CopyPopover({
  from,
  week,
  onClose,
  onCopy,
}: {
  from: DayKey;
  week: Week;
  onClose: () => void;
  onCopy: (targets: DayKey[]) => void;
}) {
  const ref = useOutside(true, onClose);
  const src = week[from].slots;
  const others = DAYS.filter((d) => d !== from);
  const matching = others.filter((d) => week[d].enabled && sameSlots(week[d].slots, src));
  const [picked, setPicked] = useState<DayKey[]>([]);

  return (
    <div
      ref={ref}
      className="absolute right-0 top-8 z-30 w-[300px] rounded-[12px] border border-line bg-white p-3.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.22)] animate-pop-in"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-semibold text-ink">Copy {from}&apos;s hours to</p>
          <p className="mt-0.5 text-[11px] tabular-nums text-muted">{src.map(fmtSlot).join(" · ")}</p>
        </div>
        <button aria-label="Close" onClick={onClose} className="text-subtle hover:text-ink cursor-pointer">
          <X className="size-3.5" />
        </button>
      </div>

      {matching.length > 0 && (
        <p className="mt-2.5 rounded-lg bg-[#f4f4f5] px-2.5 py-2 text-[11px] leading-4 text-ink-2">
          {matching.join(", ")} already {matching.length === 1 ? "matches" : "match"} these hours.
        </p>
      )}

      <div className="mt-2 space-y-0.5">
        {others.map((d) => {
          const match = matching.includes(d);
          const on = picked.includes(d) || match;
          return (
            <label
              key={d}
              className={cn("flex items-center gap-2.5 rounded-md px-1.5 py-1.5", match ? "opacity-50" : "hover:bg-soft cursor-pointer")}
            >
              <Checkbox
                label={d}
                checked={on}
                onChange={(v) => !match && setPicked((p) => (v ? [...p, d] : p.filter((x) => x !== d)))}
              />
              <span className="flex-1 text-[13px] text-ink-2">{d}</span>
              <span className="text-[11px] tabular-nums text-subtle">
                {week[d].enabled ? (week[d].slots.length > 1 ? `${week[d].slots.length} ranges` : fmtSlot(week[d].slots[0])) : "Unavailable"}
              </span>
            </label>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <button
          onClick={() => setPicked(others.filter((d) => !matching.includes(d)))}
          className="text-[12px] font-medium text-ink-2 hover:underline cursor-pointer"
        >
          Select all
        </button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" disabled={picked.length === 0} onClick={() => onCopy(picked)}>
            {picked.length === 0 ? "Copy" : picked.length === 1 ? `Copy to ${picked[0]}` : `Copy to ${picked.length} days`}
          </Button>
        </div>
      </div>
    </div>
  );
}
