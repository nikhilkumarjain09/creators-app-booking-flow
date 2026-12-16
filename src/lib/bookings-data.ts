export type CallKind = "video" | "voice";

export type BookingRequest = {
  id: string;
  name: string;
  handle: string;
  context: string; // "First-time booking" | "Booked 2 calls before"
  fanSince: string;
  kind: CallKind;
  minutes: number;
  dateLabel: string; // Thu, Oct 8
  time: string; // 4:00 – 4:30 PM
  price: number;
  respondIn: string;
  conflict?: string;
  message: string;
  firstTime: boolean;
};

export type UpcomingCall = {
  id: string;
  name: string;
  weekday: string; // TODAY / WED / SAT
  day: number;
  time: string;
  kind: CallKind;
  minutes: number;
  price: number;
  isNext?: boolean;
};

export const INITIAL_REQUESTS: BookingRequest[] = [
  {
    id: "r1",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    context: "First-time booking",
    fanSince: "Fan since Aug 2026",
    kind: "video",
    minutes: 30,
    dateLabel: "Thu, Oct 8",
    time: "4:00 – 4:30 PM",
    price: 1500,
    respondIn: "Respond in 22h",
    conflict: "1 other request for this time · the first one you accept gets the slot",
    message: "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
    firstTime: true,
  },
  {
    id: "r2",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    context: "Booked 2 calls before",
    fanSince: "Fan since Mar 2026",
    kind: "voice",
    minutes: 15,
    dateLabel: "Fri, Oct 9",
    time: "11:00 – 11:15 AM",
    price: 800,
    respondIn: "Respond in 40h",
    message: "Quick fitness Q&A, following up on our last call.",
    firstTime: false,
  },
];

export const INITIAL_UPCOMING: UpcomingCall[] = [
  { id: "u1", name: "Kabir Singh", weekday: "TODAY", day: 5, time: "4:00 – 4:30 PM", kind: "video", minutes: 30, price: 1500, isNext: true },
  { id: "u2", name: "Ananya Rao", weekday: "WED", day: 7, time: "6:00 – 6:15 PM", kind: "voice", minutes: 15, price: 800 },
  { id: "u3", name: "Meera Iyer", weekday: "SAT", day: 10, time: "12:00 – 12:30 PM", kind: "video", minutes: 30, price: 1500 },
];

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
