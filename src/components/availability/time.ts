export type Slot = { start: number; end: number }; // minutes from midnight
export type DayKey = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
export type Week = Record<DayKey, { enabled: boolean; slots: Slot[] }>;

export const DAYS: DayKey[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const h = (hh: number, mm = 0) => hh * 60 + mm;

export function fmt(m: number) {
  const hh = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const ap = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${ap}`;
}

export const fmtSlot = (s: Slot) => `${fmt(s.start)} – ${fmt(s.end)}`;

/** 30 minute options from 6:00 AM to 11:30 PM */
export const TIME_OPTIONS = Array.from({ length: 36 }, (_, i) => h(6) + i * 30);

export const DEFAULT_WEEK: Week = {
  Monday: { enabled: true, slots: [{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }] },
  Tuesday: { enabled: true, slots: [{ start: h(10), end: h(13) }, { start: h(14), end: h(18) }] },
  Wednesday: { enabled: true, slots: [{ start: h(10), end: h(18) }] },
  Thursday: { enabled: true, slots: [{ start: h(11), end: h(13) }, { start: h(14), end: h(18) }] },
  Friday: { enabled: true, slots: [{ start: h(10), end: h(16) }] },
  Saturday: { enabled: true, slots: [{ start: h(11), end: h(14) }] },
  Sunday: { enabled: false, slots: [] },
};

export const sameSlots = (a: Slot[], b: Slot[]) =>
  a.length === b.length && a.every((s, i) => s.start === b[i].start && s.end === b[i].end);
